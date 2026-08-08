import React from 'react';

interface AppLogoProps {
  variant?: 'full' | 'compact' | 'white' | 'dark' | 'app';
  className?: string;
}

// Generic "live poll" mark — three bars of different heights inside a rounded
// square, echoing what the app actually does (live bar-chart results). Swap this
// for your own institution's/product's logo; nothing here is tied to any brand.
export const AppLogo: React.FC<AppLogoProps> = ({ variant = 'full', className = '' }) => {
  const renderEmblem = (fillPrimary = '#00913f', fillAccent = '#0f9d8a') => (
    <svg viewBox="0 0 34 34" className="w-full h-full shrink-0" aria-hidden="true">
      <rect x="0" y="0" width="34" height="34" rx="8" fill={fillPrimary} opacity="0.12" />
      <rect x="6" y="18" width="6" height="10" rx="2" fill={fillPrimary} />
      <rect x="14" y="10" width="6" height="18" rx="2" fill={fillAccent} />
      <rect x="22" y="14" width="6" height="14" rx="2" fill={fillPrimary} />
    </svg>
  );

  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-2.5 ${className}`}>
        <div className="w-8 h-8 shrink-0">{renderEmblem('#00913f', '#0f9d8a')}</div>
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
          <div className="relative w-[30px] h-[30px]">{renderEmblem('#00913f', '#0f9d8a')}</div>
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
          {renderEmblem('#00913f', '#0f9d8a')}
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
        <div className="w-9 h-9 shrink-0">{renderEmblem('#ffffff', '#d6f5ef')}</div>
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
      <div className="w-9 h-9 shrink-0">{renderEmblem('#00913f', '#0f9d8a')}</div>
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
