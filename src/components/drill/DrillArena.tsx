import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Clock,
  Bookmark,
  Sparkles,
  HelpCircle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Zap,
  Target,
  Award,
  Home
} from 'lucide-react';
import { usePolityStore } from '../../store/usePolityStore';
import { getDrillById, getChunkById } from '../../data/polityData';
import { DirectPyqCard } from './DirectPyqCard';
import { ErrorTrapCard } from './ErrorTrapCard';
import { AssertionReasonCard } from './AssertionReasonCard';
import { ClozeFillCard } from './ClozeFillCard';
import { DistractorTeardown } from './DistractorTeardown';
import { SrsRatingBar } from './SrsRatingBar';
import { useGlobalKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { SRSGrade } from '../../types/polity';
import { soundFx } from '../../lib/sound';

export const DrillArena: React.FC = () => {
  const {
    currentQueue,
    currentIndex,
    sessionTitle,
    sessionResults,
    isSessionActive,
    nextDrill,
    prevDrill,
    jumpToDrill,
    recordAnswer,
    finishSession,
    bookmarkedDrillIds,
    toggleBookmark,
    startAllDrills,
    startWeaknessRemediation,
    setActiveTab,
    startDrillSession
  } = usePolityStore();

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState<SRSGrade | undefined>(undefined);
  const [timerSeconds, setTimerSeconds] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const currentDrillId = currentQueue[currentIndex];
  const currentDrill = currentDrillId ? getDrillById(currentDrillId) : null;
  const parentChunk = currentDrill ? getChunkById(currentDrill.chunkId) : null;
  const isBookmarked = currentDrill ? bookmarkedDrillIds.includes(currentDrill.id) : false;

  // Check if current question has already been answered in this session
  const previousAttempt = sessionResults.find((r) => r.drillId === currentDrillId);

  // Timer Effect
  useEffect(() => {
    if (isAnswered) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    setTimerSeconds(0);
    timerRef.current = setInterval(() => {
      setTimerSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentIndex, isAnswered]);

  // Reset state when switching drill
  useEffect(() => {
    if (previousAttempt) {
      setSelectedOption(previousAttempt.selectedOption);
      setIsAnswered(true);
      setSelectedGrade(previousAttempt.grade);
      setTimerSeconds(previousAttempt.timeSpentSeconds);
    } else {
      setSelectedOption(null);
      setIsAnswered(false);
      setShowHint(false);
      setShowExplanation(false);
      setSelectedGrade(undefined);
    }
  }, [currentIndex, currentDrillId, previousAttempt]);

  // Trigger celebration on session complete
  const isSessionFinished = !isSessionActive && sessionResults.length > 0;
  useEffect(() => {
    if (isSessionFinished) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#38bdf8', '#fbbf24', '#34d399', '#818cf8']
        });
      } catch {
        // ignore
      }
    }
  }, [isSessionFinished]);

  // Option submission logic
  const handleSelectOption = (index: number) => {
    if (isAnswered || !currentDrill) return;
    setSelectedOption(index);
    setIsAnswered(true);
    setShowExplanation(true);

    const isCorrect = index === currentDrill.correctOptionIndex;
    const timeSpent = Math.max(1, timerSeconds);
    const defaultGrade: SRSGrade = isCorrect ? 4 : 1;
    setSelectedGrade(defaultGrade);

    recordAnswer(
      currentDrill.id,
      currentDrill.chunkId,
      index,
      isCorrect,
      timeSpent,
      defaultGrade
    );
  };

  const handleRateSRS = (grade: SRSGrade) => {
    if (!currentDrill || !isAnswered) return;
    setSelectedGrade(grade);
    const isCorrect = selectedOption === currentDrill.correctOptionIndex;
    const timeSpent = Math.max(1, timerSeconds);

    recordAnswer(
      currentDrill.id,
      currentDrill.chunkId,
      selectedOption ?? 0,
      isCorrect,
      timeSpent,
      grade
    );

    // Auto advance to next question after small delay
    setTimeout(() => {
      if (currentIndex < currentQueue.length - 1) {
        nextDrill();
      } else {
        finishSession();
      }
    }, 350);
  };

  const handleSubmitOrNext = () => {
    if (!isAnswered) {
      if (selectedOption !== null) {
        handleSelectOption(selectedOption);
      }
    } else {
      if (currentIndex < currentQueue.length - 1) {
        nextDrill();
      } else {
        finishSession();
      }
    }
  };

  // Keyboard Shortcuts Hook
  useGlobalKeyboardShortcuts({
    onSelectOption: (idx) => {
      if (!isAnswered) handleSelectOption(idx);
    },
    onSubmitOrNext: handleSubmitOrNext,
    onToggleExplanation: () => setShowExplanation(!showExplanation),
    onToggleHint: () => setShowHint(!showHint),
    onToggleBookmark: () => currentDrill && toggleBookmark(currentDrill.id),
    onNext: () => {
      if (currentIndex < currentQueue.length - 1) nextDrill();
    },
    onPrev: () => {
      if (currentIndex > 0) prevDrill();
    },
    onRateSRS: (grade) => {
      if (isAnswered) handleRateSRS(grade);
    },
    isAnswered,
  });

  // Empty state if no session is running
  if (!currentDrill || currentQueue.length === 0) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center space-y-6 animate-fade-in-up">
        <div className="w-16 h-16 rounded-2xl bg-cyan-950/60 border border-cyan-800/60 text-cyan-400 flex items-center justify-center mx-auto shadow-glow-cyan">
          <Zap className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold text-slate-100">Recall Arena Ready</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Choose a drill mode to start testing your constitutional recall with instant distractor teardowns.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto pt-4">
          <button
            onClick={() => {
              soundFx.playKeyClick();
              startAllDrills();
            }}
            className="p-4 rounded-2xl bg-gradient-to-r from-cyan-600 to-sky-500 hover:from-cyan-500 hover:to-sky-400 text-white font-bold text-sm shadow-glow-cyan transition-all flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>Launch All 52 Drills</span>
          </button>
          <button
            onClick={() => {
              soundFx.playKeyClick();
              startWeaknessRemediation();
            }}
            className="p-4 rounded-2xl bg-slate-900 border border-rose-900/50 hover:border-rose-700 text-rose-300 font-bold text-sm transition-all flex items-center justify-center gap-2"
          >
            <Target className="w-4 h-4 text-rose-400" />
            <span>Mistake Remediation</span>
          </button>
        </div>
      </div>
    );
  }

  // Session Summary Screen
  if (isSessionFinished) {
    const total = sessionResults.length;
    const correct = sessionResults.filter((r) => r.isCorrect).length;
    const accuracy = total > 0 ? ((correct / total) * 100).toFixed(0) : '0';
    const totalTime = sessionResults.reduce((acc, r) => acc + r.timeSpentSeconds, 0);
    const avgTime = total > 0 ? (totalTime / total).toFixed(1) : '0';
    const missedDrillIds = sessionResults.filter((r) => !r.isCorrect).map((r) => r.drillId);

    return (
      <div className="max-w-2xl mx-auto py-8 space-y-6 animate-fade-in-up">
        <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-2xl text-center space-y-6 relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-emerald-400 text-slate-950 flex items-center justify-center mx-auto shadow-glow-cyan font-bold">
            <Award className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
              Session Completed
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100">
              Drill Mastery Scorecard
            </h2>
            <p className="text-xs text-slate-400">{sessionTitle}</p>
          </div>

          {/* Stats Badges */}
          <div className="grid grid-cols-3 gap-3 py-2">
            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800">
              <span className="text-[11px] text-slate-400 font-medium">Accuracy</span>
              <div className="text-2xl font-extrabold text-cyan-400 font-mono mt-0.5">
                {accuracy}%
              </div>
              <span className="text-[10px] text-slate-500 font-mono">{correct}/{total} Correct</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800">
              <span className="text-[11px] text-slate-400 font-medium">Avg Speed</span>
              <div className="text-2xl font-extrabold text-amber-400 font-mono mt-0.5">
                {avgTime}s
              </div>
              <span className="text-[10px] text-slate-500 font-mono">per question</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800">
              <span className="text-[11px] text-slate-400 font-medium">Total Drilled</span>
              <div className="text-2xl font-extrabold text-emerald-400 font-mono mt-0.5">
                {total}
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Questions</span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            {missedDrillIds.length > 0 && (
              <button
                onClick={() => {
                  soundFx.playKeyClick();
                  startDrillSession(missedDrillIds, 'Targeted Remediation (Missed Questions)');
                }}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs sm:text-sm shadow-glow-rose transition-all flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Drill {missedDrillIds.length} Missed Questions</span>
              </button>
            )}

            <button
              onClick={() => {
                soundFx.playKeyClick();
                setActiveTab('campaign');
              }}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 transition-all flex items-center justify-center gap-2"
            >
              <Award className="w-4 h-4 text-slate-950" />
              <span>Back to Campaign Map ⭐</span>
            </button>

            <button
              onClick={() => {
                soundFx.playKeyClick();
                setActiveTab('explore');
              }}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              <span>Explore Concepts</span>
            </button>
          </div>
        </div>
      </div>

    );
  }

  // Speed evaluation tag
  const speedLabel =
    timerSeconds < 10
      ? { text: 'Instant Recall', style: 'text-emerald-400 border-emerald-800/60 bg-emerald-950/40' }
      : timerSeconds <= 25
      ? { text: 'Calculated Recall', style: 'text-cyan-400 border-cyan-800/60 bg-cyan-950/40' }
      : { text: 'Hesitant Recall', style: 'text-amber-400 border-amber-800/60 bg-amber-950/40' };

  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-fade-in-up pb-16">
      {/* Top Session Progress Bar & Controls */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-4 backdrop-blur-md">
        {/* Progress & Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundFx.playKeyClick();
              setActiveTab('explore');
            }}
            className="p-1.5 rounded-lg bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800 transition-colors"
            title="Exit to Concept Explorer (Esc)"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-cyan-400">
                Q {currentIndex + 1} of {currentQueue.length}
              </span>
              <span className="text-xs text-slate-500 font-mono">|</span>
              <span className="text-xs font-medium text-slate-300 truncate max-w-[200px] sm:max-w-[340px]">
                {currentDrill.subtopicTitle}
              </span>
            </div>
            {/* Mini queue dots */}
            <div className="flex items-center gap-1 mt-1.5">
              {currentQueue.map((id, idx) => {
                const res = sessionResults.find((r) => r.drillId === id);
                let dotColor = 'bg-slate-800';
                if (idx === currentIndex) dotColor = 'bg-cyan-400 ring-2 ring-cyan-500/40';
                else if (res && res.isCorrect) dotColor = 'bg-emerald-500';
                else if (res && !res.isCorrect) dotColor = 'bg-rose-500';

                return (
                  <button
                    key={id}
                    onClick={() => jumpToDrill(idx)}
                    className={`w-2 h-2 rounded-full transition-all ${dotColor}`}
                    title={`Jump to Question ${idx + 1}`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Timer, Speed Badge & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Timer & Speed */}
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-mono font-bold ${speedLabel.style}`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{timerSeconds}s</span>
            <span className="hidden md:inline text-[10px] opacity-80">({speedLabel.text})</span>
          </div>

          {/* Hint Trigger ('H') */}
          <button
            onClick={() => {
              soundFx.playKeyClick();
              setShowHint(!showHint);
            }}
            className={`p-2 rounded-lg border transition-colors ${
              showHint
                ? 'bg-amber-950/60 border-amber-800 text-amber-300'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle High-Yield Fact Hint (Press H)"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Bookmark ('F') */}
          <button
            onClick={() => {
              soundFx.playKeyClick();
              toggleBookmark(currentDrill.id);
            }}
            className={`p-2 rounded-lg border transition-colors ${
              isBookmarked
                ? 'bg-amber-950/60 border-amber-800 text-amber-400'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
            title="Bookmark / Flag Question (Press F)"
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* High-Yield Hint Sheet */}
      {showHint && parentChunk && (
        <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-900/50 space-y-2 animate-fade-in-up">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>High-Yield Fact Anchor ({parentChunk.constitutionalAnchor.articles})</span>
          </div>
          <ul className="text-xs text-amber-200/90 list-disc list-inside space-y-1 font-sans">
            {parentChunk.concept.highYieldFacts.slice(0, 3).map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Drill Archetype Card */}
      <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-2xl backdrop-blur-md">
        {currentDrill.drillType === 'direct_pyq' && (
          <DirectPyqCard
            drill={currentDrill}
            selectedOption={selectedOption}
            isAnswered={isAnswered}
            onSelectOption={handleSelectOption}
          />
        )}
        {currentDrill.drillType === 'error_trap' && (
          <ErrorTrapCard
            drill={currentDrill}
            selectedOption={selectedOption}
            isAnswered={isAnswered}
            onSelectOption={handleSelectOption}
          />
        )}
        {currentDrill.drillType === 'assertion_reason' && (
          <AssertionReasonCard
            drill={currentDrill}
            selectedOption={selectedOption}
            isAnswered={isAnswered}
            onSelectOption={handleSelectOption}
          />
        )}
        {currentDrill.drillType === 'cloze_fill' && (
          <ClozeFillCard
            drill={currentDrill}
            selectedOption={selectedOption}
            isAnswered={isAnswered}
            onSelectOption={handleSelectOption}
          />
        )}
      </div>

      {/* Answer Evaluation, Distractor Teardown & SM-2 Ratings */}
      {isAnswered && (
        <div className="space-y-4 animate-fade-in-up">
          {/* Correct / Incorrect Banner */}
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
              selectedOption === currentDrill.correctOptionIndex
                ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
                : 'bg-rose-950/40 border-rose-800/60 text-rose-300'
            }`}
          >
            <div className="flex items-center gap-3">
              {selectedOption === currentDrill.correctOptionIndex ? (
                <div className="p-2 rounded-xl bg-emerald-900/60 text-emerald-300 border border-emerald-700">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              ) : (
                <div className="p-2 rounded-xl bg-rose-900/60 text-rose-300 border border-rose-700">
                  <XCircle className="w-5 h-5" />
                </div>
              )}
              <div>
                <h4 className="text-sm font-bold">
                  {selectedOption === currentDrill.correctOptionIndex
                    ? 'Spot On Recall! Correct Answer'
                    : 'Constitutional Trap Encountered!'}
                </h4>
                <p className="text-xs opacity-80">
                  {selectedOption === currentDrill.correctOptionIndex
                    ? 'Concept accurately retained. Rate difficulty below to schedule next SM-2 interval.'
                    : 'Review the distractor teardown matrix below to reinforce the legal nuance.'}
                </p>
              </div>
            </div>

            {/* Next Question CTA */}
            <button
              onClick={handleSubmitOrNext}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-white text-slate-950 font-bold text-xs sm:text-sm shadow-md transition-all flex-shrink-0"
            >
              <span>{currentIndex < currentQueue.length - 1 ? 'Next Question' : 'Complete Drill'}</span>
              <ArrowRight className="w-4 h-4" />
              <kbd className="kbd-badge bg-slate-200 text-slate-800 border-slate-400 text-[10px] hidden sm:inline-block">
                Space
              </kbd>
            </button>
          </div>

          {/* SM-2 Spaced Repetition Rating Bar */}
          <SrsRatingBar onRate={handleRateSRS} selectedGrade={selectedGrade} />

          {/* Distractor Teardown Matrix */}
          <DistractorTeardown drill={currentDrill} selectedOption={selectedOption ?? 0} />
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="flex items-center justify-between text-xs text-slate-400 pt-2">
        <button
          disabled={currentIndex === 0}
          onClick={() => {
            soundFx.playKeyClick();
            prevDrill();
          }}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Previous (← / K)</span>
        </button>

        <span>
          Press <kbd className="kbd-badge">1</kbd>–<kbd className="kbd-badge">4</kbd> to select option • <kbd className="kbd-badge">Space</kbd> to proceed
        </span>

        <button
          onClick={handleSubmitOrNext}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:text-slate-200 transition-colors font-semibold text-cyan-400"
        >
          <span>{currentIndex < currentQueue.length - 1 ? 'Next (→ / J)' : 'Finish'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
