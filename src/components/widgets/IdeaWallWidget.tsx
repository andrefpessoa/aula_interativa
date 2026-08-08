import React, { useState } from 'react';
import { IdeaEntry } from '../../types/presentation';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquarePlus, ThumbsUp, Send, User } from 'lucide-react';

interface IdeaWallWidgetProps {
  question: string;
  ideas: IdeaEntry[];
  onSubmitIdea?: (text: string, author?: string) => void;
  placeholder?: string;
}

export const IdeaWallWidget: React.FC<IdeaWallWidgetProps> = ({
  question,
  ideas = [],
  onSubmitIdea,
  placeholder = 'Escreva sua dúvida, sugestão ou contribuição...',
}) => {
  const [text, setText] = useState('');
  const [author, setAuthor] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && onSubmitIdea) {
      onSubmitIdea(text.trim(), author.trim() || undefined);
      setText('');
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto bg-bg-surface/95 backdrop-blur-md p-8 rounded-3xl border border-border-subtle shadow-xl flex flex-col items-center gap-6 relative overflow-hidden">
      <div className="text-center max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-accent-primary/10 text-accent-primary font-bold text-xs uppercase tracking-wider mb-2">
          <MessageSquarePlus className="w-4 h-4 text-accent-primary" />
          MURAL DE IDEIAS & REFLEXÕES
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-text-primary leading-tight">
          {question}
        </h2>
      </div>

      {/* Input Form */}
      {onSubmitIdea && (
        <form onSubmit={handleSubmit} className="w-full bg-bg-base border border-border-subtle p-4 rounded-2xl flex flex-col gap-3 shadow-inner">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={placeholder}
            rows={2}
            maxLength={500}
            className="w-full px-3 py-2 bg-bg-surface-alt border border-border-subtle rounded-xl text-text-primary placeholder:text-text-secondary text-sm focus:outline-none focus:ring-2 focus:ring-accent-glow font-medium"
          />
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <User className="w-4 h-4 text-text-secondary" />
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Seu Nome / Curso (Opcional)"
                maxLength={80}
                className="px-3 py-1.5 bg-bg-surface-alt border border-border-subtle rounded-lg text-text-primary text-xs focus:outline-none focus:ring-1 focus:ring-accent-glow"
              />
            </div>
            <button
              type="submit"
              disabled={!text.trim()}
              className="px-6 py-2 bg-accent-primary hover:brightness-110 disabled:opacity-50 text-text-on-accent font-bold rounded-xl text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer w-full sm:w-auto justify-center"
            >
              <span>Publicar no Mural</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      )}

      {/* Idea Cards Grid */}
      <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 my-2 max-h-[320px] overflow-y-auto pr-1">
        {ideas.length === 0 ? (
          <div className="col-span-full py-12 text-center text-text-secondary font-medium italic">
            O mural está vazio. Envie a primeira pergunta ou contribuição!
          </div>
        ) : (
          <AnimatePresence>
            {ideas.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-accent-primary/10 border border-accent-primary/25 p-4 rounded-2xl flex flex-col justify-between shadow-2xs hover:shadow-[0_0_14px_oklch(78%_0.17_195_/_0.15)] transition-shadow relative group"
              >
                <div className="text-sm font-semibold text-text-primary leading-snug">
                  "{item.text}"
                </div>

                <div className="mt-4 pt-3 border-t border-accent-primary/20 flex items-center justify-between text-xs text-text-secondary font-medium">
                  <span className="font-bold text-accent-primary">{item.author || 'Estudante'}</span>
                  <div className="flex items-center gap-1 text-text-secondary bg-bg-surface px-2 py-0.5 rounded-full border border-border-subtle">
                    <ThumbsUp className="w-3 h-3 text-accent-primary" />
                    <span className="font-bold text-accent-primary">{item.upvotes}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};
