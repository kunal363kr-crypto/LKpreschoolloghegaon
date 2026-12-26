import React, { useEffect, useState } from 'react';
import { AlertCircle, ExternalLink, Upload, X } from 'lucide-react';
import { FIREBASE_PROJECT_ID, StorageUploadError, uploadSchoolAsset, type StorageFolder } from '../../lib/firebase';
import { isLocalMediaPath, resolveMediaDataUrl } from '../../lib/mediaFallback';
import { normalizeAssetUrl, sanitizeExternalUrl } from '../../utils/validation';

interface AssetInputProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: StorageFolder;
  kind: 'image' | 'pdf' | 'video';
  placeholder?: string;
  helperText?: string;
}

export function AssetInput({
  label,
  value,
  onChange,
  folder,
  kind,
  placeholder,
  helperText,
}: AssetInputProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [needsStorageSetup, setNeedsStorageSetup] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [fallbackPreview, setFallbackPreview] = useState<string | null>(null);
  const [triedDb, setTriedDb] = useState(false);

  useEffect(() => {
    setPreviewFailed(false);
    setFallbackPreview(null);
    setTriedDb(false);
  }, [value]);

  const accept =
    kind === 'image'
      ? 'image/jpeg,image/png,image/webp,image/svg+xml'
      : kind === 'pdf'
      ? 'application/pdf'
      : 'video/mp4,video/webm,video/quicktime';

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setNotice('');
    setNeedsStorageSetup(false);
    setUploading(true);
    try {
      const url = await uploadSchoolAsset(folder, file, kind);
      onChange(url);
      setNotice(
        kind === 'image'
          ? 'Photo uploaded successfully — click Save to publish it on the website.'
          : 'File uploaded successfully — click Save to publish it.',
      );
    } catch (err) {
      if (err instanceof StorageUploadError) {
        setError(err.message);
        setNeedsStorageSetup(err.needsStorageSetup);
      } else {
        const msg = err instanceof Error ? err.message : 'Upload failed.';
        setError(`${msg} You can also paste a direct https:// file URL below.`);
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleUrlChange = (raw: string) => {
    if (error) {
      setError('');
      setNeedsStorageSetup(false);
    }
    const normalized = raw.includes('drive.google.com') ? normalizeAssetUrl(raw, kind) : raw;
    onChange(normalized);
  };

  const safePreview = sanitizeExternalUrl(value);
  const storageConsoleUrl = `https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/storage`;

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-school-navy">{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => handleUrlChange(e.target.value)}
          onBlur={() => {
            if (value.trim()) {
              const normalized = normalizeAssetUrl(value, kind);
              if (normalized && normalized !== value) onChange(normalized);
            }
          }}
          placeholder={placeholder || `Paste https:// ${kind} or Google Drive link, or upload`}
          className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-school-sky-accent"
        />
        <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-school-navy hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0">
          <Upload className="w-4 h-4" aria-hidden="true" />
          {uploading ? 'Uploading...' : `Upload ${kind.toUpperCase()}`}
          <input type="file" accept={accept} onChange={handleFile} disabled={uploading} className="hidden" />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label={`Clear ${label}`}
            className="w-10 h-10 rounded-xl border border-slate-200 inline-flex items-center justify-center text-slate-500 hover:bg-slate-50 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      {helperText && <p className="text-xs text-slate-500">{helperText}</p>}

      {notice && !error && (
        <p role="status" className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
          {notice}
        </p>
      )}

      {error && (
        <div
          role="alert"
          className={`p-3 rounded-xl border text-xs leading-relaxed space-y-1.5 ${
            needsStorageSetup
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <p className="flex items-start gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </p>
          {needsStorageSetup && (
            <div className="pl-6 flex flex-wrap items-center gap-x-4 gap-y-1">
              <a
                href={storageConsoleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold underline hover:opacity-80"
              >
                Open Firebase Storage Setup
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <span className="text-amber-800/85">
                Tip: Public Google Drive links pasted into the box convert automatically.
              </span>
            </div>
          )}
        </div>
      )}

      {kind === 'image' && safePreview && (
        <div className="mt-2 flex items-center gap-3">
          <div className="w-32 h-20 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 shrink-0">
            {!previewFailed ? (
              <img
                src={fallbackPreview || safePreview}
                alt={label}
                referrerPolicy="no-referrer"
                onError={() => {
                  if (!triedDb && isLocalMediaPath(safePreview)) {
                    setTriedDb(true);
                    resolveMediaDataUrl(safePreview).then((dataUrl) => {
                      if (dataUrl) {
                        setFallbackPreview(dataUrl);
                      } else {
                        setPreviewFailed(true);
                      }
                    });
                    return;
                  }
                  setPreviewFailed(true);
                }}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-2 text-center text-[11px] text-slate-500">
                Preview failed
              </div>
            )}
          </div>
          {previewFailed && (
            <p className="text-xs text-amber-800">
              Preview could not load. If using Google Drive, set sharing to &ldquo;Anyone with the link&rdquo;.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
