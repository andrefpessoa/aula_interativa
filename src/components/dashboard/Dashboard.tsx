import React, { useMemo, useState } from 'react';
import { listAllPresentations, getDeckBySlug } from '../../data/decks';
import { createUserDeck, deleteUserDeck, duplicateDeckFromMeta, relativeDate } from '../../utils/userDecksStore';
import { getStoredResponseCount } from '../../utils/votingEngine';
import { Search, Plus, Play, Pencil, Copy, Trash2 } from 'lucide-react';

interface DashboardProps {
  onPresent: (slug: string) => void;
  onEdit: (slug: string) => void;
  onCreated: (slug: string) => void;
}

const NAV_ITEMS = [
  { label: 'Início', active: false },
  { label: 'Apresentações', active: true },
  { label: 'Modelos', active: false },
  { label: 'Relatórios', active: false },
  { label: 'Configurações', active: false },
];

// Cycles cards through the institutional scheme's three accents for visual variety,
// matching the mock's card-accent rotation. Tailwind's JIT scanner needs each full
// class name to appear as a literal string somewhere in the source, so this is a
// static lookup table rather than `border-${accent}` interpolation (which silently
// produces no CSS at all).
type CardAccent = 'accent-primary' | 'accent-glow' | 'accent-amber';
const CARD_ACCENTS: CardAccent[] = ['accent-primary', 'accent-glow', 'accent-amber'];

const ACCENT_CLASSES: Record<CardAccent, { border: string }> = {
  'accent-primary': { border: 'border-accent-primary' },
  'accent-glow': { border: 'border-accent-glow' },
  'accent-amber': { border: 'border-accent-amber' },
};

const WingIcon: React.FC<{ accent: (typeof CARD_ACCENTS)[number] }> = ({ accent }) => (
  <div
    className={`w-0 h-0 border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-b-[11px] opacity-90 ${
      accent === 'accent-primary' ? 'border-b-accent-primary' : accent === 'accent-glow' ? 'border-b-accent-glow' : 'border-b-accent-amber'
    }`}
  />
);

export const Dashboard: React.FC<DashboardProps> = ({ onPresent, onEdit, onCreated }) => {
  const [query, setQuery] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const entries = useMemo(() => listAllPresentations(), [refreshKey]);
  const filtered = query.trim()
    ? entries.filter((e) => e.label.toLowerCase().includes(query.trim().toLowerCase()))
    : entries;

  const handleCreate = () => {
    const record = createUserDeck('Nova apresentação');
    onCreated(record.slug);
  };

  const handleDelete = (e: React.MouseEvent, slug: string) => {
    e.stopPropagation();
    if (window.confirm('Excluir esta apresentação? Essa ação não pode ser desfeita.')) {
      deleteUserDeck(slug);
      setRefreshKey((k) => k + 1);
    }
  };

  // Builtin decks are never edited in place — a copy keeps the original intact
  // (and keeps the presenter/student views for it in sync, since only the copy's
  // slug gets published). This is also how a professor customizes a starting point
  // (e.g. the sample lesson) instead of building a whole new one from a blank slide.
  const handleDuplicate = (e: React.MouseEvent, slug: string) => {
    e.stopPropagation();
    const meta = getDeckBySlug(slug);
    if (!meta) return;
    const clone = duplicateDeckFromMeta(meta);
    onEdit(clone.slug);
  };

  return (
    <div className="flex flex-1 min-h-0">
      {/* Sidebar */}
      <div className="w-[230px] shrink-0 bg-bg-surface border-r-2 border-border-subtle flex flex-col p-[20px_14px] gap-1">
        {NAV_ITEMS.map((item) => (
          <div
            key={item.label}
            className={`flex items-center gap-2.5 px-3 py-[9px] mb-0.5 border-l-[3px] ${
              item.active
                ? 'border-l-accent-primary bg-accent-primary/10'
                : 'border-l-transparent cursor-default'
            }`}
          >
            <div className={`w-[7px] h-[7px] ${item.active ? 'bg-accent-primary' : 'bg-text-secondary/50'}`} />
            <span className={`text-sm ${item.active ? 'font-bold text-text-primary' : 'font-medium text-text-secondary/70'}`}>
              {item.label}
            </span>
          </div>
        ))}
        <div className="flex-1" />
        <div className="flex items-center gap-2.5 pt-2.5 px-1 border-t border-border-subtle mt-2">
          <div
            className="w-[30px] h-[30px] rounded-full shrink-0 flex items-center justify-center font-display font-bold text-xs"
            style={{ background: 'oklch(68% 0.26 340)', color: 'oklch(12% 0.02 30)' }}
          >
            AP
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold text-text-primary whitespace-nowrap overflow-hidden text-ellipsis">
              Prof(a). Exemplo
            </div>
            <div className="text-[11px] text-text-secondary">Sua Instituição</div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 p-[28px_32px] overflow-auto">
        <div className="flex items-center justify-between gap-4 mb-[22px] flex-wrap">
          <h1 className="font-display font-bold text-2xl text-text-primary m-0 tracking-tight">
            Minhas apresentações
          </h1>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar apresentações"
                className="w-[220px] pl-9 pr-3 py-[9px] rounded-[4px] border border-border-subtle bg-bg-surface text-[13px] text-text-primary outline-none focus:ring-2 focus:ring-accent-glow"
              />
            </div>
            <button
              onClick={handleCreate}
              className="flex items-center gap-1.5 px-4 py-[9px] rounded-[4px] bg-accent-primary text-text-on-accent font-bold text-[13px] cursor-pointer hover:brightness-110 transition-all"
            >
              <Plus className="w-4 h-4" />
              Nova apresentação
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 text-center text-text-secondary text-sm font-medium">
            {query ? 'Nenhuma apresentação encontrada.' : 'Nenhuma apresentação ainda.'}
          </div>
        ) : (
          <div className="grid gap-[18px]" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
            {filtered.map((entry, i) => {
              const accent = CARD_ACCENTS[i % CARD_ACCENTS.length];
              const borderClass = ACCENT_CLASSES[accent].border;
              const responses = getStoredResponseCount(entry.slug);
              return (
                <div
                  key={entry.slug}
                  onClick={() => (entry.isCustom ? onEdit(entry.slug) : onPresent(entry.slug))}
                  className={`group relative bg-bg-surface border-[1.5px] rounded-lg overflow-hidden cursor-pointer transition-shadow hover:shadow-[0_0_18px_var(--tw-shadow-color)] ${borderClass}`}
                  style={{ ['--tw-shadow-color' as any]: `color-mix(in oklch, var(--${accent}) 35%, transparent)` }}
                >
                  <div
                    className={`h-[110px] flex items-center justify-center relative border-b-[1.5px] bg-bg-base ${borderClass}`}
                    style={{
                      backgroundImage: `repeating-linear-gradient(90deg, color-mix(in oklch, var(--${accent}) 50%, transparent) 0 3px, transparent 3px 9px)`,
                    }}
                  >
                    <WingIcon accent={accent} />
                    <button
                      onClick={(e) => handleDuplicate(e, entry.slug)}
                      title="Duplicar para editar"
                      className="absolute top-2 left-2 w-7 h-7 rounded-md bg-bg-surface/90 border border-border-subtle text-text-secondary hover:text-accent-primary flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {entry.isCustom && (
                      <button
                        onClick={(e) => handleDelete(e, entry.slug)}
                        title="Excluir"
                        className="absolute top-2 right-2 w-7 h-7 rounded-md bg-bg-surface/90 border border-border-subtle text-text-secondary hover:text-accent-alert flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onPresent(entry.slug);
                      }}
                      title="Apresentar"
                      className="absolute bottom-2 right-2 w-7 h-7 rounded-md bg-bg-surface/90 border border-border-subtle text-text-secondary hover:text-accent-primary flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="p-3.5">
                    <div className="text-sm font-semibold text-text-primary mb-1.5 leading-snug line-clamp-2">
                      {entry.label}
                    </div>
                    <div className="flex items-center justify-between text-xs text-text-secondary">
                      <span className="flex items-center gap-1">
                        {entry.isCustom ? (
                          <>
                            <Pencil className="w-3 h-3" />
                            Editado {relativeDate(entry.updatedAt!)}
                          </>
                        ) : (
                          'Conteúdo padrão'
                        )}
                      </span>
                      <span>{responses} {responses === 1 ? 'resposta' : 'respostas'}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
