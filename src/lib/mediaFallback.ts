import { doc, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType, type StorageFolder } from './firebase';

const MAX_BASE64_LENGTH = 320_000;

export interface CompressedImagePayload {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  dataBase64: string;
  width: number;
  height: number;
}

function makeMediaId(): string {
  const ts = Date.now().toString(36);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    const rand = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `img_${ts}_${rand}`;
  }
  return `img_${ts}_${Math.random().toString(36).slice(2, 10)}`;
}

function loadHtmlImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image file.'));
    };
    img.src = objectUrl;
  });
}

function dataUrlToBase64(dataUrl: string): string {
  const comma = dataUrl.indexOf(',');
  return comma >= 0 ? dataUrl.slice(comma + 1) : '';
}

export async function compressImageForCloudDb(file: File): Promise<CompressedImagePayload> {
  const img = await loadHtmlImage(file);
  const srcW = img.naturalWidth || img.width || 1;
  const srcH = img.naturalHeight || img.height || 1;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Image compression is not supported in this browser.');
  }

  const preservePng = file.type === 'image/png';
  const attempts: Array<{ maxSide: number; mime: 'image/jpeg' | 'image/png'; quality?: number }> = preservePng
    ? [
        { maxSide: 512, mime: 'image/png' },
        { maxSide: 720, mime: 'image/jpeg', quality: 0.82 },
        { maxSide: 600, mime: 'image/jpeg', quality: 0.72 },
        { maxSide: 480, mime: 'image/jpeg', quality: 0.62 },
      ]
    : [
        { maxSide: 800, mime: 'image/jpeg', quality: 0.82 },
        { maxSide: 680, mime: 'image/jpeg', quality: 0.75 },
        { maxSide: 560, mime: 'image/jpeg', quality: 0.68 },
        { maxSide: 440, mime: 'image/jpeg', quality: 0.6 },
      ];

  for (const attempt of attempts) {
    const scale = Math.min(1, attempt.maxSide / Math.max(srcW, srcH));
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));
    canvas.width = targetW;
    canvas.height = targetH;
    ctx.clearRect(0, 0, targetW, targetH);
    if (attempt.mime === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const dataUrl =
      attempt.mime === 'image/png'
        ? canvas.toDataURL('image/png')
        : canvas.toDataURL('image/jpeg', attempt.quality ?? 0.75);
    const dataBase64 = dataUrlToBase64(dataUrl);
    if (dataBase64.length >= 16 && dataBase64.length <= MAX_BASE64_LENGTH) {
      return {
        mimeType: attempt.mime,
        dataBase64,
        width: targetW,
        height: targetH,
      };
    }
  }

  throw new Error('This image is too complex to compress automatically. Please pick a smaller JPEG or PNG photo.');
}

export async function uploadCompressedImageToCloud(folder: StorageFolder, file: File): Promise<string> {
  if (folder === 'school-videos') {
    throw new Error('Direct video upload requires Firebase Storage. Paste a YouTube link instead.');
  }
  const uid = auth.currentUser?.uid;
  if (!uid || !auth.currentUser?.emailVerified) {
    throw new Error('Please sign in with an authorized Google account before uploading photos.');
  }

  const compressed = await compressImageForCloudDb(file);
  const mediaId = makeMediaId();
  const path = `school_media/${mediaId}`;

  try {
    await setDoc(doc(db, 'school_media', mediaId), {
      mimeType: compressed.mimeType,
      dataBase64: compressed.dataBase64,
      folder,
      uploadedBy: uid,
      width: compressed.width,
      height: compressed.height,
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }

  return `/api/media/${mediaId}`;
}

const resolvedMediaCache = new Map<string, string>();
const MEDIA_PATH_RE = /^\/api\/media\/([a-zA-Z0-9_-]{8,64})$/;
const ALLOWED_FALLBACK_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function isLocalMediaPath(src: string | undefined | null): boolean {
  return Boolean(src && MEDIA_PATH_RE.test(src.trim()));
}

export async function resolveMediaDataUrl(src: string): Promise<string | null> {
  const trimmed = src.trim();
  const match = trimmed.match(MEDIA_PATH_RE);
  if (!match) return null;
  const mediaId = match[1];

  const cached = resolvedMediaCache.get(mediaId);
  if (cached) return cached;

  try {
    const { getDoc } = await import('firebase/firestore');
    const snap = await getDoc(doc(db, 'school_media', mediaId));
    if (!snap.exists()) return null;
    const data = snap.data() as { mimeType?: string; dataBase64?: string };
    if (!data.mimeType || !ALLOWED_FALLBACK_MIME.has(data.mimeType) || !data.dataBase64) {
      return null;
    }
    const dataUrl = `data:${data.mimeType};base64,${data.dataBase64}`;
    resolvedMediaCache.set(mediaId, dataUrl);
    return dataUrl;
  } catch {
    return null;
  }
}
