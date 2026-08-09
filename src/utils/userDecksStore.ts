import { SlideData } from '../types/presentation';
import { makeBlankSlide } from './deckEditing';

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

function generateSlug(): string {
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createUserDeck(title: string): UserDeckRecord {
  const now = Date.now();
  const slug = generateSlug();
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

// Clones any deck's content (builtin or custom) into a brand-new, independently
// editable custom deck. This is how builtin decks (e.g. the sample lesson) become
// editable: the Editor only ever operates on userDecksStore records, and builtin
// slugs are never allowed to collide with one (both here and server-side, see
// server.ts's publish endpoint), so editing always happens on a copy — the original
// stays intact and the presenter/student views for it never disagree.
export function duplicateDeckFromMeta(meta: {
  label: string;
  heading: string;
  courseLabel: string;
  slides: SlideData[];
}): UserDeckRecord {
  const now = Date.now();
  const slug = generateSlug();
  const record: UserDeckRecord = {
    slug,
    label: `${meta.label} (cópia)`,
    heading: meta.heading,
    courseLabel: meta.courseLabel,
    slides: structuredClone(meta.slides),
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
