import React, { useEffect, useState } from 'react';
import { WidgetType } from '../../types/presentation';
import {
  UserDeckRecord,
  getUserDeck,
  addSlide,
  removeSlide,
  updateSlideTitle,
  updateSlideWidgetType,
  updateSlideRealtimeResults,
  WIDGET_TYPE_LABELS,
} from '../../utils/userDecksStore';
import { getStoredPresenterPin, setStoredPresenterPin } from '../../utils/votingEngine';
import { ChevronLeft, Play, Plus, Trash2 } from 'lucide-react';

interface EditorProps {
  slug: string;
  onPresent: (slug: string) => void;
  onBackToDashboard: () => void;
}

const WIDGET_TYPES: WidgetType[] = ['poll', 'quiz', 'wordcloud', 'scale', 'ideawall'];

async function publishDeck(record: UserDeckRecord, pin: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/deck/${encodeURIComponent(record.slug)}/publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        presenterPin: pin,
        label: record.label,
        heading: record.heading,
        courseLabel: record.courseLabel,
        slides: record.slides,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export const Editor: React.FC<EditorProps> = ({ slug, onPresent, onBackToDashboard }) => {
  const [record, setRecord] = useState<UserDeckRecord | undefined>(() => getUserDeck(slug));
  const [selectedId, setSelectedId] = useState<number | null>(() => getUserDeck(slug)?.slides[0]?.id ?? null);
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    const found = getUserDeck(slug);
    setRecord(found);
    setSelectedId(found?.slides[0]?.id ?? null);
  }, [slug]);

  const refresh = (updated: UserDeckRecord | undefined) => {
    setRecord(updated);
  };

  if (!record) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 p-10 text-center">
        <p className="text-text-secondary text-sm max-w-sm">
          Esta apresentação não foi encontrada neste dispositivo, ou é um conteúdo padrão
          (não editável). Volte ao painel para escolher ou criar uma apresentação.
        </p>
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToDashboard}
            className="px-4 py-2 rounded-[4px] border border-border-subtle bg-bg-surface text-text-primary text-sm font-semibold cursor-pointer hover:bg-bg-surface-alt"
          >
            Voltar ao painel
          </button>
          <button
            onClick={() => onPresent(slug)}
            className="px-4 py-2 rounded-[4px] bg-accent-primary text-text-on-accent text-sm font-bold cursor-pointer hover:brightness-110"
          >
            Apresentar mesmo assim
          </button>
        </div>
      </div>
    );
  }

  const selectedSlide = record.slides.find((s) => s.id === selectedId) || record.slides[0];

  const handlePresent = async () => {
    setIsPublishing(true);
    let pin = getStoredPresenterPin();
    let ok = await publishDeck(record, pin);
    if (!ok) {
      const entered = window.prompt(
        'Digite o PIN do professor para publicar esta apresentação para os estudantes:'
      );
      if (entered && entered.trim()) {
        pin = entered.trim();
        setStoredPresenterPin(pin);
        ok = await publishDeck(record, pin);
      }
    }
    setIsPublishing(false);
    // Even if publish failed (offline, wrong PIN twice), still let the presenter
    // preview their own deck locally — presenting isn't gated on the network call.
    onPresent(record.slug);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Top bar */}
      <div className="flex items-center gap-3.5 px-5 py-2.5 border-b-2 border-border-subtle bg-bg-surface">
        <button
          onClick={onBackToDashboard}
          className="text-text-secondary hover:text-text-primary cursor-pointer"
          title="Voltar ao painel"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="font-display font-semibold text-[15px] text-text-primary truncate">
          {record.label}
        </span>
        <div className="flex-1" />
        <span
          className="text-xs px-3 py-1.5 rounded-[4px] font-semibold border"
          style={{
            background: 'var(--code-badge-bg)',
            borderColor: 'var(--code-badge-border)',
            color: 'var(--code-badge-text)',
          }}
        >
          {record.slides.length} {record.slides.length === 1 ? 'slide' : 'slides'}
        </span>
        <button
          onClick={handlePresent}
          disabled={isPublishing}
          className="px-4 py-[9px] rounded-[4px] bg-accent-primary text-text-on-accent font-bold text-[13px] cursor-pointer hover:brightness-110 disabled:opacity-60 flex items-center gap-1.5"
        >
          <Play className="w-3.5 h-3.5" />
          {isPublishing ? 'Publicando…' : 'Apresentar'}
        </button>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Slide list */}
        <div className="w-[170px] shrink-0 border-r-2 border-border-subtle bg-bg-surface p-[14px_10px] overflow-auto flex flex-col gap-2">
          {record.slides.map((s) => {
            const isSelected = s.id === selectedSlide?.id;
            const typeLabel = s.widget ? WIDGET_TYPE_LABELS[s.widget.type] : 'Slide';
            return (
              <button
                key={s.id}
                onClick={() => setSelectedId(s.id)}
                className={`text-left rounded-md p-2 border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-accent-primary/10 border-accent-primary'
                    : 'bg-bg-base border-border-subtle hover:border-accent-primary/40'
                }`}
              >
                <div
                  className={`text-[10px] font-bold uppercase tracking-wide mb-1 ${
                    isSelected ? 'text-accent-primary' : 'text-text-secondary'
                  }`}
                >
                  {typeLabel}
                </div>
                <div className="text-xs text-text-primary leading-snug line-clamp-2">{s.title}</div>
              </button>
            );
          })}
          <button
            onClick={() => {
              const updated = addSlide(record.slug);
              refresh(updated);
              const newSlide = updated?.slides[updated.slides.length - 1];
              if (newSlide) setSelectedId(newSlide.id);
            }}
            className="flex items-center justify-center gap-1.5 rounded-md p-2 border border-dashed border-border-subtle text-text-secondary hover:text-accent-primary hover:border-accent-primary/50 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar slide
          </button>
        </div>

        {/* Canvas preview — always dark, represents the projected slide */}
        <div className="flex-1 flex items-center justify-center p-7 bg-bg-base overflow-auto">
          {selectedSlide && (
            <div
              className="w-full flex flex-col justify-center gap-5 rounded-[10px] border-[1.5px]"
              style={{
                maxWidth: 680,
                aspectRatio: '16 / 9',
                background: 'var(--preview-bg)',
                borderColor: 'var(--preview-opt-border)',
                padding: '36px 40px',
              }}
            >
              <div className="text-lg font-semibold leading-snug" style={{ color: 'var(--preview-text)' }}>
                {selectedSlide.widget?.question || selectedSlide.title}
              </div>
              {selectedSlide.widget && 'options' in selectedSlide.widget && (
                <div className="flex flex-col gap-2">
                  {selectedSlide.widget.options.slice(0, 4).map((opt, i) => (
                    <div
                      key={opt.id}
                      className="flex items-center gap-2.5 rounded-md px-3.5 py-2.5 border"
                      style={{ background: 'var(--preview-opt-bg)', borderColor: 'var(--preview-opt-border)' }}
                    >
                      <div
                        className={`w-3 h-3 shrink-0 ${
                          ['bg-accent-primary', 'bg-accent-glow', 'bg-accent-amber', 'bg-text-secondary'][i % 4]
                        }`}
                      />
                      <span className="text-sm" style={{ color: 'var(--preview-text)' }}>
                        {opt.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Inspector */}
        {selectedSlide && (
          <div className="w-[250px] shrink-0 border-l-2 border-border-subtle bg-bg-surface p-[18px] overflow-auto flex flex-col">
            <div className="text-[11px] font-bold uppercase tracking-wide text-text-secondary mb-2.5">
              Tipo de slide
            </div>
            <div className="flex flex-col gap-1.5 mb-5">
              {WIDGET_TYPES.map((type) => {
                const active = selectedSlide.widget?.type === type;
                return (
                  <button
                    key={type}
                    onClick={() => refresh(updateSlideWidgetType(record.slug, selectedSlide.id, type))}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-md border text-left cursor-pointer transition-colors ${
                      active
                        ? 'bg-accent-primary/10 border-accent-primary'
                        : 'bg-transparent border-border-subtle hover:border-accent-primary/40'
                    }`}
                  >
                    <div className={`w-2 h-2 shrink-0 rounded-full ${active ? 'bg-accent-primary' : 'bg-text-secondary/50'}`} />
                    <span className={`text-[13px] ${active ? 'font-bold' : 'font-medium'} text-text-primary`}>
                      {WIDGET_TYPE_LABELS[type]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="text-[11px] font-bold uppercase tracking-wide text-text-secondary mb-2">
              Título do slide
            </div>
            <input
              value={selectedSlide.title}
              onChange={(e) => refresh(updateSlideTitle(record.slug, selectedSlide.id, e.target.value))}
              className="w-full box-border px-2.5 py-2 rounded-md border border-border-subtle bg-bg-surface text-xs text-text-primary mb-4.5 outline-none focus:ring-2 focus:ring-accent-glow"
            />

            <div className="flex items-center justify-between mb-5">
              <span className="text-[13px] text-text-primary">Resultados em tempo real</span>
              <button
                onClick={() =>
                  refresh(
                    updateSlideRealtimeResults(
                      record.slug,
                      selectedSlide.id,
                      selectedSlide.defaultShowResults === false
                    )
                  )
                }
                className={`w-9 h-5 rounded-full relative cursor-pointer transition-colors shrink-0 ${
                  selectedSlide.defaultShowResults === false ? 'bg-border-subtle' : 'bg-accent-primary'
                }`}
              >
                <div
                  className={`w-3.5 h-3.5 rounded-full bg-text-on-accent absolute top-[3px] transition-all ${
                    selectedSlide.defaultShowResults === false ? 'left-[3px]' : 'left-[18px]'
                  }`}
                />
              </button>
            </div>

            {record.slides.length > 1 && (
              <button
                onClick={() => {
                  const updated = removeSlide(record.slug, selectedSlide.id);
                  refresh(updated);
                  setSelectedId(updated?.slides[0]?.id ?? null);
                }}
                className="mt-auto flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-border-subtle text-text-secondary hover:text-accent-alert hover:border-accent-alert/40 text-xs font-semibold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Excluir este slide
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
