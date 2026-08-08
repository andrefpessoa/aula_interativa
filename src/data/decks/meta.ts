// Lightweight, content-free deck helpers. Deliberately does NOT import the deck slide
// files (sampleLesson.ts, etc.) — those carry quiz answer keys and speaker notes, and
// anything that imports them (directly or via ./index) gets bundled together with them.
// votingEngine.ts and the student-facing route import from here specifically so that
// answer keys/notes never end up in the JS a student's browser downloads.

export const DEFAULT_DECK_SLUG = 'sample-lesson';

export function getDeckSlugFromUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_DECK_SLUG;
  return new URLSearchParams(window.location.search).get('deck') || DEFAULT_DECK_SLUG;
}
