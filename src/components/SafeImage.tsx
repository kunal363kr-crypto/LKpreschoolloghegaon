import React, { useEffect, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { sanitizeExternalUrl } from '../utils/validation';
import { isLocalMediaPath, resolveMediaDataUrl } from '../lib/mediaFallback';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  eager?: boolean;
  fallbackLabel?: string;
  fallback?: React.ReactNode;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  eager = false,
  fallbackLabel,
  fallback,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const [fallbackSrc, setFallbackSrc] = useState<string | null>(null);
  const [triedDb, setTriedDb] = useState(false);
  const safeSrc = sanitizeExternalUrl(src);

  useEffect(() => {
    setFailed(false);
    setFallbackSrc(null);
    setTriedDb(false);
  }, [src]);

  const activeSrc = fallbackSrc || safeSrc;

  const handleError = () => {
    if (!triedDb && isLocalMediaPath(safeSrc)) {
      setTriedDb(true);
      resolveMediaDataUrl(safeSrc).then((dataUrl) => {
        if (dataUrl) {
          setFallbackSrc(dataUrl);
        } else {
          setFailed(true);
        }
      });
      return;
    }
    setFailed(true);
  };

  if (!activeSrc || failed) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-lk-sky-soft via-lk-cream to-lk-yellow-soft text-school-navy/70 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageIcon className="w-7 h-7 text-school-navy/40 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-school-navy/65 max-w-[180px] truncate">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
    />
  );
}
