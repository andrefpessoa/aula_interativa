import { PresentationState, IdeaEntry, QnaQuestion } from '../types/presentation';
// Imports the content-free meta module on purpose (not '../data/decks'), so this file
// — used by both the presenter and the student route — never pulls quiz answer keys or
// speaker notes into the browser bundle. See data/decks/meta.ts for why.
import { DEFAULT_DECK_SLUG, getDeckSlugFromUrl } from '../data/decks/meta';

const STORAGE_KEY_PREFIX = 'classroom_app_presentation_v2';
const CHANNEL_NAME_PREFIX = 'classroom_app_sync_channel';
const DEVICE_VOTES_KEY_PREFIX = 'classroom_app_device_voted_slides_v1';
const PRESENTER_PIN_KEY = 'classroom_app_presenter_pin';

function getEmptyState(): PresentationState {
  return {
    currentSlideIndex: 0,
    showResultsOverlay: true,
    participantCount: 0,
    userVotedSlides: [],
    votes: {},
    wordCloudResponses: {},
    quizAnswers: {},
    scaleRatings: {},
    ideaWall: {},
    qnaList: [],
  };
}

// Demo seed data shown the first time the sample-lesson deck loads, so it isn't
// empty on first load. Other decks (including anything you add) start from a
// clean slate. Mirrors server.ts's seedStates for the same deck.
const seedStates: Record<string, PresentationState> = {
  'sample-lesson': {
    currentSlideIndex: 0,
    showResultsOverlay: true,
    participantCount: 22,
    userVotedSlides: [],
    votes: {
      1: {
        '1': 6,
        '2': 14,
        '3': 9,
        '4': 3,
      },
    },
    wordCloudResponses: {
      4: {
        'APRENDIZADO': 9,
        'INTERAÇÃO': 7,
        'PRÁTICA': 5,
        'COLABORAÇÃO': 4,
      },
    },
    quizAnswers: {
      7: {
        '1': 4,
        '2': 18,
        '3': 2,
        '4': 1,
      },
    },
    scaleRatings: {
      8: {
        0: [4, 5, 4, 5],
        1: [3, 4, 4, 3],
      },
    },
    ideaWall: {
      9: [
        {
          id: 'sample_1',
          text: 'Exemplo de contribuição enviada por um estudante fictício.',
          author: 'Turma Exemplo',
          timestamp: Date.now() - 1000 * 60 * 12,
          upvotes: 3,
        },
      ],
    },
    qnaList: [
      {
        id: 'q1',
        studentName: 'Estudante Exemplo',
        question: 'Esta é uma pergunta de exemplo enviada por um estudante fictício.',
        upvotes: 5,
        timestamp: Date.now() - 1000 * 60 * 15,
        isAnswered: false,
        isHighlighted: true,
      },
    ],
  },
};

export function getStoredPresenterPin(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(PRESENTER_PIN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredPresenterPin(pin: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PRESENTER_PIN_KEY, pin);
  } catch {}
}

// Best-effort read of a deck's total response count for the Dashboard's card grid —
// deliberately doesn't instantiate a VotingEngine (that would open a BroadcastChannel
// and start polling per card). Just peeks at the same localStorage key format.
export function getStoredResponseCount(deckSlug: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_KEY_PREFIX}_${deckSlug}`);
    if (!raw) return 0;
    const state = JSON.parse(raw) as PresentationState;
    let total = 0;
    for (const votes of Object.values(state.votes || {})) {
      total += Object.values(votes).reduce((a, b) => a + b, 0);
    }
    for (const words of Object.values(state.wordCloudResponses || {})) {
      total += Object.values(words).reduce((a, b) => a + b, 0);
    }
    for (const answers of Object.values(state.quizAnswers || {})) {
      total += Object.values(answers).reduce((a, b) => a + b, 0);
    }
    for (const ratings of Object.values(state.scaleRatings || {})) {
      total += Object.values(ratings).reduce((a, b) => a + b.length, 0);
    }
    for (const ideas of Object.values(state.ideaWall || {})) {
      total += ideas.length;
    }
    return total;
  } catch {
    return 0;
  }
}

function getSeedStateFor(deckSlug: string): PresentationState {
  return seedStates[deckSlug] ? { ...seedStates[deckSlug] } : getEmptyState();
}

export class VotingEngine {
  private deckSlug: string;
  private storageKey: string;
  private channelName: string;
  private deviceVotesKey: string;
  private broadcastChannel: BroadcastChannel | null = null;
  private listeners: Array<(state: PresentationState) => void> = [];
  private authRequiredListeners: Array<() => void> = [];
  private state: PresentationState;
  private lastSavedJson: string = '';
  // Presenter-only actions (changing the slide, resetting votes, marking Q&A answered)
  // are rejected by the server unless this matches PRESENTER_PIN there. Persisted locally
  // so the presenter only has to enter it once per browser.
  private presenterPin: string;

  constructor(deckSlug: string = DEFAULT_DECK_SLUG) {
    this.deckSlug = deckSlug;
    this.storageKey = `${STORAGE_KEY_PREFIX}_${deckSlug}`;
    this.channelName = `${CHANNEL_NAME_PREFIX}_${deckSlug}`;
    this.deviceVotesKey = `${DEVICE_VOTES_KEY_PREFIX}_${deckSlug}`;
    this.presenterPin =
      typeof window !== 'undefined' ? localStorage.getItem(PRESENTER_PIN_KEY) || '' : '';
    this.state = this.loadState();

    if (typeof window !== 'undefined') {
      this.attachBroadcastChannel();

      // Deck-agnostic on purpose (reads this.storageKey / this.deckSlug fresh on every
      // firing) — stays correct across bindToDeck() calls without needing to be
      // re-registered, unlike the BroadcastChannel above which is per-channel-name.
      window.addEventListener('storage', (e) => {
        if (e.key === this.storageKey && e.newValue) {
          try {
            const parsed = JSON.parse(e.newValue);
            this.lastSavedJson = e.newValue;
            this.state = {
              ...parsed,
              userVotedSlides: this.getDeviceVotedSlides(),
            };
            this.notifyListeners();
          } catch (err) {
            console.error('Failed to parse state from storage listener', err);
          }
        }
      });

      // Poll server for real-time synchronization across devices
      this.syncFromServer();
      setInterval(() => {
        this.syncFromServer();
      }, 800);
    }
  }

  private attachBroadcastChannel(): void {
    try {
      this.broadcastChannel = new BroadcastChannel(this.channelName);
      this.broadcastChannel.onmessage = (event) => {
        if (event.data && event.data.type === 'STATE_UPDATE') {
          this.state = {
            ...event.data.state,
            userVotedSlides: this.getDeviceVotedSlides(),
          };
          this.notifyListeners();
        }
      };
    } catch (e) {
      console.warn('BroadcastChannel not available, falling back to storage listener');
    }
  }

  // Re-points this same engine instance at a different deck — used when the app
  // shell navigates between presentations without a full page reload (Dashboard →
  // Editor → Apresentar). Without this, the engine would keep syncing votes/Q&A
  // against whichever deck happened to be in the URL when the page first loaded,
  // silently mixing one presentation's responses into another's.
  public bindToDeck(deckSlug: string): void {
    if (deckSlug === this.deckSlug) return;
    this.deckSlug = deckSlug;
    this.storageKey = `${STORAGE_KEY_PREFIX}_${deckSlug}`;
    this.channelName = `${CHANNEL_NAME_PREFIX}_${deckSlug}`;
    this.deviceVotesKey = `${DEVICE_VOTES_KEY_PREFIX}_${deckSlug}`;
    this.lastSavedJson = '';
    this.state = this.loadState();

    if (typeof window !== 'undefined') {
      if (this.broadcastChannel) {
        try {
          this.broadcastChannel.close();
        } catch {}
      }
      this.attachBroadcastChannel();
      this.syncFromServer();
    }
    this.notifyListeners();
  }

  // Helper functions for device-isolated voted slides (scoped per deck)
  private getDeviceVotedSlides(): number[] {
    if (typeof window === 'undefined') return [];
    try {
      const saved =
        localStorage.getItem(this.deviceVotesKey) || sessionStorage.getItem(this.deviceVotesKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  private recordDeviceVotedSlide(slideIndex: number): number[] {
    const current = this.getDeviceVotedSlides();
    const updated = Array.from(new Set([...current, slideIndex]));
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(this.deviceVotesKey, JSON.stringify(updated));
        sessionStorage.setItem(this.deviceVotesKey, JSON.stringify(updated));
      } catch {}
    }
    return updated;
  }

  private async syncFromServer(): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      const res = await fetch(`/api/state?deck=${encodeURIComponent(this.deckSlug)}`);
      if (res.ok) {
        const serverState = await res.json();
        const jsonString = JSON.stringify(serverState);
        if (jsonString !== this.lastSavedJson) {
          this.lastSavedJson = jsonString;
          this.state = {
            ...serverState,
            userVotedSlides: this.getDeviceVotedSlides(),
          };
          this.notifyListeners();
        }
      }
    } catch (e) {
      // Ignore network errors on polling fallback
    }
  }

  private async sendActionToServer(action: string, payload: any): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      const res = await fetch('/api/state/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload, deck: this.deckSlug, presenterPin: this.presenterPin }),
      });
      if (res.status === 403) {
        this.authRequiredListeners.forEach((l) => l());
        return;
      }
      if (res.ok) {
        const serverState = await res.json();
        this.lastSavedJson = JSON.stringify(serverState);
        this.state = {
          ...serverState,
          userVotedSlides: this.getDeviceVotedSlides(),
        };
        this.notifyListeners();
      }
    } catch (e) {
      console.warn('Action send error', e);
    }
  }

  /** Called when a presenter-only action (slide change, reset, Q&A answer) is rejected
   * by the server for a missing/incorrect PIN. The UI can subscribe to prompt for one. */
  public onAuthRequired(listener: () => void): () => void {
    this.authRequiredListeners.push(listener);
    return () => {
      this.authRequiredListeners = this.authRequiredListeners.filter((l) => l !== listener);
    };
  }

  public setPresenterPin(pin: string): void {
    this.presenterPin = pin;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(PRESENTER_PIN_KEY, pin);
      } catch {}
    }
  }

  public getState(): PresentationState {
    return {
      ...this.state,
      userVotedSlides: this.getDeviceVotedSlides(),
    };
  }

  public subscribe(listener: (state: PresentationState) => void): () => void {
    this.listeners.push(listener);
    listener(this.getState());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private saveAndBroadcast(newState: PresentationState): void {
    // Keep local device voted slides separate from global state
    const deviceVoted = this.getDeviceVotedSlides();
    const cleanStateForBroadcast = {
      ...newState,
      userVotedSlides: [], // Strip out before global sync
    };

    this.state = {
      ...cleanStateForBroadcast,
      userVotedSlides: deviceVoted,
    };

    if (typeof window !== 'undefined') {
      try {
        const jsonString = JSON.stringify(cleanStateForBroadcast);
        this.lastSavedJson = jsonString;
        localStorage.setItem(this.storageKey, jsonString);
      } catch (err) {
        console.error('Failed to write localStorage', err);
      }
      if (this.broadcastChannel) {
        try {
          this.broadcastChannel.postMessage({
            type: 'STATE_UPDATE',
            state: cleanStateForBroadcast,
          });
        } catch {}
      }
    }
    this.notifyListeners();
  }

  private notifyListeners(): void {
    const currentState = this.getState();
    this.listeners.forEach((l) => l(currentState));
  }

  private loadState(): PresentationState {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(this.storageKey);
      if (saved) {
        try {
          this.lastSavedJson = saved;
          const parsed = JSON.parse(saved);
          return {
            ...parsed,
            userVotedSlides: this.getDeviceVotedSlides(),
          };
        } catch (e) {
          console.error('Failed to parse saved state', e);
        }
      }
    }
    return {
      ...getSeedStateFor(this.deckSlug),
      userVotedSlides: this.getDeviceVotedSlides(),
    };
  }

  public setSlideIndex(index: number): void {
    const updated = { ...this.state, currentSlideIndex: index };
    this.saveAndBroadcast(updated);
    this.sendActionToServer('SET_SLIDE', { slideIndex: index });
  }

  public toggleResultsOverlay(show?: boolean): void {
    const updated = {
      ...this.state,
      showResultsOverlay: show !== undefined ? show : !this.state.showResultsOverlay,
    };
    this.saveAndBroadcast(updated);
  }

  public submitPollVote(slideIndex: number, optionId: string): void {
    this.recordDeviceVotedSlide(slideIndex);
    const currentSlideVotes = { ...(this.state.votes[slideIndex] || {}) };
    currentSlideVotes[optionId] = (currentSlideVotes[optionId] || 0) + 1;

    const updated: PresentationState = {
      ...this.state,
      participantCount: this.state.participantCount + 1,
      votes: {
        ...this.state.votes,
        [slideIndex]: currentSlideVotes,
      },
    };
    this.saveAndBroadcast(updated);
    this.sendActionToServer('POLL_VOTE', { slideIndex, optionId });
  }

  public submitWordCloudEntry(slideIndex: number, rawWord: string): void {
    const word = rawWord.trim().toUpperCase();
    if (!word) return;

    this.recordDeviceVotedSlide(slideIndex);
    const currentMap = { ...(this.state.wordCloudResponses[slideIndex] || {}) };
    currentMap[word] = (currentMap[word] || 0) + 1;

    const updated: PresentationState = {
      ...this.state,
      participantCount: this.state.participantCount + 1,
      wordCloudResponses: {
        ...this.state.wordCloudResponses,
        [slideIndex]: currentMap,
      },
    };
    this.saveAndBroadcast(updated);
    this.sendActionToServer('WORD_CLOUD', { slideIndex, word });
  }

  public submitQuizAnswer(slideIndex: number, optionId: string): void {
    this.recordDeviceVotedSlide(slideIndex);
    const currentQuiz = { ...(this.state.quizAnswers[slideIndex] || {}) };
    currentQuiz[optionId] = (currentQuiz[optionId] || 0) + 1;

    const updated: PresentationState = {
      ...this.state,
      quizAnswers: {
        ...this.state.quizAnswers,
        [slideIndex]: currentQuiz,
      },
    };
    this.saveAndBroadcast(updated);
    this.sendActionToServer('QUIZ_ANSWER', { slideIndex, optionId });
  }

  public submitScaleRating(slideIndex: number, statementIndex: number, rating: number): void {
    this.recordDeviceVotedSlide(slideIndex);
    const currentScale = { ...(this.state.scaleRatings[slideIndex] || {}) };
    const currentArray = currentScale[statementIndex] || [];
    currentScale[statementIndex] = [...currentArray, rating];

    const updated: PresentationState = {
      ...this.state,
      scaleRatings: {
        ...this.state.scaleRatings,
        [slideIndex]: currentScale,
      },
    };
    this.saveAndBroadcast(updated);
    this.sendActionToServer('SCALE_RATING', { slideIndex, statementIndex, rating });
  }

  public submitIdea(slideIndex: number, text: string, author?: string): void {
    if (!text.trim()) return;
    this.recordDeviceVotedSlide(slideIndex);
    const list = this.state.ideaWall[slideIndex] || [];
    const newEntry: IdeaEntry = {
      id: Date.now().toString(),
      text: text.trim(),
      author: author?.trim() || 'Estudante',
      timestamp: Date.now(),
      upvotes: 1,
    };

    const updated: PresentationState = {
      ...this.state,
      ideaWall: {
        ...this.state.ideaWall,
        [slideIndex]: [newEntry, ...list],
      },
    };
    this.saveAndBroadcast(updated);
    this.sendActionToServer('IDEA_SUBMIT', { slideIndex, text, author });
  }

  public addQnaQuestion(questionText: string, studentName?: string): void {
    if (!questionText.trim()) return;
    const newQ: QnaQuestion = {
      id: 'q_' + Date.now(),
      studentName: studentName?.trim() || 'Estudante',
      question: questionText.trim(),
      upvotes: 1,
      timestamp: Date.now(),
      isAnswered: false,
    };
    const updated = {
      ...this.state,
      qnaList: [newQ, ...this.state.qnaList],
    };
    this.saveAndBroadcast(updated);
    this.sendActionToServer('QNA_SUBMIT', { questionText, studentName });
  }

  public upvoteQnaQuestion(questionId: string): void {
    const updatedList = this.state.qnaList.map((q) => {
      if (q.id === questionId) {
        return { ...q, upvotes: q.upvotes + 1 };
      }
      return q;
    });
    this.saveAndBroadcast({ ...this.state, qnaList: updatedList });
    this.sendActionToServer('QNA_UPVOTE', { questionId });
  }

  public markQnaAnswered(questionId: string): void {
    const updatedList = this.state.qnaList.map((q) => {
      if (q.id === questionId) {
        return { ...q, isAnswered: !q.isAnswered };
      }
      return q;
    });
    this.saveAndBroadcast({ ...this.state, qnaList: updatedList });
    this.sendActionToServer('QNA_ANSWER', { questionId });
  }

  public seedDemoData(): void {
    this.saveAndBroadcast(getSeedStateFor(this.deckSlug));
  }

  public resetVotes(): void {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(this.deviceVotesKey);
        sessionStorage.removeItem(this.deviceVotesKey);
      } catch {}
    }
    const resetState: PresentationState = {
      ...this.state,
      participantCount: 0,
      userVotedSlides: [],
      votes: {},
      wordCloudResponses: {},
      quizAnswers: {},
      scaleRatings: {},
      ideaWall: {},
      qnaList: [],
    };
    this.saveAndBroadcast(resetState);
    this.sendActionToServer('RESET', {});
  }
}

export const votingEngine = new VotingEngine(getDeckSlugFromUrl());
