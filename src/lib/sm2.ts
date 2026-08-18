import { SRSCardState, SRSGrade, DrillAttemptLog } from '../types/polity';

export const INITIAL_EASE_FACTOR = 2.5;
export const MIN_EASE_FACTOR = 1.3;

export function createInitialCardState(drillId: string, chunkId: string): SRSCardState {
  return {
    drillId,
    chunkId,
    repetitions: 0,
    intervalDays: 0,
    easeFactor: INITIAL_EASE_FACTOR,
    nextReviewDate: new Date().toISOString(),
    history: []
  };
}

/**
 * SuperMemo SM-2 Algorithm (corrected per spec)
 *
 * Grades:
 *   1 = Again (complete blackout / wrong answer)
 *   2 = Hard  (recalled with difficulty)
 *   3 = Good  (correct with some effort)
 *   4 = Easy  (instant recall)
 *
 * Rules:
 *   - Incorrect (grade < 3): reset repetitions=0, interval=1, EF -= 0.2 (min 1.3)
 *   - Correct  (grade >= 3): I(1)=1, I(2)=6, I(n)=round(I(n-1)*EF), reps++
 *     EF adjustment: EF' = EF + (0.1 - (5-q)*(0.08 + (5-q)*0.02))
 */
export function calculateSM2(
  card: SRSCardState,
  grade: SRSGrade,
  timeSpentSeconds: number,
  selectedOption: number,
  isCorrect: boolean
): SRSCardState {
  let { repetitions, intervalDays, easeFactor } = card;

  const q = grade; // 1..4 mapped to SM-2 quality scale

  if (q < 3) {
    // Incorrect recall — reset and penalise EF
    repetitions = 0;
    intervalDays = 1;
    easeFactor = Math.max(MIN_EASE_FACTOR, +(easeFactor - 0.2).toFixed(2));
  } else {
    // Correct recall — advance SM-2 interval schedule
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.max(1, Math.round(intervalDays * easeFactor));
    }
    repetitions += 1;

    // Update EF using SM-2 formula
    // For grade 4 (Easy): +0.1  |  grade 3 (Good): 0  |  grade 2 (Hard): -0.14
    const deltaEF = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
    easeFactor = Math.max(MIN_EASE_FACTOR, +(easeFactor + deltaEF).toFixed(2));
  }

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + intervalDays);
  nextDate.setHours(0, 0, 0, 0);

  const attemptLog: DrillAttemptLog = {
    timestamp: new Date().toISOString(),
    selectedOption,
    isCorrect,
    timeSpentSeconds,
    grade
  };

  return {
    ...card,
    repetitions,
    intervalDays,
    easeFactor,
    nextReviewDate: nextDate.toISOString(),
    history: [...card.history, attemptLog]
  };
}

/**
 * Returns true if the card is due for review today (or overdue / never reviewed)
 */
export function isCardDue(card: SRSCardState): boolean {
  if (!card || !card.nextReviewDate) return true;
  const reviewDate = new Date(card.nextReviewDate);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);
  return reviewDate <= todayEnd;
}

export type MaturityLevel = 'new' | 'learning' | 'review' | 'mastered';

export function getMaturityLevel(card?: SRSCardState): MaturityLevel {
  if (!card || card.repetitions === 0) return 'new';
  if (card.repetitions <= 2) return 'learning';
  if (card.intervalDays < 21) return 'review';
  return 'mastered';
}

export function getMaturityLabel(level: MaturityLevel): { label: string; color: string } {
  switch (level) {
    case 'new':
      return { label: 'New', color: 'text-slate-400 bg-slate-800/60 border-slate-700' };
    case 'learning':
      return { label: 'Learning', color: 'text-amber-400 bg-amber-950/40 border-amber-800/60' };
    case 'review':
      return { label: 'Review', color: 'text-cyan-400 bg-cyan-950/40 border-cyan-800/60' };
    case 'mastered':
      return { label: 'Mastered', color: 'text-emerald-400 bg-emerald-950/40 border-emerald-800/60' };
  }
}
