import { useEffect, useState } from 'react';
import { SCHOOL_IMAGES } from '../data/defaults';
import { sanitizeExternalUrl } from '../utils/validation';
import { isLocalMediaPath, resolveMediaDataUrl } from '../lib/mediaFallback';

interface SchoolLogoProps {
  logoUrl?: string;
  compact?: boolean;
}

export function SchoolLogo({ logoUrl, compact = false }: SchoolLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [fallbackSrc, setFallbackSrc] = useState<string | null>(null);
  const [triedDb, setTriedDb] = useState(false);
  const resolvedLogo = logoUrl ? sanitizeExternalUrl(logoUrl) : SCHOOL_IMAGES.logo;

  useEffect(() => {
    setImgFailed(false);
    setFallbackSrc(null);
    setTriedDb(false);
  }, [logoUrl]);

  const activeSrc = fallbackSrc || resolvedLogo;

  const handleError = () => {
    if (!triedDb && isLocalMediaPath(resolvedLogo)) {
      setTriedDb(true);
      resolveMediaDataUrl(resolvedLogo).then((dataUrl) => {
        if (dataUrl) {
          setFallbackSrc(dataUrl);
        } else {
          setImgFailed(true);
        }
      });
      return;
    }
    setImgFailed(true);
  };

  if (activeSrc && !imgFailed) {
    return (
      <img
        src={activeSrc}
        alt="London Kids Preschool, Lohegaon logo"
        referrerPolicy="no-referrer"
        onError={handleError}
        className={`${
          compact ? 'w-11 h-11' : 'w-14 h-14'
        } rounded-full object-cover border-2 border-lk-yellow bg-white shadow-[0_3px_0_#C88300,0_6px_12px_rgba(22,48,79,0.16)] shrink-0`}
      />
    );
  }

  return (
    <span
      className={`${
        compact ? 'w-11 h-11' : 'w-14 h-14'
      } inline-flex items-center justify-center rounded-full bg-lk-yellow border-2 border-white shadow-[0_3px_0_#C88300] shrink-0 font-display font-bold text-school-navy text-sm`}
      aria-hidden="true"
    >
      LK
    </span>
  );
}
