import React, { Suspense, lazy } from 'react';
import { StudentEntry } from './components/StudentEntry';

// Lazy-loaded on purpose: PresenterApp (and everything it imports — PresentationLayout,
// the full deck content with quiz answer keys and speaker notes) ends up in a separate
// JS chunk that a student's browser never requests, since the student route below
// renders StudentEntry instead and never touches this import.
const PresenterApp = lazy(() =>
  import('./components/PresenterApp').then((m) => ({ default: m.PresenterApp }))
);

function getUrlParams() {
  if (typeof window === 'undefined') return { view: null as string | null };
  const params = new URLSearchParams(window.location.search);
  return { view: params.get('view') || params.get('role') || params.get('mode') };
}

export default function App() {
  const { view } = getUrlParams();
  const isDirectStudentRoute = view === 'student' || view === 'estudante';
  const isSummaryView = view === 'resumo';

  if (isDirectStudentRoute) {
    return <StudentEntry />;
  }

  return (
    <Suspense fallback={null}>
      <PresenterApp isSummaryView={isSummaryView} />
    </Suspense>
  );
}
