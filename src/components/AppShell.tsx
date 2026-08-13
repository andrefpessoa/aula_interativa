import React, { useEffect, useState } from 'react';
import { PresentationLayout } from './PresentationLayout';
import { Dashboard } from './dashboard/Dashboard';
import { Editor } from './editor/Editor';
import { AppLogo } from './AppLogo';
import { getDeckBySlug } from '../data/decks';
import { DEFAULT_DECK_SLUG } from '../data/decks/meta';
import { useTheme } from '../hooks/useTheme';

type Tab = 'dashboard' | 'editor' | 'present';

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'editor', label: 'Editor' },
  { id: 'present', label: 'Apresentação' },
];

// App-wide accent stripe — the "Armorial Cyber" identity's signature multi-color
// band, cycling through the institutional scheme's three accents.
const STRIPE_CLASSES = [
  'bg-accent-primary',
  'bg-accent-glow',
  'bg-accent-amber',
  'bg-accent-glow',
  'bg-accent-primary',
  'bg-accent-amber',
];

// Top-level shell for everything except the real student route (?view=student) and
// the Resumo print page (both handled separately in App.tsx/PresenterApp.tsx, and
// deliberately never mounted here). Owns the single theme instance for this whole
// tree — PresentationLayout receives it as a prop rather than calling useTheme()
// itself, so the app-shell header and the presentation screen never fall out of
// sync with each other.
export const AppShell: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [activeSlug, setActiveSlug] = useState<string>(DEFAULT_DECK_SLUG);

  const openPresentation = (slug: string) => {
    setActiveSlug(slug);
    setTab('present');
  };

  const openEditor = (slug: string) => {
    setActiveSlug(slug);
    setTab('editor');
  };

  const deck = getDeckBySlug(activeSlug) || getDeckBySlug(DEFAULT_DECK_SLUG)!;

  useEffect(() => {
    document.title = `Aula Interativa — ${tab === 'dashboard' ? 'Dashboard' : deck.label}`;
  }, [tab, deck.label]);

  // Switching presentations here only ever changed React state, never the URL — so
  // any link built from window.location.href while presenting a NON-default deck
  // (the "Resumo" tab's window.open, and the QR code students scan on the cover
  // slide) silently pointed at DEFAULT_DECK_SLUG instead of whichever deck was
  // actually open. Keeping `?deck=` in sync (replaceState — this is view state, not
  // a navigable history entry, consistent with how tab switches already behave)
  // makes every link generated from the current URL resolve to the right deck.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (tab === 'dashboard') {
      url.searchParams.delete('deck');
    } else {
      url.searchParams.set('deck', activeSlug);
    }
    window.history.replaceState({}, '', url.toString());
  }, [tab, activeSlug]);

  if (tab === 'present') {
    return (
      <PresentationLayout
        deck={deck}
        theme={theme}
        onToggleTheme={toggleTheme}
        onExitToDashboard={() => setTab('dashboard')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-bg-base font-body">
      <header className="flex items-center justify-between gap-4 px-5 py-3 bg-bg-surface border-b-2 border-border-subtle shrink-0">
        <AppLogo variant="app" />
        <div className="flex items-center gap-2.5">
          <div className="flex gap-0.5 bg-bg-surface-alt border border-border-subtle rounded-[4px] p-[3px]">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-[7px] rounded-[3px] text-[13px] font-bold transition-colors cursor-pointer ${
                  tab === t.id
                    ? 'bg-accent-primary text-text-on-accent'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex gap-0.5 bg-bg-surface-alt border border-border-subtle rounded-[4px] p-[3px]">
            <button
              onClick={() => theme !== 'light' && toggleTheme()}
              className={`px-3 py-[6px] rounded-[3px] text-xs font-semibold transition-colors cursor-pointer ${
                theme === 'light' ? 'bg-bg-surface text-text-primary' : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Claro
            </button>
            <button
              onClick={() => theme !== 'dark' && toggleTheme()}
              className={`px-3 py-[6px] rounded-[3px] text-xs font-semibold transition-colors cursor-pointer ${
                theme === 'dark' ? 'bg-bg-surface-alt text-text-primary' : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Escuro
            </button>
          </div>
        </div>
      </header>

      <div className="flex h-[3px] shrink-0">
        {STRIPE_CLASSES.map((cls, i) => (
          <div key={i} className={`flex-1 ${cls}`} />
        ))}
      </div>

      {tab === 'dashboard' && (
        <Dashboard onPresent={openPresentation} onEdit={openEditor} onCreated={openEditor} />
      )}
      {tab === 'editor' && (
        <Editor slug={activeSlug} onPresent={openPresentation} onBackToDashboard={() => setTab('dashboard')} />
      )}
    </div>
  );
};
