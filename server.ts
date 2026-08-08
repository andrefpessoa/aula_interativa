import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { decks } from "./src/data/decks";
import type { SlideData } from "./src/types/presentation";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// All payloads here are short free-text submissions (a word, an idea, a question) —
// 10mb was leftover from the original scaffold and needlessly widened the DoS surface.
app.use(express.json({ limit: "100kb" }));

const MAX_TEXT_LENGTH = 500;
const MAX_NAME_LENGTH = 80;
const MAX_QNA_LIST = 500;
const MAX_IDEAS_PER_SLIDE = 500;

function clampText(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

// Actions only the presenter should be able to trigger. Checked against PRESENTER_PIN
// below — without this, any visitor with the app URL (or anyone calling the API
// directly, with no UI at all) could hijack slide navigation or wipe the class's votes,
// since the presenter/student split was previously enforced only in the browser UI.
const PRESENTER_ONLY_ACTIONS = new Set(["SET_SLIDE", "RESET", "QNA_ANSWER"]);

const PRESENTER_PIN = process.env.PRESENTER_PIN || String(100000 + Math.floor(Math.random() * 900000));
if (!process.env.PRESENTER_PIN) {
  console.warn(`\n⚠️  PRESENTER_PIN not set — using a random PIN for this run: ${PRESENTER_PIN}`);
  console.warn("   It will change on every restart. Set PRESENTER_PIN as an environment");
  console.warn("   variable (see render.yaml) to keep it stable.\n");
}

// Strips answer keys and presenter-only notes before a slide is sent to the student
// route. The full, unredacted deck is only ever used on the presenter's own screen
// (imported there directly, never through this endpoint).
function redactSlideForStudents(slide: SlideData): SlideData {
  const { speakerNotes, ...rest } = slide;
  if (rest.widget && (rest.widget.type === "poll" || rest.widget.type === "quiz")) {
    const { explanation, ...restWidget } = rest.widget as any;
    rest.widget = {
      ...restWidget,
      options: rest.widget.options.map(({ isCorrect, ...opt }: any) => opt),
    } as any;
  }
  return rest;
}

type DeckState = {
  currentSlideIndex: number;
  participantCount: number;
  userVotedSlides: number[];
  votes: Record<number, Record<string, number>>;
  wordCloudResponses: Record<number, Record<string, number>>;
  quizAnswers: Record<number, Record<string, number>>;
  scaleRatings: Record<number, Record<number, number[]>>;
  ideaWall: Record<number, Array<{ id: string; text: string; author?: string; upvotes: number }>>;
  qnaList: Array<{
    id: string;
    studentName: string;
    question: string;
    upvotes: number;
    timestamp: number;
    isAnswered: boolean;
    isHighlighted?: boolean;
  }>;
};

const DEFAULT_DECK = "sample-lesson";

// Presentations created in the new Editor live in the professor's own browser
// (localStorage) — this is what makes that content joinable by students: when the
// presenter clicks "Apresentar", the client publishes a copy here so GET
// /api/deck/:slug can serve it, same as the builtin decks. In-memory only, same
// ephemeral lifetime as presentationStates below (cleared on server restart) — this
// app has no database, so that's an accepted, pre-existing characteristic, not a
// new limitation introduced by custom decks.
type PublishedDeck = { slug: string; label: string; heading: string; courseLabel: string; slides: SlideData[] };
const customDecks: Record<string, PublishedDeck> = {};

const MAX_SLIDES = 60;
const MAX_OPTIONS = 8;
const MAX_STATEMENTS = 10;

function sanitizeWidget(widget: any): SlideData["widget"] {
  if (!widget || typeof widget !== "object") return undefined;
  const type = widget.type;
  const question = clampText(widget.question, MAX_TEXT_LENGTH);
  if (type === "poll" || type === "quiz") {
    const options = Array.isArray(widget.options)
      ? widget.options.slice(0, MAX_OPTIONS).map((o: any) => ({
          id: clampText(o?.id, 20) || "1",
          label: clampText(o?.label, 200),
          ...(type === "quiz" && o?.isCorrect ? { isCorrect: true } : {}),
        }))
      : [];
    if (type === "quiz") {
      return { type, question, options, explanation: clampText(widget.explanation, MAX_TEXT_LENGTH) } as any;
    }
    return { type, question, options } as any;
  }
  if (type === "wordcloud") return { type, question } as any;
  if (type === "scale") {
    return {
      type,
      question,
      minLabel: clampText(widget.minLabel, 100),
      maxLabel: clampText(widget.maxLabel, 100),
      statements: Array.isArray(widget.statements)
        ? widget.statements.slice(0, MAX_STATEMENTS).map((s: unknown) => clampText(s, 200))
        : [],
    } as any;
  }
  if (type === "ideawall") {
    return { type, question, placeholder: clampText(widget.placeholder, 200) } as any;
  }
  return undefined;
}

function sanitizeSlide(slide: any, fallbackId: number): SlideData {
  return {
    id: typeof slide?.id === "number" ? slide.id : fallbackId,
    title: clampText(slide?.title, 200) || `Slide ${fallbackId}`,
    subtitle: slide?.subtitle ? clampText(slide.subtitle, 200) : undefined,
    category: clampText(slide?.category, 100) || `${fallbackId}.`,
    content:
      slide?.content && typeof slide.content === "object"
        ? { description: clampText(slide.content.description, MAX_TEXT_LENGTH) }
        : {},
    widget: sanitizeWidget(slide?.widget),
    defaultShowResults: typeof slide?.defaultShowResults === "boolean" ? slide.defaultShowResults : undefined,
  };
}

function emptyDeckState(): DeckState {
  return {
    currentSlideIndex: 0,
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

// Demo seed data for the sample-lesson deck, so it isn't empty on first load.
// Other decks (including anything you add) start from a clean, empty state.
const seedStates: Record<string, DeckState> = {
  "sample-lesson": {
    currentSlideIndex: 0,
    participantCount: 0,
    userVotedSlides: [],
    votes: {
      1: { '1': 6, '2': 14, '3': 9, '4': 3 },
    },
    wordCloudResponses: {
      4: { "APRENDIZADO": 9, "INTERAÇÃO": 7, "PRÁTICA": 5, "COLABORAÇÃO": 4 },
    },
    quizAnswers: {
      7: { '1': 4, '2': 18, '3': 2, '4': 1 },
    },
    scaleRatings: {
      8: { 0: [4, 5, 4, 5], 1: [3, 4, 4, 3] },
    },
    ideaWall: {
      9: [
        {
          id: "sample_1",
          text: 'Exemplo de contribuição enviada por um estudante fictício.',
          author: "Turma Exemplo",
          upvotes: 3,
        },
      ],
    },
    qnaList: [
      {
        id: "q1",
        studentName: "Estudante Exemplo",
        question: "Esta é uma pergunta de exemplo enviada por um estudante fictício.",
        upvotes: 5,
        timestamp: Date.now() - 1000 * 60 * 15,
        isAnswered: false,
        isHighlighted: true,
      },
    ],
  },
};

// In-memory presentation state, isolated per deck, accessible to all connected devices
const presentationStates: Record<string, DeckState> = {};

function getDeckState(deckSlug: string): DeckState {
  if (!presentationStates[deckSlug]) {
    presentationStates[deckSlug] = seedStates[deckSlug]
      ? { ...seedStates[deckSlug] }
      : emptyDeckState();
  }
  return presentationStates[deckSlug];
}

// API Endpoints for State Synchronization
app.get("/api/state", (req, res) => {
  const deck = typeof req.query.deck === "string" ? req.query.deck : DEFAULT_DECK;
  res.json(getDeckState(deck));
});

// Deck content for the student route — always redacted (no answer keys, no speaker
// notes), regardless of caller. The presenter's own screen never hits this endpoint;
// it uses the full deck data bundled directly into its (separately loaded) code.
app.get("/api/deck/:slug", (req, res) => {
  const deck = decks[req.params.slug] || customDecks[req.params.slug];
  if (!deck) return res.status(404).json({ error: "Deck not found" });
  res.json({
    slug: deck.slug,
    label: deck.label,
    slides: deck.slides.map(redactSlideForStudents),
  });
});

// Publishes a presentation created in the Editor so students can join it. Presenter-only
// (same PIN gate as the other presenter actions) — this is what makes a slide's content
// visible to any caller of GET /api/deck/:slug, so it needs the same protection.
app.post("/api/deck/:slug/publish", (req, res) => {
  const { presenterPin, label, heading, courseLabel, slides } = req.body || {};
  if (presenterPin !== PRESENTER_PIN) {
    return res.status(403).json({ error: "Presenter PIN required" });
  }
  const slug = clampText(req.params.slug, 100);
  if (!slug || decks[slug]) {
    // Never allow shadowing a builtin deck's slug.
    return res.status(400).json({ error: "Invalid slug" });
  }
  if (!Array.isArray(slides) || slides.length === 0) {
    return res.status(400).json({ error: "A presentation needs at least one slide" });
  }
  customDecks[slug] = {
    slug,
    label: clampText(label, 200) || slug,
    heading: clampText(heading, 200),
    courseLabel: clampText(courseLabel, 200),
    slides: slides.slice(0, MAX_SLIDES).map((s: any, i: number) => sanitizeSlide(s, i + 1)),
  };
  res.json({ ok: true, slug });
});

app.post("/api/state/action", (req, res) => {
  const { action, payload, deck, presenterPin } = req.body || {};
  if (!action) return res.status(400).json({ error: "Missing action" });

  if (PRESENTER_ONLY_ACTIONS.has(action) && presenterPin !== PRESENTER_PIN) {
    return res.status(403).json({ error: "Presenter PIN required" });
  }

  const deckSlug = typeof deck === "string" ? deck : DEFAULT_DECK;
  const presentationState = getDeckState(deckSlug);
  const slideIndex = payload?.slideIndex;

  switch (action) {
    case "SET_SLIDE":
      if (typeof payload?.slideIndex === "number") {
        presentationState.currentSlideIndex = payload.slideIndex;
      }
      break;

    case "POLL_VOTE": {
      const { optionId } = payload || {};
      if (typeof slideIndex === "number" && optionId) {
        const votes = { ...(presentationState.votes[slideIndex] || {}) };
        votes[optionId] = (votes[optionId] || 0) + 1;
        presentationState.votes[slideIndex] = votes;
        presentationState.participantCount += 1;
      }
      break;
    }

    case "WORD_CLOUD": {
      const { word } = payload || {};
      if (typeof slideIndex === "number" && word) {
        const cleanWord = clampText(word, MAX_NAME_LENGTH).toUpperCase();
        if (cleanWord) {
          const map = { ...(presentationState.wordCloudResponses[slideIndex] || {}) };
          map[cleanWord] = (map[cleanWord] || 0) + 1;
          presentationState.wordCloudResponses[slideIndex] = map;
          presentationState.participantCount += 1;
        }
      }
      break;
    }

    case "QUIZ_ANSWER": {
      const { optionId } = payload || {};
      if (typeof slideIndex === "number" && optionId) {
        const map = { ...(presentationState.quizAnswers[slideIndex] || {}) };
        map[optionId] = (map[optionId] || 0) + 1;
        presentationState.quizAnswers[slideIndex] = map;
      }
      break;
    }

    case "SCALE_RATING": {
      const { statementIndex, rating } = payload || {};
      if (
        typeof slideIndex === "number" &&
        typeof statementIndex === "number" &&
        typeof rating === "number"
      ) {
        const scale = { ...(presentationState.scaleRatings[slideIndex] || {}) };
        const arr = scale[statementIndex] || [];
        scale[statementIndex] = [...arr, rating];
        presentationState.scaleRatings[slideIndex] = scale;
      }
      break;
    }

    case "IDEA_SUBMIT": {
      const { text, author } = payload || {};
      const cleanText = clampText(text, MAX_TEXT_LENGTH);
      if (typeof slideIndex === "number" && cleanText) {
        const list = presentationState.ideaWall[slideIndex] || [];
        const newIdea = {
          id: Date.now().toString(),
          text: cleanText,
          author: clampText(author, MAX_NAME_LENGTH) || "Estudante",
          upvotes: 1,
        };
        presentationState.ideaWall[slideIndex] = [newIdea, ...list].slice(0, MAX_IDEAS_PER_SLIDE);
      }
      break;
    }

    case "QNA_SUBMIT": {
      const { questionText, studentName } = payload || {};
      const cleanQuestion = clampText(questionText, MAX_TEXT_LENGTH);
      if (cleanQuestion) {
        const newQ = {
          id: "q_" + Date.now(),
          studentName: clampText(studentName, MAX_NAME_LENGTH) || "Estudante",
          question: cleanQuestion,
          upvotes: 1,
          timestamp: Date.now(),
          isAnswered: false,
        };
        presentationState.qnaList = [newQ, ...presentationState.qnaList].slice(0, MAX_QNA_LIST);
      }
      break;
    }

    case "QNA_UPVOTE": {
      const { questionId } = payload || {};
      if (questionId) {
        presentationState.qnaList = presentationState.qnaList.map((q) =>
          q.id === questionId ? { ...q, upvotes: q.upvotes + 1 } : q
        );
      }
      break;
    }

    case "QNA_ANSWER": {
      const { questionId } = payload || {};
      if (questionId) {
        presentationState.qnaList = presentationState.qnaList.map((q) =>
          q.id === questionId ? { ...q, isAnswered: true } : q
        );
      }
      break;
    }

    case "RESET": {
      presentationStates[deckSlug] = emptyDeckState();
      break;
    }
  }

  res.json(getDeckState(deckSlug));
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
