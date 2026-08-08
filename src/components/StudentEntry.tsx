import React, { useEffect, useState } from 'react';
import { SlideData, PresentationState } from '../types/presentation';
import { votingEngine } from '../utils/votingEngine';
import { StudentVotingScreen } from './StudentVotingScreen';
import { QnaDrawer } from './QnaDrawer';
import { getDeckSlugFromUrl } from '../data/decks/meta';
import { NetworkBackground } from './NetworkBackground';
import { useTheme } from '../hooks/useTheme';
import { Loader2 } from 'lucide-react';

interface FetchedDeck {
  slug: string;
  label: string;
  slides: SlideData[];
}

// The route real students land on (QR code / ?view=student link). Deliberately does not
// import '../data/decks' — it fetches slide content from /api/deck/:slug instead, which
// the server strips of quiz answer keys and speaker notes before responding. That keeps
// that data out of the JS this page downloads, not just out of what's rendered.
export const StudentEntry: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [deck, setDeck] = useState<FetchedDeck | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [state, setState] = useState<PresentationState>(votingEngine.getState());
  const [isQnaOpen, setIsQnaOpen] = useState(false);

  useEffect(() => {
    const slug = getDeckSlugFromUrl();
    fetch(`/api/deck/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!res.ok) throw new Error('deck not found');
        return res.json();
      })
      .then((data: FetchedDeck) => {
        setDeck(data);
        document.title = data.label;
      })
      .catch(() => setLoadError(true));
  }, []);

  useEffect(() => {
    const unsubscribe = votingEngine.subscribe(setState);
    return unsubscribe;
  }, []);

  if (loadError) {
    return (
      <div className="relative min-h-dvh flex items-center justify-center bg-bg-base p-6 text-center overflow-hidden">
        <div className="fixed inset-0 z-0"><NetworkBackground theme={theme} /></div>
        <div className="relative z-10 bg-bg-surface/90 backdrop-blur-md border border-accent-alert/30 rounded-2xl px-6 py-5 max-w-xs">
          <p className="font-display text-xs text-accent-alert font-bold uppercase tracking-wider mb-1.5">
            [ERRO] Falha de Conexão
          </p>
          <p className="text-text-secondary font-medium text-sm">
            Não foi possível carregar a apresentação. Confira o link com o professor.
          </p>
        </div>
      </div>
    );
  }

  if (!deck) {
    return (
      <div className="relative min-h-dvh flex flex-col items-center justify-center gap-3 bg-bg-base overflow-hidden">
        <div className="fixed inset-0 z-0"><NetworkBackground theme={theme} /></div>
        <Loader2 className="relative z-10 w-8 h-8 text-accent-primary animate-spin" />
        <p className="relative z-10 font-display text-xs text-text-secondary uppercase tracking-widest">
          Conectando à sala...
        </p>
      </div>
    );
  }

  const currentSlide = deck.slides[state.currentSlideIndex] || deck.slides[0];

  return (
    <div className="relative min-h-dvh w-full bg-bg-base font-body">
      <div className="fixed inset-0 z-0"><NetworkBackground theme={theme} /></div>
      <div className="relative z-10">
        <StudentVotingScreen
          currentSlide={currentSlide}
          state={state}
          onOpenQna={() => setIsQnaOpen(true)}
          totalSlides={deck.slides.length}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      </div>
      <QnaDrawer
        isOpen={isQnaOpen}
        onClose={() => setIsQnaOpen(false)}
        state={state}
        isPresenterMode={false}
      />
    </div>
  );
};
