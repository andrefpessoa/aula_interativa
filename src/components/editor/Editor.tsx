import React, { useEffect, useState } from 'react';
import { WidgetType } from '../../types/presentation';
import { UserDeckRecord, getUserDeck, saveUserDeck } from '../../utils/userDecksStore';
import {
  CONTENT_TYPES,
  CONTENT_TYPE_LABELS,
  ContentType,
  WIDGET_TYPES,
  WIDGET_TYPE_LABELS,
  withTitle,
  withSubtitle,
  withSpeakerNotes,
  withRealtimeResults,
  withContentType,
  withContentPatch,
  withWidgetType,
  withWidgetPatch,
  withAddedSlide,
  withRemovedSlide,
  withDuplicatedSlide,
  withReorderedSlide,
} from '../../utils/deckEditing';
import { getStoredPresenterPin, setStoredPresenterPin } from '../../utils/votingEngine';
import { ContentFields } from './ContentFields';
import { WidgetFields } from './WidgetFields';
import { Field, Section, TextInput, TextArea, Toggle } from './fields';
import { ChevronLeft, ChevronUp, ChevronDown, Play, Plus, Copy, Trash2 } from 'lucide-react';

interface EditorProps {
  slug: string;
  onPresent: (slug: string) => void;
  onBackToDashboard: () => void;
}

const selectClasses =
  'w-full box-border px-2.5 py-2 rounded-md border border-border-subtle bg-bg-surface text-[13px] text-text-primary outline-none focus:ring-2 focus:ring-accent-glow cursor-pointer';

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
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    const found = getUserDeck(slug);
    setRecord(found);
    setSelectedIndex(0);
  }, [slug]);

  const applyEdit = (updater: (r: UserDeckRecord) => UserDeckRecord) => {
    setRecord((prev) => (prev ? saveUserDeck(updater(prev)) : prev));
  };

  if (!record) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 p-10 text-center">
        <p className="text-text-secondary text-sm max-w-sm">
          Esta apresentação não foi encontrada neste dispositivo. Se você queria editar um
          conteúdo padrão, volte ao painel e use o botão "Duplicar" no card dele — isso cria uma
          cópia editável, sem afetar o original.
        </p>
        <button
          onClick={onBackToDashboard}
          className="px-4 py-2 rounded-[4px] border border-border-subtle bg-bg-surface text-text-primary text-sm font-semibold cursor-pointer hover:bg-bg-surface-alt"
        >
          Voltar ao painel
        </button>
      </div>
    );
  }

  const selectedSlide = record.slides[selectedIndex] || record.slides[0];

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

  const handleReorder = (index: number, direction: 'up' | 'down') => {
    applyEdit((r) => withReorderedSlide(r, r.slides[index].id, direction));
    setSelectedIndex(direction === 'up' ? index - 1 : index + 1);
  };

  const handleDuplicateSlide = (index: number) => {
    applyEdit((r) => withDuplicatedSlide(r, r.slides[index].id));
    setSelectedIndex(index + 1);
  };

  const handleRemoveSlide = (index: number) => {
    if (record.slides.length <= 1) return;
    applyEdit((r) => withRemovedSlide(r, r.slides[index].id));
    setSelectedIndex(Math.max(0, index - 1));
  };

  const handleAddSlide = () => {
    const newIndex = record.slides.length;
    applyEdit(withAddedSlide);
    setSelectedIndex(newIndex);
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
        <div className="w-[190px] shrink-0 border-r-2 border-border-subtle bg-bg-surface p-[14px_10px] overflow-auto flex flex-col gap-2">
          {record.slides.map((s, i) => {
            const isSelected = i === selectedIndex;
            const typeLabel = s.widget ? WIDGET_TYPE_LABELS[s.widget.type] : CONTENT_TYPE_LABELS[s.content?.type as ContentType] || 'Slide';
            return (
              <div
                key={s.id}
                onClick={() => setSelectedIndex(i)}
                className={`group text-left rounded-md p-2 border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-accent-primary/10 border-accent-primary'
                    : 'bg-bg-base border-border-subtle hover:border-accent-primary/40'
                }`}
              >
                <div className="flex items-start justify-between gap-1">
                  <div
                    className={`text-[10px] font-bold uppercase tracking-wide mb-1 ${
                      isSelected ? 'text-accent-primary' : 'text-text-secondary'
                    }`}
                  >
                    {typeLabel}
                  </div>
                  <div className="flex flex-col shrink-0 opacity-0 group-hover:opacity-100 transition-opacity -mt-0.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReorder(i, 'up');
                      }}
                      disabled={i === 0}
                      title="Mover para cima"
                      className="text-text-secondary hover:text-accent-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronUp className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReorder(i, 'down');
                      }}
                      disabled={i === record.slides.length - 1}
                      title="Mover para baixo"
                      className="text-text-secondary hover:text-accent-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <div className="text-xs text-text-primary leading-snug line-clamp-2">{s.title}</div>
              </div>
            );
          })}
          <button
            onClick={handleAddSlide}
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
          <div className="w-[380px] shrink-0 border-l-2 border-border-subtle bg-bg-surface p-[18px] overflow-auto flex flex-col">
            <Section title="Geral">
              <Field label="Título do slide">
                <TextInput
                  value={selectedSlide.title}
                  onChange={(v) => applyEdit((r) => withTitle(r, selectedSlide.id, v))}
                />
              </Field>
              <Field label="Subtítulo (opcional)">
                <TextInput
                  value={selectedSlide.subtitle || ''}
                  onChange={(v) => applyEdit((r) => withSubtitle(r, selectedSlide.id, v))}
                />
              </Field>
              <Field label="Notas do apresentador (opcional)">
                <TextArea
                  value={selectedSlide.speakerNotes || ''}
                  onChange={(v) => applyEdit((r) => withSpeakerNotes(r, selectedSlide.id, v))}
                  rows={3}
                  placeholder="Só o professor vê — nunca aparece para os estudantes."
                />
              </Field>
              {selectedSlide.widget && (
                <Toggle
                  label="Resultados em tempo real"
                  checked={selectedSlide.defaultShowResults !== false}
                  onChange={(v) => applyEdit((r) => withRealtimeResults(r, selectedSlide.id, v))}
                />
              )}
            </Section>

            <Section title="Conteúdo do slide">
              <Field label="Formato">
                <select
                  className={selectClasses}
                  value={CONTENT_TYPES.includes(selectedSlide.content?.type) ? selectedSlide.content.type : ''}
                  onChange={(e) => applyEdit((r) => withContentType(r, selectedSlide.id, e.target.value as ContentType))}
                >
                  {!CONTENT_TYPES.includes(selectedSlide.content?.type) && (
                    <option value="" disabled>
                      {selectedSlide.content?.type || 'Personalizado'}
                    </option>
                  )}
                  {CONTENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {CONTENT_TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </Field>
              <ContentFields
                content={selectedSlide.content}
                onChange={(content) => applyEdit((r) => ({ ...r, slides: r.slides.map((s) => (s.id === selectedSlide.id ? { ...s, content } : s)) }))}
              />
            </Section>

            <Section title="Widget interativo">
              <Field label="Tipo">
                <select
                  className={selectClasses}
                  value={selectedSlide.widget?.type || ''}
                  onChange={(e) =>
                    applyEdit((r) =>
                      withWidgetType(r, selectedSlide.id, e.target.value ? (e.target.value as WidgetType) : null)
                    )
                  }
                >
                  <option value="">Nenhum</option>
                  {WIDGET_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {WIDGET_TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </Field>
              {selectedSlide.widget && (
                <WidgetFields
                  widget={selectedSlide.widget}
                  onChange={(widget) =>
                    applyEdit((r) => ({ ...r, slides: r.slides.map((s) => (s.id === selectedSlide.id ? { ...s, widget } : s)) }))
                  }
                />
              )}
            </Section>

            <div className="mt-auto pt-3 flex items-center gap-2">
              <button
                onClick={() => handleDuplicateSlide(selectedIndex)}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-border-subtle text-text-secondary hover:text-accent-primary hover:border-accent-primary/40 text-xs font-semibold cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Duplicar
              </button>
              {record.slides.length > 1 && (
                <button
                  onClick={() => handleRemoveSlide(selectedIndex)}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-border-subtle text-text-secondary hover:text-accent-alert hover:border-accent-alert/40 text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Excluir
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
