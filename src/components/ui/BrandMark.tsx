import React from 'react';

interface BrandMarkProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export function BrandMark({ size = 32, showWordmark = true, className = '' }: BrandMarkProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 600 600"
        role="img"
        aria-label="Farvex AI"
        className="shrink-0"
      >
        <rect x="133.6" y="108" width="70.4" height="384" fill="currentColor" />
        <rect x="133.6" y="108" width="152" height="62.4" fill="currentColor" />
        <rect x="133.6" y="269.28" width="136" height="62.4" fill="currentColor" />
        <rect x="264.8" y="282.88" width="136" height="35.2" fill="var(--emerald-bright)" />
        <polygon points="400.8,273.28 447.2,300.48 400.8,327.68" fill="var(--emerald-bright)" />
        <circle cx="456.8" cy="300.48" r="9.6" fill="var(--lime)" />
      </svg>
      {showWordmark && (
        <span className="font-display text-xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Farvex<span className="text-[var(--emerald-text)]">.ai</span>
        </span>
      )}
    </span>
  );
}
