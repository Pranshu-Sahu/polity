export type DrillType = 'direct_pyq' | 'error_trap' | 'assertion_reason' | 'cloze_fill';

export interface DistractorAnalysis {
  [optionIndex: string]: string; // Detailed breakdown of why each distractor is wrong
}

export interface WeaknessMetadata {
  testedConceptKey: string;
  trapCategory: string; // e.g., 'article_number_trap', 'time_limit_confusion', 'fraction_memorisation', 'mnemonic_boundary_violation', 'range_confusion', 'amendment_majority_type'
  repetitionWeight: number;
}

export interface Drill {
  id: string;
  drillType: DrillType;
  sourceExam: string;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  distractorAnalysis: DistractorAnalysis;
  weaknessMetadata: WeaknessMetadata;
}

export interface ConstitutionalAnchor {
  articles: string;
  part: string;
  amendments?: string;
}

export interface Concept {
  plainEnglishExplanation: string;
  highYieldFacts: string[];
  exceptionsAndTraps: string[];
}

export interface MicroChunk {
  chunkId: string;
  subtopicTitle: string;
  constitutionalAnchor: ConstitutionalAnchor;
  concept: Concept;
  drills: Drill[];
}

export type SRSGrade = 1 | 2 | 3 | 4 | 5; // 1: Again, 2: Hard, 3: Good, 4: Easy (SM-2 grade scale)

export interface DrillAttemptLog {
  timestamp: string; // ISO string
  selectedOption: number;
  isCorrect: boolean;
  timeSpentSeconds: number;
  grade?: SRSGrade;
}

// Spaced Repetition Card State (SuperMemo SM-2)
export interface SRSCardState {
  drillId: string;
  chunkId: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number; // starts at 2.5
  nextReviewDate: string; // ISO string
  history: DrillAttemptLog[];
}

export interface UserStats {
  totalDrillsCompleted: number;
  totalCorrect: number;
  currentStreakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  dailyGoal: number; // default 20
  todayCompletedCount: number;
  fastestRecallSeconds: number;
  averageRecallSeconds: number;
}

export interface WeaknessStat {
  testedConceptKey: string;
  trapCategory: string;
  attemptsCount: number;
  errorsCount: number;
  lastAttemptDate: string;
  repetitionWeight: number;
}

export interface CampaignNodeProgress {
  chunkId: string;
  stars: number; // 0 to 3
  bestScore: number; // e.g., 4 out of 5
  totalQuestions: number;
  completed: boolean;
  lastPlayed?: string;
  attemptsCount: number;
}

export type ActiveTab = 'campaign' | 'explore' | 'drill' | 'srs' | 'weakness' | 'blitz' | 'calculator';
export type ThemeMode = 'dark' | 'slate' | 'sepia' | 'light';

