import React from 'react';
import { PollOption } from '../../types/presentation';
import { motion } from 'motion/react';

interface PollBarChartProps {
  question: string;
  options: PollOption[];
  votesMap: Record<string, number>;
  onVote?: (optionId: string) => void;
  hasVoted?: boolean;
  selectedOptionId?: string;
  showCorrectAnswer?: boolean;
}

export const PollBarChart: React.FC<PollBarChartProps> = ({
  question,
  options,
  votesMap = {},
  onVote,
  hasVoted = false,
  selectedOptionId,
  showCorrectAnswer = false,
}) => {
  const totalVotes = (Object.values(votesMap) as number[]).reduce((acc: number, v: number) => acc + Number(v), 0);

  // Find max vote count for scaling highest bar
  const maxVotes = Math.max(1, ...options.map((o) => votesMap[o.id] || 0));

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col items-center gap-8 bg-bg-surface/95 backdrop-blur-md p-8 rounded-3xl border border-border-subtle shadow-xl relative overflow-hidden">
      {/* Background Accent Graphics */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-accent-primary/5 rounded-full -mr-20 -mt-20 pointer-events-none"></div>

      <div className="text-center z-10 max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-primary/10 text-accent-primary font-bold text-xs uppercase tracking-wider mb-3">
          <span className="w-2 h-2 rounded-full bg-accent-glow animate-ping"></span>
          ENQUETE INTERATIVA AO VIVO
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-text-primary leading-tight">
          {question}
        </h2>
        <p className="text-xs md:text-sm text-text-secondary font-medium mt-1">
          {totalVotes === 0
            ? 'Aguardando votos dos participantes...'
            : `${totalVotes} ${totalVotes === 1 ? 'voto registrado' : 'votos registrados'}`}
        </p>
      </div>

      {/* Bar Chart Bars Container */}
      <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 items-end h-64 md:h-72 my-2 px-2">
        {options.map((opt, idx) => {
          const voteCount = votesMap[opt.id] || 0;
          const pct = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
          const isHighest = voteCount === maxVotes && voteCount > 0;
          const isCorrect = showCorrectAnswer && opt.isCorrect;
          const isSelected = selectedOptionId === opt.id;

          // Height logic (minimum 8% height so bar is visible)
          const barHeightPct = totalVotes > 0 ? Math.max(10, Math.round((voteCount / maxVotes) * 85)) : 8;

          return (
            <div key={opt.id} className="flex flex-col items-center gap-3 h-full justify-end group">
              {/* Top Percentage & Count Badge */}
              <div className="flex flex-col items-center">
                <span
                  className={`font-extrabold text-lg md:text-2xl transition-colors ${
                    isHighest ? 'text-accent-primary' : 'text-text-secondary'
                  }`}
                >
                  {pct}%
                </span>
                <span className="text-[11px] font-semibold text-text-secondary">
                  {voteCount} {voteCount === 1 ? 'voto' : 'votos'}
                </span>
              </div>

              {/* Bar Column */}
              <div className="w-full bg-bg-base rounded-2xl p-1.5 h-full flex items-end relative overflow-hidden border border-border-subtle shadow-inner">
                <motion.div
                  initial={{ height: '0%' }}
                  animate={{ height: `${barHeightPct}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className={`w-full rounded-xl flex items-center justify-center shadow-md relative overflow-hidden ${
                    isCorrect
                      ? 'bg-accent-primary text-text-on-accent ring-2 ring-accent-glow'
                      : isHighest
                      ? 'bg-gradient-to-t from-accent-primary to-accent-glow text-text-on-accent'
                      : isSelected
                      ? 'bg-bg-surface-alt text-text-primary border border-accent-primary'
                      : 'bg-bg-surface-alt text-text-secondary border border-border-subtle'
                  }`}
                >
                  {/* Subtle Shimmer Effect on highest */}
                  {isHighest && (
                    <div className="absolute inset-0 bg-white/20 transform -skew-x-12 translate-x-full group-hover:-translate-x-full transition-transform duration-1000"></div>
                  )}
                </motion.div>
              </div>

              {/* Option Label Button or Text */}
              {onVote ? (
                <button
                  onClick={() => onVote(opt.id)}
                  disabled={hasVoted}
                  className={`w-full py-2 px-3 rounded-xl text-xs md:text-sm font-bold transition-all text-center flex flex-col items-center justify-center gap-1 ${
                    isSelected
                      ? 'bg-accent-primary text-text-on-accent ring-2 ring-accent-glow ring-offset-2 ring-offset-bg-surface shadow-sm'
                      : 'bg-bg-base hover:bg-bg-surface-alt text-text-primary border border-border-subtle'
                  } ${hasVoted ? 'cursor-default' : 'hover:scale-[1.02] cursor-pointer'}`}
                >
                  <span>{opt.label}</span>
                  {isSelected && (
                    <span className="text-[10px] bg-black/15 px-2 py-0.5 rounded-full font-extrabold uppercase">
                      Seu Voto
                    </span>
                  )}
                </button>
              ) : (
                <div
                  className={`text-xs md:text-sm font-bold text-center leading-tight px-1 ${
                    isHighest ? 'text-accent-primary' : 'text-text-primary'
                  }`}
                >
                  {opt.label}
                  {isCorrect && (
                    <span className="block text-[10px] text-accent-primary font-extrabold uppercase mt-0.5">
                      ✓ Resposta Correta
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
