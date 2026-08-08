import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Sparkles } from 'lucide-react';

interface WordCloudWidgetProps {
  question: string;
  wordMap: Record<string, number>;
  onSubmitWord?: (word: string) => void;
  hasSubmitted?: boolean;
}

export const WordCloudWidget: React.FC<WordCloudWidgetProps> = ({
  question,
  wordMap = {},
  onSubmitWord,
  hasSubmitted = false,
}) => {
  const [inputText, setInputText] = useState('');

  const entries: Array<[string, number]> = (Object.entries(wordMap) as Array<[string, number]>).sort((a, b) => Number(b[1]) - Number(a[1]));
  const maxCount = Math.max(1, ...entries.map(([, count]) => count));
  const totalSubmissions = entries.reduce((acc, [, count]) => acc + count, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim() && onSubmitWord) {
      onSubmitWord(inputText.trim());
      setInputText('');
    }
  };

  // Word cloud color palette — alternates the two accent greens with primary
  // text so every word stays legible on the dark surface.
  const colors = [
    'text-accent-primary',
    'text-accent-glow',
    'text-text-primary',
    'text-accent-primary',
    'text-accent-glow',
    'text-text-primary',
    'text-accent-primary',
  ];

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col items-center gap-6 bg-bg-surface/95 backdrop-blur-md p-8 rounded-3xl border border-border-subtle shadow-xl relative overflow-hidden">
      {/* Background circles */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-accent-primary/5 rounded-full -mr-20 -mt-20 pointer-events-none"></div>

      <div className="text-center z-10 max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-accent-primary/10 text-accent-primary font-bold text-xs uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5 text-accent-primary" />
          NUVEM DE PALAVRAS COLETIVA
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-text-primary leading-tight">
          {question}
        </h2>
        <p className="text-xs md:text-sm text-text-secondary font-medium mt-1">
          {totalSubmissions === 0
            ? 'Envie sua palavra para aparecer ao vivo na tela!'
            : `${totalSubmissions} ${totalSubmissions === 1 ? 'palavra enviada' : 'palavras enviadas'}`}
        </p>
      </div>

      {/* Input Form for Student mode */}
      {onSubmitWord && (
        <form onSubmit={handleSubmit} className="w-full max-w-md flex gap-2 z-10">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Digite uma palavra..."
            maxLength={25}
            className="flex-1 px-4 py-3 bg-bg-base border border-border-subtle rounded-2xl text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-glow font-semibold text-sm shadow-inner"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-6 py-3 bg-accent-primary hover:brightness-110 disabled:opacity-50 text-text-on-accent font-bold rounded-2xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
          >
            <span>Enviar</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* Word Cloud Visual Canvas */}
      <div className="w-full min-h-[260px] bg-bg-base/60 rounded-2xl border border-border-subtle p-6 flex flex-wrap items-center justify-center gap-4 md:gap-6 relative overflow-hidden my-2">
        {entries.length === 0 ? (
          <div className="text-text-secondary text-sm font-medium italic animate-pulse text-center">
            Nenhuma palavra enviada ainda. Seja o primeiro a participar!
          </div>
        ) : (
          <AnimatePresence>
            {entries.map(([word, count], idx) => {
              // Font size scaled between 14px and 48px
              const ratio = count / maxCount;
              const fontSizePx = Math.round(14 + ratio * 34);
              const colorClass = colors[idx % colors.length];

              return (
                <motion.span
                  key={word}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  className={`font-black tracking-tight ${colorClass} hover:scale-110 transition-transform cursor-pointer select-none inline-flex items-center gap-1.5`}
                  style={{ fontSize: `${fontSizePx}px` }}
                  title={`${word}: ${count} ${count === 1 ? 'voto' : 'votos'}`}
                >
                  {word}
                  {count > 1 && (
                    <span className="text-[10px] font-extrabold bg-accent-primary/15 text-accent-primary px-2 py-0.5 rounded-full align-top">
                      {count}
                    </span>
                  )}
                </motion.span>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};
