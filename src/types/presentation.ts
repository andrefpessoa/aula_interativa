export type WidgetType = 'poll' | 'wordcloud' | 'quiz' | 'scale' | 'ideawall';

export interface PollOption {
  id: string;
  label: string;
  isCorrect?: boolean;
}

export interface PollWidgetData {
  type: 'poll';
  question: string;
  options: PollOption[];
  allowMultiple?: boolean;
}

export interface WordCloudWidgetData {
  type: 'wordcloud';
  question: string;
  maxWordsPerUser?: number;
}

export interface QuizWidgetData {
  type: 'quiz';
  question: string;
  options: PollOption[];
  explanation: string;
  timeLimitSeconds?: number;
}

export interface ScaleWidgetData {
  type: 'scale';
  question: string;
  minLabel: string;
  maxLabel: string;
  statements: string[];
}

export interface IdeaWallWidgetData {
  type: 'ideawall';
  question: string;
  placeholder?: string;
}

export type InteractiveWidgetData =
  | PollWidgetData
  | WordCloudWidgetData
  | QuizWidgetData
  | ScaleWidgetData
  | IdeaWallWidgetData;

export interface SlideData {
  id: number;
  title: string;
  subtitle?: string;
  category: string;
  speakerNotes?: string;
  widget?: InteractiveWidgetData;
  content: any; // Type-specific content payload for detailed slide layouts
  // Editor-authored hint (Editor's "Resultados em tempo real" toggle): whether this
  // slide should default to showing the live results overlay when first reached.
  // Undefined behaves like true (PresentationLayout already defaults widget slides
  // to the overlay) — only relevant for slides authored in the new Editor.
  defaultShowResults?: boolean;
  // Canvas-layout decks only (see DeckMeta.layout below): this slide's position and
  // default zoom on the shared spatial canvas. Ignored entirely by linear decks.
  canvasPosition?: { x: number; y: number; zoom: number; w?: number; h?: number };
}

export type Slide = SlideData;

export interface QnaQuestion {
  id: string;
  studentName?: string;
  question: string;
  upvotes: number;
  timestamp: number;
  isAnswered: boolean;
  isHighlighted?: boolean;
}

export interface WordCloudEntry {
  text: string;
  count: number;
}

export interface IdeaEntry {
  id: string;
  text: string;
  author?: string;
  timestamp: number;
  upvotes: number;
}

export interface ScaleResponses {
  [statementIndex: number]: number[]; // array of ratings 1-5
}

export interface PresentationState {
  currentSlideIndex: number;
  participantCount: number;
  votes: Record<number, Record<string, number>>; // slideIndex -> optionId -> count
  wordCloudResponses: Record<number, Record<string, number>>; // slideIndex -> word -> count
  quizAnswers: Record<number, Record<string, number>>; // slideIndex -> optionId -> count
  scaleRatings: Record<number, ScaleResponses>; // slideIndex -> statementIndex -> ratings array
  ideaWall: Record<number, IdeaEntry[]>; // slideIndex -> ideas
  qnaList: QnaQuestion[];
  showResultsOverlay: boolean;
  userVotedSlides: number[]; // Slides user voted on locally
}
