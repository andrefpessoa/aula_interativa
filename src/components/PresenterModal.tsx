import React, { useState, useEffect } from 'react';
import { SlideData, PresentationState } from '../types/presentation';
import { votingEngine } from '../utils/votingEngine';
import { X, Clock, Play, Pause, RotateCcw, Grid, Sparkles, FileText, ChevronRight, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface PresenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  slides: SlideData[];
  currentSlideIndex: number;
  onSelectSlide: (index: number) => void;
  state: PresentationState;
}

export const PresenterModal: React.FC<PresenterModalProps> = ({
  isOpen,
  onClose,
  slides,
  currentSlideIndex,
  onSelectSlide,
  state,
}) => {
  const [seconds, setSeconds] = useState(0);
  const [isTimerActive, setIsTimerActive] = useState(true);

  // Timer counter
  useEffect(() => {
    let interval: any = null;
    if (isTimerActive) {
      interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTimerActive]);

  if (!isOpen) return null;

  const currentSlide = slides[currentSlideIndex];
  const nextSlide = slides[currentSlideIndex + 1];

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-6xl bg-bg-surface text-text-primary rounded-3xl border border-border-subtle shadow-2xl flex flex-col h-[85vh] overflow-hidden">

        {/* Top Presenter Bar */}
        <header className="p-4 bg-bg-surface-alt border-b border-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-accent-primary text-text-on-accent px-3 py-1 rounded-xl text-xs font-black uppercase tracking-wider">
              <FileText className="w-4 h-4" />
              MODO PROFESSOR (APRESENTADOR)
            </div>
            <div className="text-sm font-bold text-text-secondary">
              Professor(a) • Sua Instituição
            </div>
          </div>

          {/* Presentation Timer Controls */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-bg-base px-4 py-1.5 rounded-xl border border-border-subtle font-mono font-bold text-sm text-accent-glow">
              <Clock className="w-4 h-4 text-accent-glow" />
              <span>{formatTime(seconds)}</span>
            </div>
            <button
              onClick={() => setIsTimerActive(!isTimerActive)}
              className="p-2 bg-bg-base hover:bg-bg-surface-alt border border-border-subtle rounded-xl text-text-secondary transition-colors cursor-pointer"
            >
              {isTimerActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setSeconds(0)}
              className="p-2 bg-bg-base hover:bg-bg-surface-alt border border-border-subtle rounded-xl text-text-secondary transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Close Modal */}
            <button
              onClick={onClose}
              className="p-2 bg-accent-alert/20 hover:bg-accent-alert/40 text-accent-alert rounded-xl transition-colors cursor-pointer ml-4"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Presenter Content Area */}
        <main className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 p-6 overflow-y-auto">

          {/* Left Column: Speaker Notes & Actions */}
          <div className="space-y-6 md:col-span-1 bg-bg-base/60 p-5 rounded-2xl border border-border-subtle flex flex-col justify-between">
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-accent-primary mb-2">
                NOTAS DO APRESENTADOR
              </div>
              <div className="bg-bg-surface p-4 rounded-xl border border-border-subtle text-sm font-medium text-text-secondary leading-relaxed min-h-[140px]">
                {currentSlide.speakerNotes || 'Nenhuma nota para este slide.'}
              </div>
            </div>

            {/* Quick Demo Seed & Reset Controls */}
            <div className="space-y-3 pt-4 border-t border-border-subtle">
              <button
                onClick={() => votingEngine.seedDemoData()}
                className="w-full py-2.5 bg-accent-primary hover:brightness-110 text-text-on-accent font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
              >
                <Sparkles className="w-4 h-4" />
                <span>SIMULAR RESPOSTAS AO VIVO (DEMO)</span>
              </button>

              <button
                onClick={() => votingEngine.resetVotes()}
                className="w-full py-2.5 bg-bg-surface-alt hover:bg-bg-base border border-border-subtle text-text-secondary font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>LIMPAR VOTOS E ZERAR</span>
              </button>
            </div>
          </div>

          {/* Right Column: Slide Overview Grid */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-xs font-black uppercase tracking-wider text-text-secondary flex items-center gap-2">
                <Grid className="w-4 h-4 text-accent-primary" />
                NAVEGAÇÃO RÁPIDA ({slides.length} SLIDES)
              </div>
              <span className="text-xs font-semibold text-text-secondary">
                Slide selecionado: {currentSlideIndex + 1}
              </span>
            </div>

            <div className="grid grid-cols-4 md:grid-cols-6 gap-2.5 max-h-[420px] overflow-y-auto pr-2">
              {slides.map((s, idx) => {
                const isCurrent = idx === currentSlideIndex;
                const hasWidget = !!s.widget;

                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      onSelectSlide(idx);
                      onClose();
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between h-20 cursor-pointer ${
                      isCurrent
                        ? 'bg-accent-primary text-text-on-accent border-accent-primary ring-2 ring-accent-glow/40 font-bold shadow-md'
                        : 'bg-bg-base hover:bg-bg-surface-alt text-text-secondary border-border-subtle'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span>#{s.id}</span>
                      {hasWidget && (
                        <span className="w-2 h-2 rounded-full bg-accent-glow"></span>
                      )}
                    </div>
                    <div className="text-[11px] font-bold line-clamp-2 leading-tight">
                      {s.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
