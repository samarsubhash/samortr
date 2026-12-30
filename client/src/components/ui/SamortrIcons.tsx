/**
 * Samortr Monochrome Ink Illustrations
 * Inspired by minimalist Japanese stationery & Bauhaus line art.
 * Adapts automatically to light (warm paper) and dark (obsidian ink) themes.
 */

export function SamortrMark({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Cat ears */}
      <path
        d="M8 14L10 6L16 11H20L26 6L28 14C29.5 17 29.5 22 27.5 25.5C25.5 28.5 22 30 18 30C14 30 10.5 28.5 8.5 25.5C6.5 22 6.5 17 8 14Z"
        fill="currentColor"
      />
      {/* White face patch */}
      <ellipse cx="18" cy="21" rx="7.5" ry="6" fill="var(--bg-ink)" />
      <path
        d="M12 18.5C12 16 14.5 14 18 14C21.5 14 24 16 24 18.5C24 23 21.5 26.5 18 26.5C14.5 26.5 12 23 12 18.5Z"
        fill="currentColor"
      />
      {/* Minimal ink eyes & nose */}
      <circle cx="15" cy="19.5" r="1.25" fill="var(--bg-ink)" />
      <circle cx="21" cy="19.5" r="1.25" fill="var(--bg-ink)" />
      <path
        d="M16.8 22.2C17.4 22.8 18.6 22.8 19.2 22.2"
        stroke="var(--bg-ink)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CatRunIcon({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 48" fill="none" className={className} aria-hidden="true">
      {/* Motion lines */}
      <path d="M5 22H12M3 27H10M7 32H13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
      {/* Tail */}
      <path d="M18 26C14 23 13 19 16 17" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      {/* Round body */}
      <ellipse cx="32" cy="27" rx="14" ry="10.5" fill="currentColor" />
      {/* Belly patch */}
      <ellipse cx="35" cy="31" rx="7" ry="4.5" fill="var(--bg-surface)" />
      {/* Head */}
      <circle cx="44" cy="20" r="8.5" fill="currentColor" />
      {/* Ears */}
      <path d="M39 14L40 8L44 12" fill="currentColor" />
      <path d="M45 12L49 8L50 14" fill="currentColor" />
      {/* Face */}
      <circle cx="46" cy="20.5" r="4.8" fill="var(--bg-surface)" />
      <circle cx="45" cy="19.8" r="1" fill="currentColor" />
      <circle cx="48.5" cy="19.8" r="1" fill="currentColor" />
      <path d="M46 22L47 22.7L48 22" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      {/* Tiny paws */}
      <path d="M23 36L20 40M41 35L45 39" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function CatSitIcon({
  className = "h-12 w-12",
  round = "sm",
}: {
  className?: string;
  round?: "sm" | "md" | "lg";
}) {
  const rx = round === "lg" ? 17 : round === "md" ? 14 : 11.5;
  const ry = round === "lg" ? 14.5 : round === "md" ? 13 : 11.5;

  return (
    <svg viewBox="0 0 64 56" fill="none" className={className} aria-hidden="true">
      {/* Tail */}
      <path d="M19 42C13 42 11 36 14 33" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      {/* Body */}
      <ellipse cx="32" cy="34" rx={rx} ry={ry} fill="var(--bg-surface)" stroke="currentColor" strokeWidth="2.2" />
      {/* Dark side patch */}
      <path
        d={`M${32 - rx + 2} 31C${32 - rx + 2} 25 ${32 - rx + 8} 23 ${32 - rx + 10} 29C${32 - rx + 11} 34 ${32 - rx + 6} 39 ${32 - rx + 3} 37Z`}
        fill="currentColor"
      />
      {/* Head */}
      <circle cx="32" cy="18" r="9.5" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="2.2" />
      {/* Ears */}
      <path d="M24 13L25 5.5L30.5 9.5" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M33.5 9.5L39 5.5L40 13" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      {/* Ear dark spot */}
      <path d="M24 13C24 10 28 8 32 9L29 14Z" fill="currentColor" />
      {/* Eyes & nose */}
      <circle cx="29" cy="18" r="1.2" fill="currentColor" />
      <circle cx="35.5" cy="18" r="1.2" fill="currentColor" />
      <path d="M31.2 20.6C31.8 21.3 32.8 21.3 33.4 20.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      {/* Paws */}
      <ellipse cx="27" cy="48" rx="3" ry="1.8" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="1.8" />
      <ellipse cx="37" cy="48" rx="3" ry="1.8" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function CatNapIcon({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 48" fill="none" className={className} aria-hidden="true">
      {/* Zzz */}
      <path d="M46 10H51L46 15H51" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
      <path d="M52 6H55.5L52 9.5H55.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
      {/* Curled body */}
      <ellipse cx="30" cy="31" rx="17" ry="11" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="2.2" />
      {/* Dark back patch */}
      <path d="M16 27C20 19 32 19 36 25C30 29 20 30 16 27Z" fill="currentColor" />
      {/* Head tucked */}
      <circle cx="39" cy="29" r="8" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="2.2" />
      {/* Ears */}
      <path d="M34 23L35 17L39 21" fill="currentColor" />
      <path d="M41 21L45 17L46 23" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Closed eyes */}
      <path d="M36 29.5C36.8 30.5 38 30.5 38.8 29.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M41 29.5C41.8 30.5 43 30.5 43.8 29.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function CatSnackIcon({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
      {/* Three little kibble pebbles */}
      <circle cx="22" cy="14" r="5" fill="currentColor" />
      <circle cx="14" cy="26" r="5.5" fill="currentColor" opacity="0.88" />
      <circle cx="30" cy="26" r="5.5" fill="currentColor" opacity="0.82" />
      <circle cx="20.5" cy="12.5" r="1.3" fill="var(--bg-surface)" opacity="0.6" />
      <circle cx="12.5" cy="24.5" r="1.3" fill="var(--bg-surface)" opacity="0.6" />
      <circle cx="28.5" cy="24.5" r="1.3" fill="var(--bg-surface)" opacity="0.6" />
    </svg>
  );
}
