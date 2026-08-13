import React from 'react';

interface AppLogoProps {
  variant?: 'full' | 'compact' | 'white' | 'dark' | 'app';
  className?: string;
}

// IFPE mark — the Institutos Federais system pictogram (a 3×4 grid of rounded
// squares with one accent-colored circle standing in for the top-left cell),
// recreated from a reference image the institution provided (no vector source
// file was available). Swap in the official vector asset for pixel-perfect
// fidelity if/when you have it; this is a close hand-traced approximation.
export const AppLogo: React.FC<AppLogoProps> = ({ variant = 'full', className = '' }) => {
  const renderEmblem = (fillPrimary = '#00913f', fillAccent = '#da291c') => (
    <svg viewBox="0 0 96 130" className="w-full h-full shrink-0" aria-hidden="true">
      {/* Row 1 */}
      <circle cx="14" cy="14" r="14" fill={fillAccent} />
      <rect x="34" y="0" width="28" height="28" rx="7" fill={fillPrimary} />
      <rect x="68" y="0" width="28" height="28" rx="7" fill={fillPrimary} />
      {/* Row 2 */}
      <rect x="0" y="34" width="28" height="28" rx="7" fill={fillPrimary} />
      <rect x="34" y="34" width="28" height="28" rx="7" fill={fillPrimary} />
      {/* Row 3 */}
      <rect x="0" y="68" width="28" height="28" rx="7" fill={fillPrimary} />
      <rect x="34" y="68" width="28" height="28" rx="7" fill={fillPrimary} />
      <rect x="68" y="68" width="28" height="28" rx="7" fill={fillPrimary} />
      {/* Row 4 */}
      <rect x="34" y="102" width="28" height="28" rx="7" fill={fillPrimary} />
      <rect x="68" y="102" width="28" height="28" rx="7" fill={fillPrimary} />
    </svg>
  );

  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-2.5 ${className}`}>
        <div className="w-8 h-8 shrink-0">{renderEmblem('#00913f', '#da291c')}</div>
        <div className="leading-tight select-none">
          <div className="text-sm font-black text-[#00913f] tracking-tight">Aula Interativa</div>
        </div>
      </div>
    );
  }

  if (variant === 'app') {
    // Compact product lockup for the app shell header (Dashboard/Editor/
    // Apresentação tabs) — the mark plus a soft halo glow behind it.
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div className="relative flex items-center justify-center w-[34px] h-[34px] shrink-0">
          <div
            className="absolute w-[34px] h-[34px] rounded-full bg-accent-primary opacity-[0.18] blur-[2px]"
            aria-hidden="true"
          />
          <div className="relative w-[30px] h-[30px]">{renderEmblem('#00913f', '#da291c')}</div>
        </div>
        <span className="font-display font-bold text-[17px] uppercase tracking-[0.02em] text-text-primary whitespace-nowrap select-none">
          Aula Interativa
        </span>
      </div>
    );
  }

  if (variant === 'dark') {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div
          className="w-9 h-9 shrink-0"
          style={{ filter: 'drop-shadow(0 0 6px oklch(78% 0.17 195 / 0.45))' }}
        >
          {renderEmblem('#00913f', '#da291c')}
        </div>
        <div className="leading-none text-left select-none">
          <div className="text-[13px] font-display font-bold text-text-primary uppercase tracking-tight">
            Aula
          </div>
          <div className="text-[13px] font-display font-bold text-text-primary uppercase tracking-tight mt-0.5">
            Interativa
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'white') {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div className="w-9 h-9 shrink-0">{renderEmblem('#ffffff', '#ffffff')}</div>
        <div className="leading-tight text-white select-none">
          <div className="text-xs font-black tracking-wider uppercase">Aula</div>
          <div className="text-xs font-black tracking-wider uppercase">Interativa</div>
        </div>
      </div>
    );
  }

  // Full default variant
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="w-9 h-9 shrink-0">{renderEmblem('#00913f', '#da291c')}</div>
      <div className="leading-none text-left select-none">
        <div className="text-[13px] font-black text-slate-900 uppercase tracking-tight">
          Aula
        </div>
        <div className="text-[13px] font-black text-slate-900 uppercase tracking-tight mt-0.5">
          Interativa
        </div>
      </div>
    </div>
  );
};
