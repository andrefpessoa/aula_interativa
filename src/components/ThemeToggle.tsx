import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { Theme } from '../hooks/useTheme';

interface ThemeToggleProps {
  theme: Theme;
  onToggle: () => void;
  className?: string;
}

// A student's or the presenter's own accessibility control — switches this one
// device between the app's dark cyberpunk default and a high-contrast light
// mode, with no effect on any other screen in the room.
export const ThemeToggle: React.FC<ThemeToggleProps> = ({ theme, onToggle, className = '' }) => {
  const isLight = theme === 'light';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isLight ? 'Mudar para modo escuro' : 'Mudar para modo claro (alto contraste)'}
      title={isLight ? 'Modo escuro' : 'Modo claro (alto contraste)'}
      className={`w-9 h-9 shrink-0 rounded-xl bg-bg-base hover:bg-bg-surface-alt border border-border-subtle text-text-secondary hover:text-accent-primary flex items-center justify-center transition-colors cursor-pointer ${className}`}
    >
      {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
    </button>
  );
};
