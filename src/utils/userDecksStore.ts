import { SlideData, InteractiveWidgetData, WidgetType } from '../types/presentation';

const STORAGE_KEY = 'classroom_app_user_decks_v1';

export interface UserDeckRecord {
  slug: string;
  label: string;
  heading: string;
  courseLabel: string;
  slides: SlideData[];
  createdAt: number;
  updatedAt: number;
}

// Presentations created in the new Editor. Stored entirely in this browser's own
// localStorage — there is no login/multi-tenant concept in this app, so "minhas
// apresentações" really means "presentations created on this device". Publishing one
// (see Editor's "Apresentar") pushes a redacted copy to the server so students can
// actually join it; the source of truth for editing stays local.
function readAll(): Record<string, UserDeckRecord> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeAll(all: Record<string, UserDeckRecord>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Storage full/unavailable — silently no-op, matches the rest of the app's
    // treatment of localStorage as best-effort local persistence.
  }
}

export function listUserDecks(): UserDeckRecord[] {
  return Object.values(readAll()).sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getUserDeck(slug: string): UserDeckRecord | undefined {
  return readAll()[slug];
}

function defaultWidget(): InteractiveWidgetData {
  return {
    type: 'poll',
    question: 'Nova pergunta',
    options: [
      { id: '1', label: 'Opção 1' },
      { id: '2', label: 'Opção 2' },
      { id: '3', label: 'Opção 3' },
      { id: '4', label: 'Opção 4' },
    ],
  };
}

export function makeBlankSlide(id: number, title = 'Novo slide'): SlideData {
  return {
    id,
    title,
    category: `${id}. Enquete`,
    content: { description: 'Slide criado no editor.' },
    widget: defaultWidget(),
  };
}

export function createUserDeck(title: string): UserDeckRecord {
  const now = Date.now();
  const slug = `custom-${now}-${Math.random().toString(36).slice(2, 7)}`;
  const record: UserDeckRecord = {
    slug,
    label: title.trim() || 'Apresentação sem título',
    heading: `AULA INTERATIVA: ${(title.trim() || 'APRESENTAÇÃO SEM TÍTULO').toUpperCase()}`,
    courseLabel: 'Sua Instituição',
    slides: [makeBlankSlide(1, title.trim() || 'Novo slide')],
    createdAt: now,
    updatedAt: now,
  };
  const all = readAll();
  all[slug] = record;
  writeAll(all);
  return record;
}

export function saveUserDeck(record: UserDeckRecord): UserDeckRecord {
  const updated: UserDeckRecord = { ...record, updatedAt: Date.now() };
  const all = readAll();
  all[updated.slug] = updated;
  writeAll(all);
  return updated;
}

export function deleteUserDeck(slug: string): void {
  const all = readAll();
  delete all[slug];
  writeAll(all);
}

export function addSlide(slug: string): UserDeckRecord | undefined {
  const record = getUserDeck(slug);
  if (!record) return undefined;
  const nextId = record.slides.length > 0 ? Math.max(...record.slides.map((s) => s.id)) + 1 : 1;
  const updated: UserDeckRecord = {
    ...record,
    slides: [...record.slides, makeBlankSlide(nextId)],
  };
  return saveUserDeck(updated);
}

export function removeSlide(slug: string, slideId: number): UserDeckRecord | undefined {
  const record = getUserDeck(slug);
  if (!record || record.slides.length <= 1) return record;
  const updated: UserDeckRecord = {
    ...record,
    slides: record.slides.filter((s) => s.id !== slideId),
  };
  return saveUserDeck(updated);
}

export function updateSlideTitle(slug: string, slideId: number, title: string): UserDeckRecord | undefined {
  const record = getUserDeck(slug);
  if (!record) return undefined;
  const updated: UserDeckRecord = {
    ...record,
    slides: record.slides.map((s) => (s.id === slideId ? { ...s, title } : s)),
  };
  return saveUserDeck(updated);
}

const WIDGET_TYPE_LABELS: Record<WidgetType, string> = {
  poll: 'Enquete',
  quiz: 'Quiz',
  wordcloud: 'Nuvem de palavras',
  scale: 'Escala de concordância',
  ideawall: 'Mural de ideias',
};

export { WIDGET_TYPE_LABELS };

export function updateSlideWidgetType(slug: string, slideId: number, type: WidgetType): UserDeckRecord | undefined {
  const record = getUserDeck(slug);
  if (!record) return undefined;
  const updated: UserDeckRecord = {
    ...record,
    slides: record.slides.map((s) => {
      if (s.id !== slideId) return s;
      const question = s.widget?.question || s.title;
      let widget: InteractiveWidgetData;
      switch (type) {
        case 'poll':
          widget = { type: 'poll', question, options: [{ id: '1', label: 'Opção 1' }, { id: '2', label: 'Opção 2' }, { id: '3', label: 'Opção 3' }, { id: '4', label: 'Opção 4' }] };
          break;
        case 'quiz':
          widget = { type: 'quiz', question, options: [{ id: '1', label: 'Opção 1', isCorrect: true }, { id: '2', label: 'Opção 2' }, { id: '3', label: 'Opção 3' }], explanation: '' };
          break;
        case 'wordcloud':
          widget = { type: 'wordcloud', question };
          break;
        case 'scale':
          widget = { type: 'scale', question, minLabel: 'Discordo totalmente', maxLabel: 'Concordo totalmente', statements: [question] };
          break;
        case 'ideawall':
          widget = { type: 'ideawall', question, placeholder: 'Escreva sua ideia...' };
          break;
      }
      return { ...s, category: `${s.id}. ${WIDGET_TYPE_LABELS[type]}`, widget };
    }),
  };
  return saveUserDeck(updated);
}

export function updateSlideRealtimeResults(slug: string, slideId: number, enabled: boolean): UserDeckRecord | undefined {
  const record = getUserDeck(slug);
  if (!record) return undefined;
  const updated: UserDeckRecord = {
    ...record,
    slides: record.slides.map((s) => (s.id === slideId ? { ...s, defaultShowResults: enabled } : s)),
  };
  return saveUserDeck(updated);
}

export function relativeDate(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return 'agora mesmo';
  if (min < 60) return `há ${min} min`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `há ${hr}h`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `há ${day} ${day === 1 ? 'dia' : 'dias'}`;
  const week = Math.floor(day / 7);
  if (week < 5) return `há ${week} ${week === 1 ? 'semana' : 'semanas'}`;
  const month = Math.floor(day / 30);
  return `há ${month} ${month === 1 ? 'mês' : 'meses'}`;
}
