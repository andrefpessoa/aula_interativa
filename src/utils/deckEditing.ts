import { SlideData, InteractiveWidgetData, WidgetType } from '../types/presentation';
import { UserDeckRecord } from './userDecksStore';

// Content-type identifiers understood by SlideRenderer's content-type switch.
// 'content_image' is intentionally excluded from the editable set: it carries
// per-slide hardcoded fallbacks (coordinates, pin labels) meant for one specific
// deck and doesn't generalize, so it isn't offered as a type authors can switch
// a slide into from the Editor.
export type ContentType =
  | 'cover'
  | 'interactive_prompt'
  | 'content_topics'
  | 'grid_2x2'
  | 'paragraph_breakdown'
  | 'flow_diagram';

export const CONTENT_TYPES: ContentType[] = [
  'interactive_prompt',
  'content_topics',
  'grid_2x2',
  'paragraph_breakdown',
  'flow_diagram',
  'cover',
];

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  cover: 'Capa',
  interactive_prompt: 'Texto',
  content_topics: 'Lista de tópicos',
  grid_2x2: 'Grade de cartões',
  paragraph_breakdown: 'Blocos coloridos',
  flow_diagram: 'Diagrama de fluxo',
};

export const WIDGET_TYPES: WidgetType[] = ['poll', 'quiz', 'wordcloud', 'scale', 'ideawall'];

export const WIDGET_TYPE_LABELS: Record<WidgetType, string> = {
  poll: 'Enquete',
  quiz: 'Quiz',
  wordcloud: 'Nuvem de palavras',
  scale: 'Escala de concordância',
  ideawall: 'Mural de ideias',
};

export interface ColorPreset {
  key: string;
  label: string;
  classes: string;
}

// Literal Tailwind class strings — must stay exactly as written for the JIT
// scanner to pick them up (see Dashboard.tsx's ACCENT_CLASSES for the same rule).
export const QUADRANT_COLOR_PRESETS: ColorPreset[] = [
  { key: 'emerald', label: 'Verde', classes: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
  { key: 'sky', label: 'Azul claro', classes: 'bg-sky-50 border-sky-200 text-sky-900' },
  { key: 'blue', label: 'Azul', classes: 'bg-blue-50 border-blue-200 text-blue-900' },
  { key: 'amber', label: 'Âmbar', classes: 'bg-amber-50 border-amber-200 text-amber-900' },
  { key: 'rose', label: 'Rosa', classes: 'bg-rose-50 border-rose-200 text-rose-900' },
  { key: 'red', label: 'Vermelho', classes: 'bg-red-50 border-red-200 text-red-900' },
];

export const PART_COLOR_PRESETS: ColorPreset[] = [
  { key: 'emerald', label: 'Verde', classes: 'bg-emerald-50 border-emerald-300 text-emerald-900' },
  { key: 'sky', label: 'Azul claro', classes: 'bg-sky-50 border-sky-300 text-sky-900' },
  { key: 'blue', label: 'Azul', classes: 'bg-blue-50 border-blue-300 text-blue-900' },
  { key: 'amber', label: 'Âmbar', classes: 'bg-amber-50 border-amber-300 text-amber-900' },
  { key: 'rose', label: 'Rosa', classes: 'bg-rose-50 border-rose-300 text-rose-900' },
  { key: 'red', label: 'Vermelho', classes: 'bg-red-50 border-red-300 text-red-900' },
];

// Matches SlideRenderer's FLOW_STEP_ICONS registry exactly — a step referencing
// any other name silently renders without an icon.
export const FLOW_ICON_NAMES = [
  'GraduationCap',
  'UserCheck',
  'Users',
  'FileText',
  'Megaphone',
  'ClipboardCheck',
  'BookOpen',
  'EyeOff',
  'Building2',
  'Landmark',
] as const;

export function makeDefaultContent(type: ContentType): any {
  switch (type) {
    case 'cover':
      return { type: 'cover', author: '', institution: '', instruction: '' };
    case 'interactive_prompt':
      return { type: 'interactive_prompt', description: '' };
    case 'content_topics':
      return { type: 'content_topics', instruction: '', topics: ['Novo tópico'] };
    case 'grid_2x2':
      return {
        type: 'grid_2x2',
        quadrants: [
          { title: 'Cartão 1', desc: '', color: QUADRANT_COLOR_PRESETS[0].classes },
          { title: 'Cartão 2', desc: '', color: QUADRANT_COLOR_PRESETS[1].classes },
        ],
      };
    case 'paragraph_breakdown':
      return {
        type: 'paragraph_breakdown',
        source: '',
        parts: [
          { label: 'Parte 1', text: '', className: PART_COLOR_PRESETS[0].classes },
          { label: 'Parte 2', text: '', className: PART_COLOR_PRESETS[1].classes },
        ],
      };
    case 'flow_diagram':
      return {
        type: 'flow_diagram',
        caption: '',
        steps: [
          { label: 'Etapa 1', sublabel: '', icon: 'FileText' },
          { label: 'Etapa 2', sublabel: '', icon: 'ClipboardCheck' },
        ],
      };
  }
}

export function makeDefaultWidget(type: WidgetType, question = 'Nova pergunta'): InteractiveWidgetData {
  switch (type) {
    case 'poll':
      return {
        type: 'poll',
        question,
        options: [
          { id: '1', label: 'Opção 1' },
          { id: '2', label: 'Opção 2' },
          { id: '3', label: 'Opção 3' },
          { id: '4', label: 'Opção 4' },
        ],
      };
    case 'quiz':
      return {
        type: 'quiz',
        question,
        options: [
          { id: '1', label: 'Opção 1', isCorrect: true },
          { id: '2', label: 'Opção 2' },
          { id: '3', label: 'Opção 3' },
        ],
        explanation: '',
      };
    case 'wordcloud':
      return { type: 'wordcloud', question, maxWordsPerUser: 1 };
    case 'scale':
      return {
        type: 'scale',
        question,
        minLabel: 'Discordo totalmente',
        maxLabel: 'Concordo totalmente',
        statements: [question],
      };
    case 'ideawall':
      return { type: 'ideawall', question, placeholder: 'Escreva sua ideia...' };
  }
}

export function makeBlankSlide(id: number, title = 'Novo slide'): SlideData {
  return {
    id,
    title,
    category: `${id}. ${WIDGET_TYPE_LABELS.poll}`,
    content: makeDefaultContent('interactive_prompt'),
    widget: makeDefaultWidget('poll', title),
  };
}

// Structural edits (add/remove/duplicate/reorder) can leave slide.id out of sync
// with its array position. SlideRenderer derives `slideIndex = slide.id - 1` to
// key into the vote/response state maps, so id must always equal position + 1 —
// renumbering after every structural change keeps that invariant intact. Category
// numbers are refreshed too (only the leading digits, so hand-authored suffixes
// like "Content • Contexto" survive).
function renumberSlides(slides: SlideData[]): SlideData[] {
  return slides.map((s, i) => {
    const id = i + 1;
    const category = /^\d+\./.test(s.category) ? s.category.replace(/^\d+\./, `${id}.`) : s.category;
    return { ...s, id, category };
  });
}

function mapSlide(record: UserDeckRecord, slideId: number, fn: (s: SlideData) => SlideData): UserDeckRecord {
  return { ...record, slides: record.slides.map((s) => (s.id === slideId ? fn(s) : s)) };
}

export function withTitle(record: UserDeckRecord, slideId: number, title: string): UserDeckRecord {
  return mapSlide(record, slideId, (s) => ({ ...s, title }));
}

export function withSubtitle(record: UserDeckRecord, slideId: number, subtitle: string): UserDeckRecord {
  return mapSlide(record, slideId, (s) => ({ ...s, subtitle: subtitle || undefined }));
}

export function withSpeakerNotes(record: UserDeckRecord, slideId: number, speakerNotes: string): UserDeckRecord {
  return mapSlide(record, slideId, (s) => ({ ...s, speakerNotes: speakerNotes || undefined }));
}

export function withRealtimeResults(record: UserDeckRecord, slideId: number, enabled: boolean): UserDeckRecord {
  return mapSlide(record, slideId, (s) => ({ ...s, defaultShowResults: enabled }));
}

export function withContentType(record: UserDeckRecord, slideId: number, type: ContentType): UserDeckRecord {
  return mapSlide(record, slideId, (s) => ({ ...s, content: makeDefaultContent(type) }));
}

export function withContentPatch(record: UserDeckRecord, slideId: number, patch: Record<string, any>): UserDeckRecord {
  return mapSlide(record, slideId, (s) => ({ ...s, content: { ...s.content, ...patch } }));
}

export function withWidgetType(record: UserDeckRecord, slideId: number, type: WidgetType | null): UserDeckRecord {
  return mapSlide(record, slideId, (s) => {
    if (type === null) {
      const { widget, ...rest } = s;
      return rest as SlideData;
    }
    const question = s.widget?.question || s.title;
    return { ...s, widget: makeDefaultWidget(type, question) };
  });
}

export function withWidgetPatch(record: UserDeckRecord, slideId: number, patch: Record<string, any>): UserDeckRecord {
  return mapSlide(record, slideId, (s) => (s.widget ? { ...s, widget: { ...s.widget, ...patch } as InteractiveWidgetData } : s));
}

export function withAddedSlide(record: UserDeckRecord): UserDeckRecord {
  const nextId = record.slides.length > 0 ? Math.max(...record.slides.map((s) => s.id)) + 1 : 1;
  return { ...record, slides: renumberSlides([...record.slides, makeBlankSlide(nextId)]) };
}

export function withDuplicatedSlide(record: UserDeckRecord, slideId: number): UserDeckRecord {
  const idx = record.slides.findIndex((s) => s.id === slideId);
  if (idx === -1) return record;
  const clone: SlideData = structuredClone(record.slides[idx]);
  const slides = [...record.slides];
  slides.splice(idx + 1, 0, clone);
  return { ...record, slides: renumberSlides(slides) };
}

export function withRemovedSlide(record: UserDeckRecord, slideId: number): UserDeckRecord {
  if (record.slides.length <= 1) return record;
  return { ...record, slides: renumberSlides(record.slides.filter((s) => s.id !== slideId)) };
}

export function withReorderedSlide(record: UserDeckRecord, slideId: number, direction: 'up' | 'down'): UserDeckRecord {
  const idx = record.slides.findIndex((s) => s.id === slideId);
  if (idx === -1) return record;
  const swapWith = direction === 'up' ? idx - 1 : idx + 1;
  if (swapWith < 0 || swapWith >= record.slides.length) return record;
  const slides = [...record.slides];
  [slides[idx], slides[swapWith]] = [slides[swapWith], slides[idx]];
  return { ...record, slides: renumberSlides(slides) };
}
