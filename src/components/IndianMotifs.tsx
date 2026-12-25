/**
 * Subtle, joyful Indian-inspired decorative SVG motifs using the
 * London Kids – Happy Learning pastel brand palette.
 */

export function PastelRainbowBar({ className = '' }: { className?: string }) {
  return (
    <div
      className={`h-1.5 w-full grid grid-cols-5 ${className}`}
      aria-hidden="true"
    >
      <span className="bg-lk-yellow" />
      <span className="bg-lk-sky" />
      <span className="bg-lk-pink" />
      <span className="bg-lk-lavender" />
      <span className="bg-lk-mint" />
    </div>
  );
}

/**
 * Cheerful scalloped toran / bunting garland inspired by Indian school welcome arches.
 */
export function FestiveToranStrip({ className = '' }: { className?: string }) {
  const colors = ['#FFCF52', '#70C5F2', '#FF9EB5', '#91D8A4', '#A995E8'];
  const flags = Array.from({ length: 20 }, (_, i) => colors[i % colors.length]);

  return (
    <div className={`w-full overflow-hidden leading-none pointer-events-none select-none ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 1200 28"
        preserveAspectRatio="none"
        className="w-full h-5 sm:h-6 block"
      >
        <path
          d="M0 2 Q 600 8 1200 2"
          fill="none"
          stroke="#EEDFC2"
          strokeWidth="2"
        />
        {flags.map((fill, idx) => {
          const x = idx * 60;
          return (
            <path
              key={idx}
              d={`M${x} 2 Q${x + 30} 34 ${x + 60} 2 Z`}
              fill={fill}
              opacity="0.88"
            />
          );
        })}
      </svg>
    </div>
  );
}

/**
 * Delicate lotus / marigold petal ornament divider between major editorial bands.
 */
export function LotusSectionDivider({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-4 max-w-md mx-auto py-2" aria-hidden="true">
      <span className="h-px flex-1 bg-lk-border" />
      <svg viewBox="0 0 48 24" className="w-11 h-5 shrink-0" fill="none">
        <path d="M24 2C20 8 19 14 24 20C29 14 28 8 24 2Z" fill="#FF9EB5" />
        <path d="M24 20C18 16 14 11 12 7C17 9 21 13 24 20Z" fill="#FFCF52" />
        <path d="M24 20C30 16 34 11 36 7C31 9 27 13 24 20Z" fill="#FFCF52" />
        <path d="M24 20C14 19 7 15 4 12C11 13 18 15 24 20Z" fill="#91D8A4" />
        <path d="M24 20C34 19 41 15 44 12C37 13 30 15 24 20Z" fill="#91D8A4" />
        <circle cx="24" cy="20" r="2.2" fill="#A995E8" />
      </svg>
      {label ? (
        <span className="text-xs font-medium text-school-navy/70 whitespace-nowrap">{label}</span>
      ) : null}
      <span className="h-px flex-1 bg-lk-border" />
    </div>
  );
}

/**
 * Clean scalloped arch wave divider for soft transitions between pastel sections.
 */
export function PastelWaveDivider({ fill = '#FFF9ED', flip = false }: { fill?: string; flip?: boolean }) {
  return (
    <div
      className={`w-full overflow-hidden leading-none pointer-events-none select-none ${flip ? 'rotate-180' : ''}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 1440 36" preserveAspectRatio="none" className="w-full h-5 sm:h-8 block">
        <path
          d="M0,18 C120,38 240,0 360,18 C480,38 600,0 720,18 C840,38 960,0 1080,18 C1200,38 1320,0 1440,18 L1440,36 L0,36 Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}
