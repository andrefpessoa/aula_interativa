import { SlideData } from '../../types/presentation';
import { sampleLessonSlides } from './sampleLesson';
import { generosAcademicosSlides, GENEROS_ACADEMICOS_CANVAS_SIZE } from './generosAcademicosEdificacoes';
import { DEFAULT_DECK_SLUG, getDeckSlugFromUrl as getRawDeckSlugFromUrl } from './meta';
import { getUserDeck, listUserDecks } from '../../utils/userDecksStore';

export interface DeckMeta {
  slug: string;
  label: string;
  heading: string;
  courseLabel: string;
  slides: SlideData[];
  // Absent/'linear' = classic one-slide-at-a-time deck (SlideRenderer full-screen,
  // Próximo/Anterior). 'canvas' = every slide is a node on one shared spatial canvas
  // the presenter flies between (see SpatialCanvas) — slides need `canvasPosition`.
  layout?: 'linear' | 'canvas';
  // Canvas layout only: total world size, used to fit the whole canvas in the
  // overview ('O' key / minimap). Ignored for linear decks.
  canvasSize?: { width: number; height: number };
}

export const decks: Record<string, DeckMeta> = {
  'sample-lesson': {
    slug: 'sample-lesson',
    label: 'Aula de Exemplo',
    heading: 'AULA INTERATIVA: EXEMPLO',
    courseLabel: 'Sua Instituição',
    slides: sampleLessonSlides,
  },
  'generos-academicos-edificacoes': {
    slug: 'generos-academicos-edificacoes',
    label: 'Gêneros Acadêmicos (Edificações)',
    heading: 'FUNDAMENTOS DA COMUNICAÇÃO',
    courseLabel: 'Técnico em Edificações — IFPE Caruaru',
    slides: generosAcademicosSlides,
    layout: 'canvas',
    canvasSize: GENEROS_ACADEMICOS_CANVAS_SIZE,
  },
};

export { DEFAULT_DECK_SLUG };

// Builtin decks live in source (isCustom omitted/false); decks created in the new
// Editor live in this browser's localStorage (see userDecksStore.ts) and resolve
// here too, so PresentationLayout/votingEngine treat both uniformly by slug. This
// module already carries answer keys/speaker notes for the builtin decks, so — like
// the rest of this file — it must stay out of the student-facing bundle (see meta.ts).
export interface DashboardEntry {
  slug: string;
  label: string;
  courseLabel: string;
  slideCount: number;
  isCustom: boolean;
  updatedAt?: number;
}

export function getDeckSlugFromUrl(): string {
  const slug = getRawDeckSlugFromUrl();
  return isKnownDeck(slug) ? slug : DEFAULT_DECK_SLUG;
}

export function isKnownDeck(slug: string): boolean {
  return !!decks[slug] || !!getUserDeck(slug);
}

export function getDeckBySlug(slug: string): DeckMeta | undefined {
  if (decks[slug]) return decks[slug];
  const userDeck = getUserDeck(slug);
  if (!userDeck) return undefined;
  return {
    slug: userDeck.slug,
    label: userDeck.label,
    heading: userDeck.heading,
    courseLabel: userDeck.courseLabel,
    slides: userDeck.slides,
  };
}

export function getActiveDeck(): DeckMeta {
  return getDeckBySlug(getDeckSlugFromUrl()) || decks[DEFAULT_DECK_SLUG];
}

// For the Dashboard's card grid: builtin decks first (stable order), then the
// professor's own presentations, most recently edited first.
export function listAllPresentations(): DashboardEntry[] {
  const builtin: DashboardEntry[] = Object.values(decks).map((d) => ({
    slug: d.slug,
    label: d.label,
    courseLabel: d.courseLabel,
    slideCount: d.slides.length,
    isCustom: false,
  }));
  const custom: DashboardEntry[] = listUserDecks().map((d) => ({
    slug: d.slug,
    label: d.label,
    courseLabel: d.courseLabel,
    slideCount: d.slides.length,
    isCustom: true,
    updatedAt: d.updatedAt,
  }));
  return [...builtin, ...custom];
}
