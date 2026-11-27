export type RouteId =
  | 'dashboard'
  | 'units'
  | 'vocabulary-flashcards'
  | 'runner-game'
  | 'reading-comprehension'
  | 'essay-ai-evaluation'
  | 'admin-teacher-panel';

export type Language = 'az' | 'ru';

export type WordStatus = 'learned' | 'repeat' | 'pending';

export type PartOfSpeech = 'Noun' | 'Verb' | 'Adjective';

export interface VocabWord {
  id: string;
  number: string;
  unitId: number;
  word: string;
  ipa: string;
  syllables: string;
  pos: PartOfSpeech;
  posLabelAz: string;
  posLabelRu: string;
  cefr: string;
  dimCode: string;
  frequencyLabel: string;
  examWeight: string;
  examWeightHigh: boolean;
  meaningAz: string;
  explanationAz: string;
  meaningRu: string;
  explanationRu: string;
  contextEn: string;
  contextAz: string;
  wordFamily: { label: string; value: string }[];
  collocations: { phrase: string; meaningAz: string }[];
  synonyms: string[];
  antonyms: string[];
  dimTrapNoteAz: string;
  status: WordStatus;
  favorited: boolean;
}

export interface UnitQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanationAz: string;
}

export interface UnitItem {
  id: number;
  code: string;
  title: string;
  cefr: string;
  badgeText: string;
  statusType: 'completed' | 'needs-review' | 'active' | 'locked';
  masteryPercent: number;
  wordsTotal: number;
  wordsMastered: number;
  weakWordsCount: number;
  runnerLevelLabel: string;
  essayScoreLabel: string;
  descriptionAz: string;
  descriptionRu: string;
  grammarFocus: string;
  grammarNotesAz: string[];
  quiz: UnitQuizQuestion[];
}

export interface RunnerQuestion {
  id: string;
  word: string;
  ipa: string;
  pos: string;
  meaningAz: string;
  meaningRu: string;
  contextSentence: string;
  dimNoteAz: string;
  distractors: {
    word: string;
    ipa: string;
    pos: string;
    shortDescAz: string;
    unitTag: string;
  }[];
  correctDescAz: string;
}

export interface RunnerStage {
  id: number;
  stageCode: string;
  title: string;
  subtitleAz: string;
  subtitleRu: string;
  backdropImage: string;
  targetScore: number;
  speedKmh: number;
  questions: RunnerQuestion[];
}

export interface ReadingQuestion {
  id: string;
  type: 'mcq' | 'open';
  promptAz: string;
  promptEn: string;
  options?: string[];
  correctIndex?: number;
  sampleAnswerEn?: string;
  evidenceParagraphIndex: number;
  dimTrapAz: string;
}

export interface ReadingPassage {
  id: string;
  unitId: number;
  unitTitle: string;
  cefr: string;
  title: string;
  subtitle: string;
  readTimeMin: number;
  paragraphs: string[];
  keyWords: { word: string; meaningAz: string }[];
  questions: ReadingQuestion[];
}

export interface EssayPrompt {
  id: string;
  code: string;
  genre: string;
  title: string;
  promptText: string;
  wordTarget: string;
  unitTag: string;
}

export interface EssayCorrection {
  category: string;
  location: string;
  originalSnippet: string;
  suggestedSnippet: string;
  explanation: string;
}

export interface EssayEvaluationReport {
  totalScore: number;
  percentage: number;
  levelLabel: string;
  vocabularyScore: number;
  vocabularyNote: string;
  grammarScore: number;
  grammarNote: string;
  cohesionScore: number;
  cohesionNote: string;
  corrections: EssayCorrection[];
  strengths: string[];
  nextStepRecommendation: string;
  evaluatedAt: string;
}

export interface StudentRecord {
  id: string;
  name: string;
  className: string;
  streakDays: number;
  xp: number;
  runnerScore: number;
  runnerLevel: number;
  wordsMastered: number;
  essayAvg: number;
  weakArea: string;
  isCurrentUser?: boolean;
  recentEssayTitle: string;
  recentEssayScore: number;
}

export interface AppNotification {
  id: string;
  titleAz: string;
  titleRu: string;
  timeLabel: string;
  unread: boolean;
  targetRoute: RouteId;
}
