import React from 'react';
import { motion } from 'motion/react';
import { Scale } from 'lucide-react';

interface ScaleRatingWidgetProps {
  question: string;
  minLabel: string;
  maxLabel: string;
  statements: string[];
  ratingsMap: Record<number, number[]>; // statementIndex -> array of ratings (1-5)
  onRate?: (statementIndex: number, rating: number) => void;
  hasRated?: boolean;
}

export const ScaleRatingWidget: React.FC<ScaleRatingWidgetProps> = ({
  question,
  minLabel,
  maxLabel,
  statements,
  ratingsMap = {},
  onRate,
  hasRated = false,
}) => {
  return (
    <div className="w-full max-w-5xl mx-auto bg-bg-surface/95 backdrop-blur-md p-8 rounded-3xl border border-border-subtle shadow-xl flex flex-col items-center gap-6 relative overflow-hidden">
      <div className="text-center max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-accent-primary/10 text-accent-primary font-bold text-xs uppercase tracking-wider mb-2">
          <Scale className="w-4 h-4" />
          ESCALA DE CONCORDÂNCIA (1 A 5)
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-text-primary leading-tight">
          {question}
        </h2>
      </div>

      {/* Statements Rating Rows */}
      <div className="w-full flex flex-col gap-6 my-2">
        {statements.map((stmt, sIdx) => {
          const ratings = ratingsMap[sIdx] || [];
          const count = ratings.length;
          const sum = ratings.reduce((a, b) => a + b, 0);
          const mean = count > 0 ? (sum / count).toFixed(1) : '0.0';

          return (
            <div
              key={sIdx}
              className="bg-bg-surface-alt border border-border-subtle p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-2xs"
            >
              <div className="flex-1">
                <div className="text-sm md:text-base font-bold text-text-primary leading-snug">
                  {stmt}
                </div>
                <div className="text-xs text-text-secondary font-medium mt-1 flex items-center gap-3">
                  <span>Média: <strong className="text-accent-primary font-extrabold text-sm">{mean}</strong> / 5.0</span>
                  <span>•</span>
                  <span>{count} avaliações</span>
                </div>
              </div>

              {/* Rating Scale Buttons 1 to 5 */}
              <div className="flex flex-col items-end gap-2 w-full md:w-auto">
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      onClick={() => onRate && onRate(sIdx, val)}
                      disabled={hasRated}
                      className={`w-10 h-10 md:w-11 md:h-11 rounded-xl font-extrabold text-sm transition-all flex items-center justify-center cursor-pointer ${
                        hasRated
                          ? 'bg-bg-base text-text-secondary cursor-default'
                          : 'bg-bg-base hover:bg-accent-primary hover:text-text-on-accent text-text-primary border border-border-subtle shadow-2xs hover:shadow-[0_0_14px_oklch(78%_0.17_195_/_0.25)]'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
                <div className="w-full flex justify-between text-[10px] font-bold text-text-secondary uppercase tracking-tight px-1">
                  <span>{minLabel}</span>
                  <span>{maxLabel}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
