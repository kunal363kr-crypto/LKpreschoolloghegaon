import { useState } from 'react';
import { SCHOOL_IMAGES } from '../data/defaults';
import { sanitizeExternalUrl } from '../utils/validation';

interface SchoolLogoProps {
  logoUrl?: string;
  compact?: boolean;
}

export function SchoolLogo({ logoUrl, compact = false }: SchoolLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedLogo = logoUrl ? sanitizeExternalUrl(logoUrl) : SCHOOL_IMAGES.logo;

  if (resolvedLogo && !imgFailed) {
    return (
      <img
        src={resolvedLogo}
        alt="London Kids Preschool, Lohegaon logo"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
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
