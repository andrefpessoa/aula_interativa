import React, { useState, useEffect } from 'react';
import { PollOption } from '../../types/presentation';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { CheckCircle2, XCircle, Timer, Award, HelpCircle } from 'lucide-react';

interface QuizWidgetProps {
  question: string;
  options: PollOption[];
  explanation: string;
  answersMap: Record<string, number>;
  onAnswer?: (optionId: string) => void;
  selectedOptionId?: string;
  hasAnswered?: boolean;
}

export const QuizWidget: React.FC<QuizWidgetProps> = ({
  question,
  options,
  explanation,
  answersMap = {},
  onAnswer,
  selectedOptionId,
  hasAnswered = false,
}) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  const totalAnswers = (Object.values(answersMap) as number[]).reduce((a: number, b: number) => a + Number(b), 0);
  const correctOption = options.find((o) => o.isCorrect);

  // Timer Countdown
  useEffect(() => {
    let timer: any;
    if (isTimerRunning && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0 && !isRevealed) {
      setIsRevealed(true);
      setIsTimerRunning(false);
    }
    return () => clearTimeout(timer);
  }, [timeLeft, isTimerRunning, isRevealed]);

  const handleReveal = () => {
    setIsRevealed(true);
    setIsTimerRunning(false);
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#00913f', '#22c1dc', '#f0a83c', '#e30613'],
    });
  };

  return (
    <div className="w-full max-w-5xl mx-auto bg-bg-surface/95 backdrop-blur-md p-8 rounded-3xl border border-border-subtle shadow-xl flex flex-col items-center gap-6 relative overflow-hidden">
      {/* Quiz Badge & Timer Header */}
      <div className="w-full flex items-center justify-between border-b border-border-subtle pb-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-accent-glow/10 text-accent-glow flex items-center justify-center font-bold">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-accent-glow uppercase tracking-wider">
              QUIZ DE CONHECIMENTO
            </div>
            <div className="text-xs text-text-secondary font-semibold">
              {totalAnswers} respostas de alunos
            </div>
          </div>
        </div>

        {/* Timer Badge */}
        <div className="flex items-center gap-2 bg-bg-base px-4 py-2 rounded-2xl border border-border-subtle">
          <Timer className={`w-4 h-4 ${timeLeft <= 5 ? 'text-accent-alert animate-bounce' : 'text-accent-primary'}`} />
          <span className={`font-mono font-black text-sm ${timeLeft <= 5 ? 'text-accent-alert' : 'text-text-primary'}`}>
            00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}s
          </span>
        </div>
      </div>

      {/* Question Title */}
      <div className="text-center max-w-2xl">
        <h2 className="text-2xl md:text-3xl font-extrabold text-text-primary leading-tight">
          {question}
        </h2>
      </div>

      {/* Options Grid */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 my-2">
        {options.map((opt) => {
          const count = answersMap[opt.id] || 0;
          const pct = totalAnswers > 0 ? Math.round((count / totalAnswers) * 100) : 0;
          const isCorrect = opt.isCorrect;
          const isSelected = selectedOptionId === opt.id;

          let optionStyle = 'bg-bg-surface-alt border-border-subtle text-text-primary hover:bg-bg-base';

          if (isRevealed) {
            if (isCorrect) {
              optionStyle = 'bg-accent-primary text-text-on-accent border-accent-primary ring-2 ring-accent-glow shadow-md';
            } else if (isSelected) {
              optionStyle = 'bg-accent-alert text-text-on-accent border-accent-alert';
            } else {
              optionStyle = 'bg-bg-base text-text-secondary border-border-subtle opacity-70';
            }
          } else if (isSelected) {
            optionStyle = 'bg-accent-primary text-text-on-accent border-accent-primary ring-2 ring-accent-glow shadow-md';
          }

          return (
            <motion.button
              key={opt.id}
              whileHover={{ scale: hasAnswered || isRevealed ? 1 : 1.015 }}
              whileTap={{ scale: hasAnswered || isRevealed ? 1 : 0.98 }}
              onClick={() => onAnswer && !hasAnswered && !isRevealed && onAnswer(opt.id)}
              disabled={hasAnswered || isRevealed}
              className={`p-4 rounded-2xl border-2 text-left transition-all relative overflow-hidden flex items-start gap-3 ${optionStyle} ${
                hasAnswered || isRevealed ? 'cursor-default' : 'cursor-pointer'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 ${
                  isRevealed && isCorrect
                    ? 'bg-black/20 text-text-on-accent'
                    : isSelected
                    ? 'bg-black/20 text-text-on-accent'
                    : 'bg-bg-base text-text-secondary'
                }`}
              >
                {opt.id}
              </div>

              <div className="flex-1 pr-12">
                <div className="font-bold text-sm md:text-base leading-snug">
                  {opt.label}
                </div>
                {isRevealed && (
                  <div className="text-xs font-semibold mt-1">
                    {count} {count === 1 ? 'resposta' : 'respostas'} ({pct}%)
                  </div>
                )}
              </div>

              {/* Status Icons */}
              {isRevealed && isCorrect && (
                <CheckCircle2 className="w-6 h-6 text-text-on-accent absolute top-4 right-4" />
              )}
              {isRevealed && isSelected && !isCorrect && (
                <XCircle className="w-6 h-6 text-text-on-accent absolute top-4 right-4" />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Reveal Button or Explanation Banner */}
      {!isRevealed ? (
        <button
          onClick={handleReveal}
          className="px-8 py-3 bg-accent-primary hover:brightness-110 text-text-on-accent font-extrabold rounded-2xl shadow-lg hover:shadow-[0_0_20px_oklch(78%_0.17_195_/_0.3)] transition-all flex items-center gap-2 cursor-pointer"
        >
          <HelpCircle className="w-5 h-5" />
          <span>REVELAR RESPOSTA CORRETA</span>
        </button>
      ) : (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full bg-accent-primary/10 border border-accent-primary/30 rounded-2xl p-5 text-text-primary flex items-start gap-3"
          >
            <CheckCircle2 className="w-6 h-6 text-accent-primary shrink-0 mt-0.5" />
            <div>
              <div className="font-extrabold text-sm uppercase tracking-wide text-accent-primary">
                Gabarito & Justificativa Técnica:
              </div>
              <p className="text-sm font-medium mt-1 leading-relaxed text-text-primary">
                {explanation}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};
