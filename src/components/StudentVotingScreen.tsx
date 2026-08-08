import React, { useState, useEffect } from 'react';
import { SlideData, PresentationState } from '../types/presentation';
import { votingEngine } from '../utils/votingEngine';
import { PollBarChart } from './widgets/PollBarChart';
import { WordCloudWidget } from './widgets/WordCloudWidget';
import { QuizWidget } from './widgets/QuizWidget';
import { ScaleRatingWidget } from './widgets/ScaleRatingWidget';
import { IdeaWallWidget } from './widgets/IdeaWallWidget';
import { AppLogo } from './AppLogo';
import { ThemeToggle } from './ThemeToggle';
import { Theme } from '../hooks/useTheme';
import { Smartphone, CheckCircle, Send, MessageSquare, Award, Sparkles, RefreshCw, Layers } from 'lucide-react';
import { motion } from 'motion/react';

interface StudentVotingScreenProps {
  currentSlide: SlideData;
  state: PresentationState;
  onOpenQna: () => void;
  totalSlides: number;
  theme: Theme;
  onToggleTheme: () => void;
}

export const StudentVotingScreen: React.FC<StudentVotingScreenProps> = ({
  currentSlide,
  state,
  onOpenQna,
  totalSlides,
  theme,
  onToggleTheme,
}) => {
  const [roomCode, setRoomCode] = useState('8842 5591');
  const [hasJoined, setHasJoined] = useState(true);
  const [studentName, setStudentName] = useState('');
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);

  const slideIndex = currentSlide.id - 1;
  const widget = currentSlide.widget;
  const hasVotedLocally = state.userVotedSlides.includes(slideIndex);

  useEffect(() => {
    setSelectedOpt(null);
  }, [slideIndex]);

  const handleVotePoll = (optionId: string) => {
    setSelectedOpt(optionId);
    votingEngine.submitPollVote(slideIndex, optionId);
  };

  const handleSubmitWord = (word: string) => {
    votingEngine.submitWordCloudEntry(slideIndex, word);
  };

  const handleAnswerQuiz = (optionId: string) => {
    setSelectedOpt(optionId);
    votingEngine.submitQuizAnswer(slideIndex, optionId);
  };

  const handleRateScale = (statementIndex: number, rating: number) => {
    votingEngine.submitScaleRating(slideIndex, statementIndex, rating);
  };

  const handleSubmitIdea = (text: string, author?: string) => {
    votingEngine.submitIdea(slideIndex, text, author);
  };

  return (
    <div className="w-full min-h-dvh flex flex-col items-center justify-between p-4 md:p-6 font-body">
      {/* Mobile-like Outer Container Card */}
      <div className="w-full max-w-lg bg-bg-surface rounded-3xl border border-border-subtle shadow-2xl flex flex-col min-h-[640px] overflow-hidden border-t-8 border-t-accent-primary">

        {/* Header Bar */}
        <header className="p-4 border-b border-border-subtle bg-bg-surface flex items-center justify-between gap-3">
          <AppLogo variant="dark" />
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-extrabold text-text-secondary uppercase tracking-widest">
                CÓDIGO DA SALA
              </span>
              <span className="text-sm font-black text-accent-primary font-display tracking-tight">
                8842 5591
              </span>
            </div>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
        </header>

        {/* Audience Participation Body */}
        <main className="flex-1 p-5 flex flex-col justify-between overflow-y-auto">
          {!hasJoined ? (
            <div className="my-auto flex flex-col items-center gap-6 text-center">
              <div className="w-16 h-16 rounded-3xl bg-accent-primary/10 text-accent-primary flex items-center justify-center font-bold">
                <Smartphone className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-extrabold text-text-primary">
                Entrar na Apresentação Interativa
              </h2>
              <div className="w-full space-y-3">
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Digite seu nome (Opcional)"
                  className="w-full px-4 py-3 bg-bg-surface-alt border border-border-subtle rounded-2xl text-text-primary placeholder:text-text-secondary font-semibold text-sm focus:ring-2 focus:ring-accent-glow focus:outline-none"
                />
                <button
                  onClick={() => setHasJoined(true)}
                  className="w-full py-3.5 bg-accent-primary hover:brightness-110 text-text-on-accent font-extrabold rounded-2xl shadow-md transition-all cursor-pointer"
                >
                  ACESSAR SALA
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between space-y-6">

              {/* Active Slide Info Bar */}
              <div className="flex items-center justify-between text-xs font-bold text-text-secondary bg-bg-surface-alt p-3 rounded-2xl border border-border-subtle">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-accent-glow animate-ping"></span>
                  <span>Slide Ativo {currentSlide.id} de {totalSlides}</span>
                </div>
                <span className="text-accent-primary uppercase font-extrabold">{currentSlide.category}</span>
              </div>

              {/* Title of Active Slide */}
              <div className="text-center space-y-1">
                <h2 className="text-xl font-extrabold text-text-primary leading-snug">
                  {currentSlide.title}
                </h2>
                {currentSlide.subtitle && (
                  <p className="text-xs text-text-secondary font-medium">
                    {currentSlide.subtitle}
                  </p>
                )}
              </div>

              {/* Render Active Interactive Widget OR Information Card */}
              {widget ? (
                <div className="my-auto">
                  {widget.type === 'poll' && (
                    <PollBarChart
                      question={widget.question}
                      options={widget.options}
                      votesMap={state.votes[slideIndex] || {}}
                      onVote={handleVotePoll}
                      hasVoted={hasVotedLocally}
                      selectedOptionId={selectedOpt || undefined}
                    />
                  )}

                  {widget.type === 'wordcloud' && (
                    <WordCloudWidget
                      question={widget.question}
                      wordMap={state.wordCloudResponses[slideIndex] || {}}
                      onSubmitWord={handleSubmitWord}
                      hasSubmitted={hasVotedLocally}
                    />
                  )}

                  {widget.type === 'quiz' && (
                    <QuizWidget
                      question={widget.question}
                      options={widget.options}
                      explanation={widget.explanation}
                      answersMap={state.quizAnswers[slideIndex] || {}}
                      onAnswer={handleAnswerQuiz}
                      selectedOptionId={selectedOpt || undefined}
                      hasAnswered={hasVotedLocally}
                    />
                  )}

                  {widget.type === 'scale' && (
                    <ScaleRatingWidget
                      question={widget.question}
                      minLabel={widget.minLabel}
                      maxLabel={widget.maxLabel}
                      statements={widget.statements}
                      ratingsMap={state.scaleRatings[slideIndex] || {}}
                      onRate={handleRateScale}
                      hasRated={hasVotedLocally}
                    />
                  )}

                  {widget.type === 'ideawall' && (
                    <IdeaWallWidget
                      question={widget.question}
                      ideas={state.ideaWall[slideIndex] || []}
                      onSubmitIdea={handleSubmitIdea}
                      placeholder={widget.placeholder}
                    />
                  )}
                </div>
              ) : (
                /* Information slide view for student screen */
                <div className="my-auto bg-accent-primary/10 border border-accent-primary/25 p-6 rounded-3xl text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-accent-primary text-text-on-accent flex items-center justify-center mx-auto shadow-sm">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-extrabold text-text-primary">
                    Acompanhando a Apresentação do Professor
                  </h3>
                  <p className="text-xs text-text-secondary font-medium leading-relaxed">
                    Este slide contém material expositivo sobre <strong className="text-accent-primary">{currentSlide.title}</strong>. Fique atento à tela principal para acompanhar os tópicos!
                  </p>
                  <p className="text-[11px] text-text-secondary font-semibold pt-2">
                    Assim que o professor avançar para a próxima enquete, a tela atualizará automaticamente.
                  </p>
                </div>
              )}

              {/* Floating Q&A Button for Students */}
              <button
                onClick={onOpenQna}
                className="w-full py-3 bg-bg-base hover:bg-bg-surface-alt border border-border-subtle text-text-primary font-extrabold rounded-2xl text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer mt-4"
              >
                <MessageSquare className="w-4 h-4 text-accent-primary" />
                <span>FAZER PERGUNTA AO PROFESSOR AO VIVO ({state.qnaList.length})</span>
              </button>
            </div>
          )}
        </main>

        {/* Student Screen Footer */}
        <footer className="p-3 bg-bg-surface-alt border-t border-border-subtle flex items-center justify-between text-[11px] font-bold text-text-secondary px-5">
          <span>AULA INTERATIVA</span>
          <span>SALA 8842 5591</span>
        </footer>
      </div>
    </div>
  );
};
