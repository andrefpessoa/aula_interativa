import React, { useState, useEffect } from 'react';
import { DeckMeta } from '../data/decks';
import { PresentationState, Slide } from '../types/presentation';
import { votingEngine } from '../utils/votingEngine';
import { SlideRenderer } from './SlideRenderer';
import { SpatialCanvas } from './canvas/SpatialCanvas';
import { StudentVotingScreen } from './StudentVotingScreen';
import { QnaDrawer } from './QnaDrawer';
import { PresenterModal } from './PresenterModal';
import { TemplateManagerModal } from './TemplateManagerModal';
import { QRCodeJoinModal } from './QRCodeJoinModal';
import { AppLogo } from './AppLogo';
import { NetworkBackground } from './NetworkBackground';
import { ThemeToggle } from './ThemeToggle';
import { Theme } from '../hooks/useTheme';
import { PollBarChart } from './widgets/PollBarChart';
import { WordCloudWidget } from './widgets/WordCloudWidget';
import { QuizWidget } from './widgets/QuizWidget';
import { ScaleRatingWidget } from './widgets/ScaleRatingWidget';
import { IdeaWallWidget } from './widgets/IdeaWallWidget';
import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  MessageSquare,
  Users,
  Grid,
  FileText,
  BarChart2,
  Smartphone,
  Columns,
  Sparkles,
  HelpCircle,
  Play,
  RotateCcw,
  Layers,
  QrCode,
  BookOpen,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PresentationLayoutProps {
  deck: DeckMeta;
  theme: Theme;
  onToggleTheme: () => void;
  onExitToDashboard?: () => void;
}

export const PresentationLayout: React.FC<PresentationLayoutProps> = ({
  deck,
  theme,
  onToggleTheme: toggleTheme,
  onExitToDashboard,
}) => {
  const [slides, setSlides] = useState<Slide[]>(deck.slides);
  const [state, setState] = useState<PresentationState>(votingEngine.getState());
  const [viewMode, setViewMode] = useState<'presenter' | 'student' | 'split'>('presenter');
  const [showResultsOverlay, setShowResultsOverlay] = useState(false);
  const [isQnaOpen, setIsQnaOpen] = useState(false);
  const [isPresenterModalOpen, setIsPresenterModalOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isSlideGridOpen, setIsSlideGridOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');

  const currentSlide = slides[state.currentSlideIndex] || slides[0];
  const widget = currentSlide?.widget;
  // Canvas decks (Prezi-style pan/zoom between blocks) skip the linear-deck
  // "Exposição Teórica vs Enquete ao Vivo" overlay entirely — SlideRenderer already
  // shows a block's widget inline (see its own widget-vs-content branching), so each
  // card on the canvas already reads correctly on its own.
  const isCanvas = deck.layout === 'canvas';

  // App.tsx routes real student links (?view=student) to a separate, lightweight
  // component before this one ever mounts — so reaching viewMode 'student' here only
  // happens when the presenter clicks "Visão Estudante" to preview it themselves.

  // votingEngine is a module-level singleton originally bound to whichever deck was
  // in the URL at page load. The app shell can now navigate to a different
  // presentation (Dashboard → Editor → Apresentar) without a page reload, so this
  // re-points it — otherwise votes/Q&A would keep syncing against the wrong deck.
  // Declared first so it runs before the subscribe effect below in the same commit.
  useEffect(() => {
    votingEngine.bindToDeck(deck.slug);
  }, [deck.slug]);

  // Prompt for the presenter PIN whenever the server rejects a presenter-only action
  // (slide change, reset, marking Q&A answered) for a missing/incorrect one.
  useEffect(() => {
    const unsubscribe = votingEngine.onAuthRequired(() => setShowPinModal(true));
    return unsubscribe;
  }, []);

  // Default showResultsOverlay to true when navigating to an interactive slide
  useEffect(() => {
    if (widget) {
      setShowResultsOverlay(true);
    } else {
      setShowResultsOverlay(false);
    }
  }, [state.currentSlideIndex, widget]);

  // Subscribe to real-time state changes
  useEffect(() => {
    const unsubscribe = votingEngine.subscribe((newState) => {
      setState(newState);
    });
    return unsubscribe;
  }, []);

  // Keyboard Navigation Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return; // Don't trigger shortcuts when typing in form inputs
      }

      if (e.key === 'ArrowRight' || e.key === 'Space') {
        e.preventDefault();
        if (state.currentSlideIndex < slides.length - 1) {
          votingEngine.setSlideIndex(state.currentSlideIndex + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (state.currentSlideIndex > 0) {
          votingEngine.setSlideIndex(state.currentSlideIndex - 1);
        }
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      } else if (e.key === 'p' || e.key === 'P') {
        setIsPresenterModalOpen((prev) => !prev);
      } else if (e.key === 'q' || e.key === 'Q') {
        setIsQnaOpen((prev) => !prev);
      } else if (e.key === 'm' || e.key === 'M') {
        setShowResultsOverlay((prev) => !prev);
      } else if (e.key === 't' || e.key === 'T') {
        setIsTemplateModalOpen((prev) => !prev);
      } else if (e.key === 'r' || e.key === 'R') {
        openResumo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.currentSlideIndex, slides.length]);

  const openResumo = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('view', 'resumo');
    window.open(url.toString(), '_blank');
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error('Error enabling fullscreen', err);
      });
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  const nextSlide = () => {
    if (state.currentSlideIndex < slides.length - 1) {
      votingEngine.setSlideIndex(state.currentSlideIndex + 1);
    }
  };

  const prevSlide = () => {
    if (state.currentSlideIndex > 0) {
      votingEngine.setSlideIndex(state.currentSlideIndex - 1);
    }
  };

  // The presenter previewing "Visão Estudante" from within the app (real students land
  // on StudentEntry via App.tsx and never reach this branch). Clean, mobile-first screen
  // with no presenter chrome — the presenter's header/footer controls (slide nav,
  // template manager, fullscreen, etc.) don't apply to students and were pushing the
  // actual content off-screen on phones. Uses min-h-dvh (not h-screen/100vh) so mobile
  // browsers' collapsing address bar doesn't clip content, and the page scrolls
  // naturally instead of being clipped. A floating button gets the presenter back.
  if (viewMode === 'student') {
    return (
      <>
        <div className="relative min-h-dvh w-full bg-bg-base font-body">
          <div className="fixed inset-0 z-0">
            <NetworkBackground theme={theme} />
          </div>
          <button
            onClick={() => setViewMode('presenter')}
            className="fixed top-3 left-3 z-40 flex items-center gap-1.5 bg-bg-surface/90 hover:bg-bg-surface-alt border border-border-subtle text-text-primary text-xs font-display font-bold pl-2 pr-3 py-2 rounded-full shadow-lg backdrop-blur-xs cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Visão Professor</span>
          </button>
          <StudentVotingScreen
            currentSlide={currentSlide}
            state={state}
            onOpenQna={() => setIsQnaOpen(true)}
            totalSlides={slides.length}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
        </div>

        {/* Q&A Drawer — students submit/read questions from here */}
        <QnaDrawer
          isOpen={isQnaOpen}
          onClose={() => setIsQnaOpen(false)}
          state={state}
          isPresenterMode={false}
        />
      </>
    );
  }

  return (
    <div className="relative w-full h-screen flex flex-col bg-bg-base overflow-hidden font-body border-t-2 border-t-accent-primary">
      <NetworkBackground theme={theme} />

      {/* 1. Header Bar (Terminal HUD) */}
      <header className="relative z-30 h-20 w-full flex items-center justify-between px-6 md:px-10 bg-bg-surface/90 backdrop-blur-md border-b border-border-subtle shadow-2xs shrink-0">
        <div className="flex items-center gap-4">
          {onExitToDashboard && (
            <button
              onClick={onExitToDashboard}
              title="Voltar ao painel"
              className="w-9 h-9 shrink-0 rounded-xl bg-bg-base hover:bg-bg-surface-alt border border-border-subtle text-text-secondary hover:text-accent-primary flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          <AppLogo variant="dark" />
          <div className="hidden lg:block h-8 w-[1px] bg-border-subtle mx-2"></div>
          <div className="hidden lg:flex flex-col gap-1">
            <div className="text-text-secondary font-display font-bold text-xs md:text-sm tracking-tight">
              {deck.heading}
            </div>
            <div className="text-[10px] font-body font-bold text-text-secondary w-fit">
              {deck.label}
            </div>
          </div>
        </div>

        {/* View Mode Switcher (Presenter / Student / Split Screen) */}
        <div className="flex items-center gap-2 bg-bg-base p-1.5 rounded-2xl border border-border-subtle">
          <button
            onClick={() => setViewMode('presenter')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-display font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'presenter'
                ? 'bg-accent-primary text-text-on-accent shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Visão Professor</span>
          </button>

          <button
            onClick={() => setViewMode('student')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-display font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'student'
                ? 'bg-accent-primary text-text-on-accent shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Visão Estudante</span>
          </button>

          <button
            onClick={() => setViewMode('split')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-display font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'split'
                ? 'bg-accent-primary text-text-on-accent shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Lado a Lado</span>
          </button>
        </div>

        {/* Resumo, Theme Toggle & QR Code Buttons */}
        <div className="flex items-center gap-3">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />

          <button
            onClick={openResumo}
            className="hidden md:flex px-3 py-1.5 rounded-xl bg-bg-base hover:bg-bg-surface-alt text-text-secondary hover:text-text-primary border border-border-subtle font-display font-bold text-xs transition-all items-center gap-1.5 cursor-pointer shadow-2xs"
            title="Abrir resumo da aula para os estudantes ('R')"
          >
            <BookOpen className="w-4 h-4" />
            <span>Resumo</span>
          </button>

          <button
            onClick={() => setIsQrModalOpen(true)}
            className="px-3.5 py-1.5 rounded-xl bg-accent-primary/10 hover:bg-accent-primary/20 text-accent-primary border border-accent-primary/30 font-display font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title="Abrir QR Code para Estudantes Conectarem"
          >
            <QrCode className="w-4 h-4" />
            <span>QR Code</span>
          </button>
        </div>
      </header>

      {/* 2. Main Stage Workspace */}
      <main className="relative z-10 flex-1 flex overflow-hidden">
        {viewMode === 'presenter' && isCanvas && (
          <SpatialCanvas
            slides={slides}
            currentSlideIndex={state.currentSlideIndex}
            canvasSize={deck.canvasSize || { width: 16000, height: 900 }}
            state={state}
            courseLabel={deck.courseLabel}
            onJumpToSlide={(index) => votingEngine.setSlideIndex(index)}
          />
        )}

        {viewMode === 'presenter' && !isCanvas && (
          <div className="w-full h-full relative flex flex-col items-center justify-center">
            {/* Slide Explicativo vs Mentimeter Live Results Toggle (If Widget Present) */}
            {widget && (
              <div className="absolute top-6 z-20 bg-bg-surface/90 backdrop-blur-md px-4 py-2 rounded-2xl border border-border-subtle shadow-lg flex items-center gap-3">
                <span className="text-xs font-display font-bold text-text-secondary">MODO DO SLIDE:</span>
                <button
                  onClick={() => setShowResultsOverlay(false)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    !showResultsOverlay
                      ? 'bg-text-primary text-bg-base'
                      : 'bg-bg-base text-text-secondary hover:text-text-primary'
                  }`}
                >
                  Exposição Teórica
                </button>
                <button
                  onClick={() => setShowResultsOverlay(true)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    showResultsOverlay
                      ? 'bg-accent-primary text-text-on-accent shadow-sm'
                      : 'bg-bg-base text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Enquete ao Vivo Mentimeter</span>
                </button>
              </div>
            )}

            {/* Render Slide OR Interactive Poll Overlay */}
            {showResultsOverlay && widget ? (
              <div className="w-full h-full flex items-center justify-center p-3 md:p-6">
                {widget.type === 'poll' && (
                  <PollBarChart
                    question={widget.question}
                    options={widget.options}
                    votesMap={state.votes[state.currentSlideIndex] || {}}
                  />
                )}
                {widget.type === 'wordcloud' && (
                  <WordCloudWidget
                    question={widget.question}
                    wordMap={state.wordCloudResponses[state.currentSlideIndex] || {}}
                  />
                )}
                {widget.type === 'quiz' && (
                  <QuizWidget
                    question={widget.question}
                    options={widget.options}
                    explanation={widget.explanation}
                    answersMap={state.quizAnswers[state.currentSlideIndex] || {}}
                  />
                )}
                {widget.type === 'scale' && (
                  <ScaleRatingWidget
                    question={widget.question}
                    minLabel={widget.minLabel}
                    maxLabel={widget.maxLabel}
                    statements={widget.statements}
                    ratingsMap={state.scaleRatings[state.currentSlideIndex] || {}}
                  />
                )}
                {widget.type === 'ideawall' && (
                  <IdeaWallWidget
                    question={widget.question}
                    ideas={state.ideaWall[state.currentSlideIndex] || []}
                    placeholder={widget.placeholder}
                  />
                )}
              </div>
            ) : (
              <SlideRenderer slide={currentSlide} state={state} courseLabel={deck.courseLabel} />
            )}
          </div>
        )}

        {/* Split Screen View (Dual Classroom Preview) */}
        {viewMode === 'split' && (
          <div className="w-full h-full grid grid-cols-1 lg:grid-cols-2 gap-2 p-2 overflow-hidden">
            {/* Left: Presenter Screen */}
            <div className="w-full h-full rounded-2xl overflow-hidden shadow-sm relative border border-border-subtle">
              {isCanvas ? (
                <SpatialCanvas
                  slides={slides}
                  currentSlideIndex={state.currentSlideIndex}
                  canvasSize={deck.canvasSize || { width: 16000, height: 900 }}
                  state={state}
                  courseLabel={deck.courseLabel}
                  onJumpToSlide={(index) => votingEngine.setSlideIndex(index)}
                />
              ) : (
                <SlideRenderer slide={currentSlide} state={state} courseLabel={deck.courseLabel} />
              )}
            </div>
            {/* Right: Interactive Student Voting Screen */}
            <div className="w-full h-full rounded-2xl overflow-y-auto bg-bg-base border border-border-subtle flex items-center justify-center p-2">
              <StudentVotingScreen
                currentSlide={currentSlide}
                state={state}
                onOpenQna={() => setIsQnaOpen(true)}
                totalSlides={slides.length}
                theme={theme}
                onToggleTheme={toggleTheme}
              />
            </div>
          </div>
        )}
      </main>

      {/* 3. Footer Bar (Terminal HUD) */}
      <footer className="relative z-30 h-20 w-full bg-bg-surface/90 backdrop-blur-md border-t border-border-subtle flex items-center justify-between px-6 md:px-10 text-text-primary shrink-0 shadow-lg">

        {/* Left Stats & Counters */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-accent-glow rounded-full animate-pulse-glow"></div>
            <span className="text-xs md:text-sm font-display font-bold tracking-wide uppercase">
              {state.participantCount} PARTICIPANTES
            </span>
          </div>

          <div className="h-6 w-[1px] bg-border-subtle hidden sm:block"></div>

          {/* Q&A Button */}
          <button
            onClick={() => setIsQnaOpen(true)}
            className="flex items-center gap-2 bg-bg-base hover:bg-bg-surface-alt border border-border-subtle px-3.5 py-1.5 rounded-xl font-display font-bold text-xs transition-colors cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-accent-primary" />
            <span>Q&A ({state.qnaList.length})</span>
          </button>
        </div>

        {/* Middle Navigation Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={prevSlide}
            disabled={state.currentSlideIndex === 0}
            className="w-10 h-10 bg-bg-base hover:bg-bg-surface-alt border border-border-subtle disabled:opacity-40 rounded-full flex items-center justify-center transition-colors cursor-pointer"
            title="Slide Anterior (Seta Esquerda)"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={() => setIsSlideGridOpen((prev) => !prev)}
            className="px-4 py-2 bg-bg-base hover:bg-bg-surface-alt border border-border-subtle rounded-2xl text-xs font-display font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-2"
          >
            <Grid className="w-4 h-4" />
            <span>SLIDE {state.currentSlideIndex + 1} / {slides.length}</span>
          </button>

          <button
            onClick={nextSlide}
            disabled={state.currentSlideIndex === slides.length - 1}
            className="w-10 h-10 bg-bg-base hover:bg-bg-surface-alt border border-border-subtle disabled:opacity-40 rounded-full flex items-center justify-center transition-colors cursor-pointer"
            title="Próximo Slide (Seta Direita / Espaço)"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Right Tools (Presenter View, Template Manager & Fullscreen) */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsQrModalOpen(true)}
            className="hidden sm:flex items-center gap-2 bg-bg-base hover:bg-bg-surface-alt border border-border-subtle text-text-primary px-3.5 py-1.5 rounded-xl font-display font-bold text-xs transition-colors cursor-pointer shadow-2xs"
            title="Projetar QR Code para Estudantes Conectarem"
          >
            <QrCode className="w-4 h-4 text-accent-primary" />
            <span>QR Code</span>
          </button>

          <button
            onClick={() => setIsTemplateModalOpen(true)}
            className="hidden md:flex items-center gap-2 bg-bg-base hover:bg-bg-surface-alt border border-border-subtle px-3.5 py-1.5 rounded-xl font-display font-bold text-xs transition-colors cursor-pointer"
            title="Modelo & Reuso de Template ('T')"
          >
            <Layers className="w-4 h-4 text-accent-primary" />
            <span>Modelo ('T')</span>
          </button>

          <button
            onClick={() => setIsPresenterModalOpen(true)}
            className="hidden md:flex items-center gap-2 bg-bg-base hover:bg-bg-surface-alt border border-border-subtle px-3.5 py-1.5 rounded-xl font-display font-bold text-xs transition-colors cursor-pointer"
            title="Notas do Apresentador ('P')"
          >
            <FileText className="w-4 h-4" />
            <span>Notas ('P')</span>
          </button>

          <button
            onClick={toggleFullscreen}
            className="w-10 h-10 bg-bg-base hover:bg-bg-surface-alt border border-border-subtle rounded-full flex items-center justify-center transition-colors cursor-pointer"
            title="Tela Cheia ('F')"
          >
            {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
          </button>
        </div>
      </footer>

      {/* Slide Selector Grid Popup */}
      <AnimatePresence>
        {isSlideGridOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-bg-surface rounded-3xl p-6 w-full max-w-4xl max-h-[80vh] flex flex-col shadow-2xl border border-border-subtle"
            >
              <div className="flex items-center justify-between pb-4 border-b border-border-subtle mb-4">
                <h3 className="text-lg font-display font-bold text-text-primary">
                  Selecionar Slide ({slides.length} Slides da Apresentação)
                </h3>
                <button
                  onClick={() => setIsSlideGridOpen(false)}
                  className="px-3 py-1 bg-bg-base hover:bg-bg-surface-alt border border-border-subtle text-text-secondary font-bold rounded-xl text-xs cursor-pointer"
                >
                  Fechar
                </button>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-2 overflow-y-auto pr-1 flex-1">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      votingEngine.setSlideIndex(idx);
                      setIsSlideGridOpen(false);
                    }}
                    className={`p-2 rounded-xl text-xs font-bold border flex flex-col justify-between h-16 text-left cursor-pointer transition-all ${
                      idx === state.currentSlideIndex
                        ? 'bg-accent-primary text-text-on-accent border-accent-primary ring-2 ring-accent-glow/30'
                        : 'bg-bg-base hover:bg-bg-surface-alt text-text-secondary border-border-subtle'
                    }`}
                  >
                    <span>#{s.id}</span>
                    <span className="line-clamp-1 font-semibold text-[10px]">{s.title}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Q&A Drawer */}
      <QnaDrawer
        isOpen={isQnaOpen}
        onClose={() => setIsQnaOpen(false)}
        state={state}
        isPresenterMode={viewMode === 'presenter' || viewMode === 'split'}
      />

      {/* Presenter Notes & Timer Modal */}
      <PresenterModal
        isOpen={isPresenterModalOpen}
        onClose={() => setIsPresenterModalOpen(false)}
        slides={slides}
        currentSlideIndex={state.currentSlideIndex}
        onSelectSlide={(idx) => votingEngine.setSlideIndex(idx)}
        state={state}
      />

      {/* Template Manager Modal */}
      <TemplateManagerModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        slides={slides}
        onUpdateSlides={(newSlides) => {
          setSlides(newSlides);
          votingEngine.setSlideIndex(0);
        }}
      />

      {/* QR Code Join Modal */}
      <QRCodeJoinModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
      />

      {/* Presenter PIN Modal — appears when the server rejects a presenter-only action */}
      <AnimatePresence>
        {showPinModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-bg-surface rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-border-subtle"
            >
              <h3 className="text-lg font-display font-bold text-text-primary mb-1">PIN do Professor</h3>
              <p className="text-xs text-text-secondary mb-4">
                Trocar de slide, zerar a votação ou marcar uma pergunta como respondida exige
                o PIN do professor configurado no servidor.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  votingEngine.setPresenterPin(pinInput.trim());
                  setPinInput('');
                  setShowPinModal(false);
                }}
              >
                <input
                  type="text"
                  inputMode="numeric"
                  autoFocus
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Digite o PIN"
                  className="w-full px-4 py-3 bg-bg-base border border-border-subtle rounded-2xl text-text-primary font-display font-bold text-center tracking-widest focus:ring-2 focus:ring-accent-glow focus:outline-none mb-3"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPinInput('');
                      setShowPinModal(false);
                    }}
                    className="flex-1 px-4 py-2.5 bg-bg-base hover:bg-bg-surface-alt border border-border-subtle text-text-secondary font-bold rounded-xl text-sm cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2.5 bg-accent-primary hover:brightness-110 text-text-on-accent font-display font-bold rounded-xl text-sm cursor-pointer"
                  >
                    Confirmar
                  </button>
                </div>
              </form>
              <p className="text-[11px] text-text-secondary mt-3">
                Depois de confirmar, repita a ação (ex.: clique em avançar slide novamente).
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
