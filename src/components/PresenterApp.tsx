import React, { useEffect } from 'react';
import { AppShell } from './AppShell';
import { StudentSummaryPage } from './StudentSummaryPage';
import { getActiveDeck } from '../data/decks';

interface PresenterAppProps {
  isSummaryView: boolean;
}

// Dashboard, Editor, presenter, split-screen and Resumo views all need the full deck
// data (answer keys, speaker notes included) — legitimate on the presenter's own
// screen. Kept in its own lazy-loaded chunk (see App.tsx) so that code, and the deck
// content it imports, is never part of the bundle a student's browser downloads.
export const PresenterApp: React.FC<PresenterAppProps> = ({ isSummaryView }) => {
  useEffect(() => {
    document.title = 'Aula Interativa';
  }, []);

  if (isSummaryView) {
    const deck = getActiveDeck();
    return <StudentSummaryPage slides={deck.slides} />;
  }

  return <AppShell />;
};
