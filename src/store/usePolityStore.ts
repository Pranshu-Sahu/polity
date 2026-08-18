import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  ActiveTab,
  ThemeMode,
  SRSCardState,
  SRSGrade,
  UserStats,
  WeaknessStat,
  CampaignNodeProgress
} from '../types/polity';

import { idbStorage } from '../lib/storage';
import { createInitialCardState, calculateSM2, isCardDue, getMaturityLevel } from '../lib/sm2';
import { getAllDrills, POLITY_DATA } from '../data/polityData';
import { soundFx } from '../lib/sound';
import { triggerConfetti } from '../lib/confetti';

interface DrillSessionResult {
  drillId: string;
  selectedOption: number;
  isCorrect: boolean;
  timeSpentSeconds: number;
  grade?: SRSGrade;
}

interface PolityState {
  // Navigation
  activeTab: ActiveTab;
  selectedChunkId: string | null;
  selectedDrillId: string | null;
  theme: ThemeMode;
  isSoundMuted: boolean;
  isShortcutsOpen: boolean;

  // Spaced Repetition Cards
  cards: Record<string, SRSCardState>;

  // Drill Arena State
  currentQueue: string[];
  currentIndex: number;
  sessionTitle: string;
  sessionResults: DrillSessionResult[];
  isSessionActive: boolean;

  // Bookmarks & Facts
  bookmarkedDrillIds: string[];
  checkedFacts: Record<string, boolean>;

  // Campaign Mode State
  campaignProgress: Record<string, CampaignNodeProgress>;
  claimedChests: string[];
  activeCampaignChunkId: string | null;

  // User Stats
  stats: UserStats;

  // Actions
  setActiveTab: (tab: ActiveTab) => void;
  setSelectedChunkId: (chunkId: string | null) => void;
  setSelectedDrillId: (drillId: string | null) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleSound: () => void;
  setShortcutsOpen: (open: boolean) => void;

  toggleBookmark: (drillId: string) => void;
  toggleFactChecked: (factKey: string) => void;

  // Campaign Actions
  recordCampaignResult: (chunkId: string, score: number, totalQuestions: number, stars: number) => void;
  claimChest: (chestId: string) => void;
  startCampaignStageDrill: (chunkId: string) => void;
  getCampaignTotalStars: () => number;
  getCampaignCompletedStagesCount: () => number;
  getNextActiveChunkId: () => string;

  // Drill Session Starters
  startDrillSession: (drillIds: string[], sessionTitle: string) => void;
  startChunkDrill: (chunkId: string) => void;
  startAllDrills: () => void;
  startSrsReview: () => void;
  startWeaknessRemediation: (trapCategory?: string) => void;
  startBlitzExam: (count?: number) => void;
  nextDrill: () => void;
  prevDrill: () => void;
  jumpToDrill: (index: number) => void;
  finishSession: () => void;

  // Answer Logging & SM-2 Evaluation
  recordAnswer: (
    drillId: string,
    chunkId: string,
    selectedOption: number,
    isCorrect: boolean,
    timeSpentSeconds: number,
    grade?: SRSGrade
  ) => void;

  // Selectors & Computations
  getDueCardsCount: () => number;
  getMaturityCounts: () => { newCount: number; learningCount: number; reviewCount: number; masteredCount: number };
  getWeaknessStats: () => WeaknessStat[];
  getRetentionRate: () => number;
  resetAllData: () => void;
}


const getTodayString = () => new Date().toISOString().split('T')[0];

export const usePolityStore = create<PolityState>()(
  persist(
    (set, get) => ({
      activeTab: 'explore',
      selectedChunkId: POLITY_DATA[0]?.chunkId || null,
      selectedDrillId: null,
      theme: 'dark',
      isSoundMuted: false,
      isShortcutsOpen: false,

      cards: {},
      currentQueue: [],
      currentIndex: 0,
      sessionTitle: '',
      sessionResults: [],
      isSessionActive: false,

      bookmarkedDrillIds: [],
      checkedFacts: {},

      // Campaign Mode
      campaignProgress: {},
      claimedChests: [],
      activeCampaignChunkId: null,

      stats: {
        totalDrillsCompleted: 0,
        totalCorrect: 0,
        currentStreakDays: 1,
        lastActiveDate: getTodayString(),
        dailyGoal: 20,
        todayCompletedCount: 0,
        fastestRecallSeconds: 0,
        averageRecallSeconds: 0,
      },

      setActiveTab: (tab) => set({ activeTab: tab }),
      setSelectedChunkId: (chunkId) => set({ selectedChunkId: chunkId }),
      setSelectedDrillId: (drillId) => set({ selectedDrillId: drillId }),
      setTheme: (theme) => {
        set({ theme });
        if (typeof document !== 'undefined') {
          const root = document.documentElement;
          root.classList.remove('dark', 'slate-theme', 'sepia-theme', 'light-theme');
          if (theme === 'dark') root.classList.add('dark');
          else if (theme === 'slate') root.classList.add('dark', 'slate-theme');
          else if (theme === 'sepia') root.classList.add('sepia-theme');
          else if (theme === 'light') root.classList.add('light-theme');
        }
      },
      toggleSound: () => {
        const current = get().isSoundMuted;
        soundFx.setMuted(!current);
        set({ isSoundMuted: !current });
      },
      setShortcutsOpen: (open) => set({ isShortcutsOpen: open }),

      toggleBookmark: (drillId) => {
        set((state) => {
          const exists = state.bookmarkedDrillIds.includes(drillId);
          return {
            bookmarkedDrillIds: exists
              ? state.bookmarkedDrillIds.filter((id) => id !== drillId)
              : [...state.bookmarkedDrillIds, drillId],
          };
        });
      },

      toggleFactChecked: (factKey) => {
        set((state) => ({
          checkedFacts: {
            ...state.checkedFacts,
            [factKey]: !state.checkedFacts[factKey],
          },
        }));
      },

      // Campaign Actions
      recordCampaignResult: (chunkId, score, totalQuestions, stars) => {
        const current = get().campaignProgress[chunkId];
        const prevStars = current?.stars || 0;
        const prevBestScore = current?.bestScore || 0;
        const attempts = (current?.attemptsCount || 0) + 1;

        const newStars = Math.max(prevStars, stars);
        const newBestScore = Math.max(prevBestScore, score);

        set((state) => ({
          campaignProgress: {
            ...state.campaignProgress,
            [chunkId]: {
              chunkId,
              stars: newStars,
              bestScore: newBestScore,
              totalQuestions,
              completed: newStars > 0,
              lastPlayed: new Date().toISOString(),
              attemptsCount: attempts,
            },
          },
        }));
      },

      claimChest: (chestId) => {
        if (get().claimedChests.includes(chestId)) return;
        soundFx.playChestOpen();
        set((state) => ({
          claimedChests: [...state.claimedChests, chestId],
        }));
      },

      startCampaignStageDrill: (chunkId) => {
        const chunk = POLITY_DATA.find((c) => c.chunkId === chunkId);
        if (!chunk || !chunk.drills.length) return;
        const drillIds = chunk.drills.map((d) => d.id);
        set({
          activeCampaignChunkId: chunkId,
          currentQueue: drillIds,
          currentIndex: 0,
          sessionTitle: `🎯 Campaign Stage: ${chunk.subtopicTitle}`,
          sessionResults: [],
          isSessionActive: true,
          activeTab: 'drill',
        });
      },

      getCampaignTotalStars: () => {
        const progress = get().campaignProgress;
        return Object.values(progress).reduce((acc, p) => acc + (p.stars || 0), 0);
      },

      getCampaignCompletedStagesCount: () => {
        const progress = get().campaignProgress;
        return Object.values(progress).filter((p) => p.completed).length;
      },

      getNextActiveChunkId: () => {
        const progress = get().campaignProgress;
        const uncompleted = POLITY_DATA.find((c) => !progress[c.chunkId]?.completed);
        return uncompleted ? uncompleted.chunkId : (POLITY_DATA[0]?.chunkId || '');
      },


      startDrillSession: (drillIds, sessionTitle) => {
        if (drillIds.length === 0) return;
        set({
          currentQueue: drillIds,
          currentIndex: 0,
          sessionTitle,
          sessionResults: [],
          isSessionActive: true,
          activeTab: 'drill',
        });
      },

      startChunkDrill: (chunkId) => {
        const chunk = POLITY_DATA.find((c) => c.chunkId === chunkId);
        if (!chunk || !chunk.drills.length) return;
        const drillIds = chunk.drills.map((d) => d.id);
        get().startDrillSession(drillIds, `${chunk.subtopicTitle} (4-Angle Drills)`);
      },

      startAllDrills: () => {
        const all = getAllDrills().map((d) => d.id);
        // Shuffle drills for active recall
        const shuffled = [...all].sort(() => Math.random() - 0.5);
        get().startDrillSession(shuffled, 'Comprehensive Polity Mastery (All 52 Drills)');
      },

      startSrsReview: () => {
        const cards = get().cards;
        const allDrills = getAllDrills();
        // Due drills
        const dueDrillIds: string[] = [];

        for (const drill of allDrills) {
          const card = cards[drill.id];
          if (!card || isCardDue(card)) {
            dueDrillIds.push(drill.id);
          }
        }

        if (dueDrillIds.length === 0) {
          // If no cards due, review learning/hard cards or all
          const reviewIds = allDrills.map((d) => d.id).slice(0, 10);
          get().startDrillSession(reviewIds, 'Spaced Repetition Review (Top 10 Queue)');
        } else {
          get().startDrillSession(dueDrillIds, `Daily SRS Review Queue (${dueDrillIds.length} Due)`);
        }
      },

      startWeaknessRemediation: (trapCategory) => {
        const allDrills = getAllDrills();
        const cards = get().cards;

        let targetDrills = allDrills;

        if (trapCategory) {
          targetDrills = allDrills.filter(
            (d) => d.weaknessMetadata?.trapCategory === trapCategory
          );
        } else {
          // Find drills with highest error rate or low ease factor
          targetDrills = allDrills.filter((d) => {
            const card = cards[d.id];
            if (!card) return false;
            const errors = card.history.filter((h) => !h.isCorrect).length;
            return errors > 0 || card.easeFactor < 2.2;
          });

          if (targetDrills.length === 0) {
            // Pick drills with highest repetition weights
            targetDrills = [...allDrills].sort(
              (a, b) =>
                (b.weaknessMetadata?.repetitionWeight || 1) -
                (a.weaknessMetadata?.repetitionWeight || 1)
            ).slice(0, 15);
          }
        }

        const drillIds = targetDrills.map((d) => d.id);
        get().startDrillSession(
          drillIds,
          trapCategory
            ? `Targeted Trap Drill: ${trapCategory.replace(/_/g, ' ').toUpperCase()}`
            : 'Mistake Remediation Arena'
        );
      },

      startBlitzExam: (count = 20) => {
        const all = getAllDrills();
        const shuffled = [...all].sort(() => Math.random() - 0.5).slice(0, count);
        get().startDrillSession(
          shuffled.map((d) => d.id),
          `Exam Blitz Simulation (${count} Questions — Timed)`
        );
        get().setActiveTab('blitz');
      },

      nextDrill: () => {
        set((state) => {
          if (state.currentIndex < state.currentQueue.length - 1) {
            return { currentIndex: state.currentIndex + 1 };
          }
          return state;
        });
      },

      prevDrill: () => {
        set((state) => {
          if (state.currentIndex > 0) {
            return { currentIndex: state.currentIndex - 1 };
          }
          return state;
        });
      },

      jumpToDrill: (index) => {
        set((state) => {
          if (index >= 0 && index < state.currentQueue.length) {
            return { currentIndex: index };
          }
          return state;
        });
      },

      finishSession: () => {
        const state = get();
        if (state.activeCampaignChunkId && state.sessionResults.length > 0) {
          const totalQ = state.sessionResults.length;
          const correctQ = state.sessionResults.filter((r) => r.isCorrect).length;
          const ratio = correctQ / totalQ;

          let stars = 0;
          if (ratio === 1) stars = 3;
          else if (ratio >= 0.7) stars = 2;
          else if (ratio >= 0.4) stars = 1;

          state.recordCampaignResult(state.activeCampaignChunkId, correctQ, totalQ, stars);

          if (stars > 0) {
            soundFx.playStageClear();
            if (typeof window !== 'undefined') {
              triggerConfetti(window.innerWidth / 2, window.innerHeight * 0.4, 100);
            }
          } else {
            soundFx.playFanfare();
          }
        } else {
          soundFx.playFanfare();
        }

        set({ isSessionActive: false, activeCampaignChunkId: null });
      },


      recordAnswer: (drillId, chunkId, selectedOption, isCorrect, timeSpentSeconds, userGrade) => {
        const today = getTodayString();
        const currentCards = get().cards;
        const currentStats = get().stats;

        // Default grade: 4 (Good) if correct, 1 (Again) if incorrect
        const grade: SRSGrade = userGrade || (isCorrect ? 4 : 1);

        // Update or create SRS card state
        const existingCard = currentCards[drillId] || createInitialCardState(drillId, chunkId);
        const updatedCard = calculateSM2(
          existingCard,
          grade,
          timeSpentSeconds,
          selectedOption,
          isCorrect
        );

        // Update stats
        const isNewDay = currentStats.lastActiveDate !== today;
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        let streak = currentStats.currentStreakDays;
        if (isNewDay) {
          if (currentStats.lastActiveDate === yesterdayStr) {
            streak += 1;
          } else {
            streak = 1;
          }
        }

        const totalCompleted = currentStats.totalDrillsCompleted + 1;
        const totalCorrect = currentStats.totalCorrect + (isCorrect ? 1 : 0);
        const fastest =
          currentStats.fastestRecallSeconds === 0
            ? timeSpentSeconds
            : Math.min(currentStats.fastestRecallSeconds, timeSpentSeconds);
        const avg = +(
          (currentStats.averageRecallSeconds * currentStats.totalDrillsCompleted +
            timeSpentSeconds) /
          totalCompleted
        ).toFixed(1);

        const newStats: UserStats = {
          totalDrillsCompleted: totalCompleted,
          totalCorrect,
          currentStreakDays: streak,
          lastActiveDate: today,
          dailyGoal: currentStats.dailyGoal,
          todayCompletedCount: isNewDay ? 1 : currentStats.todayCompletedCount + 1,
          fastestRecallSeconds: fastest,
          averageRecallSeconds: avg,
        };

        // Sound effect
        if (isCorrect) {
          soundFx.playCorrect();
        } else {
          soundFx.playIncorrect();
        }

        set((state) => ({
          cards: {
            ...state.cards,
            [drillId]: updatedCard,
          },
          stats: newStats,
          sessionResults: [
            ...state.sessionResults,
            { drillId, selectedOption, isCorrect, timeSpentSeconds, grade },
          ],
        }));
      },

      getDueCardsCount: () => {
        const cards = get().cards;
        const allDrills = getAllDrills();
        let count = 0;
        for (const drill of allDrills) {
          const card = cards[drill.id];
          if (!card || isCardDue(card)) {
            count++;
          }
        }
        return count;
      },

      getMaturityCounts: () => {
        const cards = get().cards;
        const allDrills = getAllDrills();
        let newCount = 0;
        let learningCount = 0;
        let reviewCount = 0;
        let masteredCount = 0;

        for (const drill of allDrills) {
          const card = cards[drill.id];
          const level = getMaturityLevel(card);
          if (level === 'new') newCount++;
          else if (level === 'learning') learningCount++;
          else if (level === 'review') reviewCount++;
          else if (level === 'mastered') masteredCount++;
        }

        return { newCount, learningCount, reviewCount, masteredCount };
      },

      getWeaknessStats: () => {
        const cards = get().cards;
        const allDrills = getAllDrills();
        const map = new Map<string, WeaknessStat>();

        for (const drill of allDrills) {
          const card = cards[drill.id];
          const trapCategory = drill.weaknessMetadata?.trapCategory || 'general_recall';
          const testedConceptKey = drill.weaknessMetadata?.testedConceptKey || drill.id;
          const key = `${trapCategory}:::${testedConceptKey}`;

          if (!map.has(key)) {
            map.set(key, {
              testedConceptKey,
              trapCategory,
              attemptsCount: 0,
              errorsCount: 0,
              lastAttemptDate: '',
              repetitionWeight: drill.weaknessMetadata?.repetitionWeight || 1,
            });
          }

          const entry = map.get(key)!;
          if (card && card.history.length > 0) {
            entry.attemptsCount += card.history.length;
            entry.errorsCount += card.history.filter((h) => !h.isCorrect).length;
            const lastH = card.history[card.history.length - 1];
            if (!entry.lastAttemptDate || lastH.timestamp > entry.lastAttemptDate) {
              entry.lastAttemptDate = lastH.timestamp;
            }
          }
        }

        return Array.from(map.values()).sort((a, b) => {
          // Sort by highest error rate, then by repetition weight
          const rateA = a.attemptsCount > 0 ? a.errorsCount / a.attemptsCount : 0;
          const rateB = b.attemptsCount > 0 ? b.errorsCount / b.attemptsCount : 0;
          if (rateB !== rateA) return rateB - rateA;
          return b.repetitionWeight - a.repetitionWeight;
        });
      },

      getRetentionRate: () => {
        const stats = get().stats;
        if (stats.totalDrillsCompleted === 0) return 100;
        return +((stats.totalCorrect / stats.totalDrillsCompleted) * 100).toFixed(1);
      },

      resetAllData: () => {
        set({
          cards: {},
          sessionResults: [],
          bookmarkedDrillIds: [],
          checkedFacts: {},
          stats: {
            totalDrillsCompleted: 0,
            totalCorrect: 0,
            currentStreakDays: 1,
            lastActiveDate: getTodayString(),
            dailyGoal: 20,
            todayCompletedCount: 0,
            fastestRecallSeconds: 0,
            averageRecallSeconds: 0,
          },
        });
      },
    }),
    {
      name: 'polity-recall-store-v1',
      storage: createJSONStorage(() => idbStorage),
      partialize: (state) => ({
        cards: state.cards,
        bookmarkedDrillIds: state.bookmarkedDrillIds,
        checkedFacts: state.checkedFacts,
        stats: state.stats,
        theme: state.theme,
        isSoundMuted: state.isSoundMuted,
        campaignProgress: state.campaignProgress,
        claimedChests: state.claimedChests,
      }),

    }
  )
);
