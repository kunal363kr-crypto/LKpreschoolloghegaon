import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';
import { isValidImageUploadFile, isValidPdfUploadFile } from '../utils/validation';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);
storage.maxUploadRetryTime = 4000;
let storageBucketUnavailable = false;

export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.addScope('email');
googleAuthProvider.addScope('profile');
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });

export const signInWithGoogle = (loginHint?: string) => {
  const provider = new GoogleAuthProvider();
  provider.addScope('email');
  provider.addScope('profile');
  provider.setCustomParameters(
    loginHint
      ? { prompt: 'select_account', login_hint: loginHint }
      : { prompt: 'select_account' },
  );
  return signInWithPopup(auth, provider);
};
export const signInWithEmail = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password);
export const sendAdminPasswordReset = (email: string) =>
  sendPasswordResetEmail(auth, email);
export const sendAdminEmailVerification = (user: User) =>
  sendEmailVerification(user);
export const logOut = () => signOut(auth);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export type StorageFolder =
  | 'school-logo'
  | 'school-banners'
  | 'school-gallery'
  | 'school-videos'
  | 'event-images'
  | 'notice-attachments'
  | 'admission-brochures'
  | 'teachers';

export class StorageUploadError extends Error {
  code: string;
  needsStorageSetup: boolean;
  constructor(message: string, code = 'storage/unknown', needsStorageSetup = false) {
    super(message);
    this.name = 'StorageUploadError';
    this.code = code;
    this.needsStorageSetup = needsStorageSetup;
  }
}

export async function uploadSchoolAsset(
  folder: StorageFolder,
  file: File,
  kind: 'image' | 'pdf' | 'video',
): Promise<string> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) {
    throw new StorageUploadError(
      'Please sign in with an authorized Google account before uploading files.',
      'storage/unauthenticated',
    );
  }

  if (kind === 'image') {
    const err = isValidImageUploadFile(file);
    if (err) throw new StorageUploadError(err, 'storage/invalid-argument');
  } else if (kind === 'pdf') {
    const err = isValidPdfUploadFile(file);
    if (err) throw new StorageUploadError(err, 'storage/invalid-argument');
  } else {
    const allowedVideo = ['video/mp4', 'video/webm', 'video/quicktime'];
    if (!allowedVideo.includes(file.type)) {
      throw new StorageUploadError('Please upload an MP4, WebM, or MOV video file.', 'storage/invalid-argument');
    }
    if (file.size > 25 * 1024 * 1024) {
      throw new StorageUploadError(
        'Video size must be under 25 MB. For larger videos, paste a YouTube link.',
        'storage/invalid-argument',
      );
    }
  }

  // If we already confirmed Firebase Storage isn't activated in this session, skip the dead 404 retry for images.
  const canUseImageFallback =
    kind === 'image' &&
    folder !== 'school-videos' &&
    (file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp');

  if (canUseImageFallback && storageBucketUnavailable) {
    const { uploadCompressedImageToCloud } = await import('./mediaFallback');
    return uploadCompressedImageToCloud(folder, file);
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const objectRef = ref(storage, `${folder}/${Date.now()}-${safeName}`);
  try {
    await uploadBytes(objectRef, file, { contentType: file.type });
    return await getDownloadURL(objectRef);
  } catch (err) {
    const code = (err as { code?: string })?.code || 'storage/unknown';
    const isBucketMissing =
      code === 'storage/unknown' ||
      code === 'storage/bucket-not-found' ||
      code === 'storage/project-not-found';

    if (isBucketMissing) {
      storageBucketUnavailable = true;
      if (canUseImageFallback) {
        const { uploadCompressedImageToCloud } = await import('./mediaFallback');
        return uploadCompressedImageToCloud(folder, file);
      }
      throw new StorageUploadError(
        `Firebase Storage is not activated yet for project "${firebaseConfig.projectId}". Enable Storage once in Firebase Console, or paste a direct https:// ${kind} or Google Drive share link below.`,
        code,
        true,
      );
    }
    if (code === 'storage/unauthorized') {
      throw new StorageUploadError(
        'Upload was blocked by Firebase Storage rules. Make sure your Storage rules allow authorized admin uploads.',
        code,
        true,
      );
    }
    if (code === 'storage/unauthenticated') {
      throw new StorageUploadError(
        'Your sign-in expired. Please sign in again with Google before uploading.',
        code,
      );
    }
    if (code === 'storage/quota-exceeded') {
      throw new StorageUploadError(
        'Firebase Storage quota has been exceeded. Try pasting a direct https:// URL instead.',
        code,
      );
    }
    if (code === 'storage/retry-limit-exceeded') {
      throw new StorageUploadError(
        'Upload timed out due to a slow connection. Please try again.',
        code,
      );
    }
    throw new StorageUploadError(
      'File upload failed. Please try again or paste a direct https:// URL below.',
      code,
    );
  }
}

export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
