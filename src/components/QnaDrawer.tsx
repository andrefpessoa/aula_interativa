import React, { useState } from 'react';
import { PresentationState, QnaQuestion } from '../types/presentation';
import { votingEngine } from '../utils/votingEngine';
import { MessageSquare, ThumbsUp, Send, CheckCircle2, X, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface QnaDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  state: PresentationState;
  isPresenterMode?: boolean;
}

export const QnaDrawer: React.FC<QnaDrawerProps> = ({
  isOpen,
  onClose,
  state,
  isPresenterMode = false,
}) => {
  const [newQuestion, setNewQuestion] = useState('');
  const [studentName, setStudentName] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newQuestion.trim()) {
      votingEngine.addQnaQuestion(newQuestion.trim(), studentName.trim() || undefined);
      setNewQuestion('');
    }
  };

  const sortedQuestions = [...state.qnaList].sort((a, b) => b.upvotes - a.upvotes);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end transition-opacity">
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="w-full max-w-md bg-bg-surface h-full shadow-2xl flex flex-col border-l border-border-subtle"
        >
          {/* Header */}
          <div className="p-5 bg-bg-surface-alt text-text-primary flex items-center justify-between border-b border-border-subtle">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-accent-primary text-text-on-accent flex items-center justify-center font-bold">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base leading-tight">
                  Perguntas dos Estudantes (Q&A)
                </h3>
                <p className="text-xs text-text-secondary font-medium">
                  {state.qnaList.length} {state.qnaList.length === 1 ? 'pergunta enviada' : 'perguntas enviadas'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-bg-base hover:bg-bg-surface-alt border border-border-subtle flex items-center justify-center text-text-primary transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* New Question Form */}
          <form onSubmit={handleSubmit} className="p-4 bg-bg-base border-b border-border-subtle space-y-2">
            <textarea
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="Digite sua dúvida para o(a) professor(a)..."
              rows={2}
              maxLength={500}
              className="w-full px-3.5 py-2.5 bg-bg-surface-alt border border-border-subtle rounded-xl text-text-primary text-sm focus:ring-2 focus:ring-accent-glow focus:outline-none placeholder:text-text-secondary font-medium shadow-inner"
            />
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Seu nome (Opcional)"
                maxLength={80}
                className="flex-1 px-3 py-1.5 bg-bg-surface-alt border border-border-subtle rounded-lg text-text-primary text-xs focus:outline-none focus:ring-1 focus:ring-accent-glow"
              />
              <button
                type="submit"
                disabled={!newQuestion.trim()}
                className="px-5 py-2 bg-accent-primary hover:brightness-110 disabled:opacity-50 text-text-on-accent font-extrabold rounded-xl text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <span>Enviar</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>

          {/* Questions List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {sortedQuestions.length === 0 ? (
              <div className="py-12 text-center text-text-secondary text-sm font-medium italic">
                Nenhuma pergunta ainda. Faça a primeira pergunta ao vivo!
              </div>
            ) : (
              sortedQuestions.map((q) => (
                <div
                  key={q.id}
                  className={`p-4 rounded-2xl border transition-all space-y-2 relative ${
                    q.isHighlighted
                      ? 'bg-accent-primary/10 border-accent-primary ring-2 ring-accent-glow/30 shadow-sm'
                      : q.isAnswered
                      ? 'bg-bg-base border-border-subtle opacity-60'
                      : 'bg-bg-surface-alt border-border-subtle hover:border-accent-primary/40 shadow-2xs'
                  }`}
                >
                  <div className="text-sm font-semibold text-text-primary leading-snug">
                    "{q.question}"
                  </div>

                  <div className="flex items-center justify-between text-xs text-text-secondary pt-1">
                    <span className="font-bold text-accent-primary">{q.studentName || 'Aluno(a)'}</span>

                    <div className="flex items-center gap-2">
                      {isPresenterMode && (
                        <button
                          onClick={() => votingEngine.markQnaAnswered(q.id)}
                          className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                            q.isAnswered
                              ? 'bg-bg-base text-text-secondary'
                              : 'bg-accent-primary/15 text-accent-primary hover:bg-accent-primary/25'
                          }`}
                        >
                          {q.isAnswered ? 'Respondida' : 'Marcar Respondida'}
                        </button>
                      )}

                      <button
                        onClick={() => votingEngine.upvoteQnaQuestion(q.id)}
                        className="flex items-center gap-1 bg-bg-base hover:bg-accent-primary/10 text-text-secondary hover:text-accent-primary px-2.5 py-1 rounded-full border border-border-subtle font-bold text-xs transition-colors cursor-pointer"
                      >
                        <ThumbsUp className="w-3.5 h-3.5 text-accent-primary" />
                        <span>{q.upvotes}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
