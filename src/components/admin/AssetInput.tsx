import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { uploadSchoolAsset, type StorageFolder } from '../../lib/firebase';
import { sanitizeExternalUrl } from '../../utils/validation';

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
    setUploading(true);
    try {
      const url = await uploadSchoolAsset(folder, file, kind);
      onChange(url);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed.';
      setError(`${msg} You can also paste a direct https:// file URL below.`);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const safePreview = sanitizeExternalUrl(value);

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-school-navy">{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || `Paste https:// ${kind} URL or upload a file`}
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
      {error && <p className="text-xs text-red-600">{error}</p>}
      {kind === 'image' && safePreview && (
        <div className="mt-2 w-32 h-20 rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
          <img src={safePreview} alt={label} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
        </div>
      )}
    </div>
  );
}
