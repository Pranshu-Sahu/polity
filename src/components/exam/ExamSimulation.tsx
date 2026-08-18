import React, { useState, useEffect, useRef } from 'react';
import {
  Timer,
  ArrowRight,
  ArrowLeft,
  Flag,
  RotateCcw,
  Zap,
  Award
} from 'lucide-react';
import { getAllDrills } from '../../data/polityData';
import { DrillWithContext } from '../../data/polityData';
import { usePolityStore } from '../../store/usePolityStore';
import { soundFx } from '../../lib/sound';
import confetti from 'canvas-confetti';

interface ExamAnswer {
  drillId: string;
  selectedOption: number | null;
  isMarkedForReview: boolean;
  timeSpentSeconds: number;
}

export const ExamSimulation: React.FC = () => {
  const { recordAnswer, setActiveTab } = usePolityStore();

  const [questionCount, setQuestionCount] = useState<number>(20);
  const [isExamStarted, setIsExamStarted] = useState(false);
  const [isExamFinished, setIsExamFinished] = useState(false);
  const [examDrills, setExamDrills] = useState<DrillWithContext[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, ExamAnswer>>({});
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startExam = (count: number) => {
    soundFx.playKeyClick();
    const all = getAllDrills();
    const shuffled = [...all].sort(() => Math.random() - 0.5).slice(0, count);
    const initialAnswers: Record<string, ExamAnswer> = {};

    shuffled.forEach((d) => {
      initialAnswers[d.id] = {
        drillId: d.id,
        selectedOption: null,
        isMarkedForReview: false,
        timeSpentSeconds: 0,
      };
    });

    const duration = count * 60; // 1 min per question
    setQuestionCount(count);
    setExamDrills(shuffled);
    setAnswers(initialAnswers);
    setCurrentIndex(0);
    setTimeRemainingSeconds(duration);
    setIsExamStarted(true);
    setIsExamFinished(false);
  };

  // Exam Countdown Timer
  useEffect(() => {
    if (!isExamStarted || isExamFinished) return;

    timerRef.current = setInterval(() => {
      setTimeRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          finishExam();
          return 0;
        }
        return prev - 1;
      });

      // Increment time spent on current question
      if (examDrills[currentIndex]) {
        const cId = examDrills[currentIndex].id;
        setAnswers((prev) => ({
          ...prev,
          [cId]: {
            ...prev[cId],
            timeSpentSeconds: (prev[cId]?.timeSpentSeconds || 0) + 1,
          },
        }));
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isExamStarted, isExamFinished, currentIndex, examDrills]);

  const handleSelectOption = (optIndex: number) => {
    if (!examDrills[currentIndex]) return;
    const cId = examDrills[currentIndex].id;
    soundFx.playKeyClick();
    setAnswers((prev) => ({
      ...prev,
      [cId]: {
        ...prev[cId],
        selectedOption: prev[cId]?.selectedOption === optIndex ? null : optIndex,
      },
    }));
  };

  const handleToggleReview = () => {
    if (!examDrills[currentIndex]) return;
    const cId = examDrills[currentIndex].id;
    soundFx.playKeyClick();
    setAnswers((prev) => ({
      ...prev,
      [cId]: {
        ...prev[cId],
        isMarkedForReview: !prev[cId]?.isMarkedForReview,
      },
    }));
  };

  const finishExam = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    soundFx.playFanfare();
    setIsExamFinished(true);

    // Record into global store for SRS
    examDrills.forEach((drill) => {
      const ans = answers[drill.id];
      if (ans && ans.selectedOption !== null) {
        const isCorrect = ans.selectedOption === drill.correctOptionIndex;
        recordAnswer(
          drill.id,
          drill.chunkId,
          ans.selectedOption,
          isCorrect,
          Math.max(1, ans.timeSpentSeconds)
        );
      }
    });

    try {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }
  };

  // Setup view if exam not started
  if (!isExamStarted) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in-up pb-16">
        <div className="p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-sky-950/40 to-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-800">
                Exam Mode • Strict Negative Marking (+2.0 / -0.50)
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              Constitutional Polity Exam Blitz
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Test your recall speed and accuracy under real examination pressure with timed question
              palettes, review flags, and detailed negative marking scorecards.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800/80 space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Select Exam Length:
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { count: 10, title: 'Quick Sprint', duration: '10 Mins', desc: '10 High-Yield Questions' },
                { count: 20, title: 'Standard Mock', duration: '20 Mins', desc: '20 Comprehensive Questions' },
                { count: 52, title: 'Full State Polity Marathon', duration: '52 Mins', desc: 'All 52 Micro-Drills' },
              ].map((item) => (
                <div
                  key={item.count}
                  onClick={() => startExam(item.count)}
                  className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-cyan-500/60 hover:bg-slate-900 transition-all cursor-pointer group shadow-lg flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-1.5">
                    <span className="text-xs font-mono font-bold text-cyan-400">{item.duration}</span>
                    <h3 className="font-bold text-base text-slate-100 group-hover:text-cyan-300 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400">{item.desc}</p>
                  </div>

                  <button className="w-full py-2.5 rounded-xl bg-cyan-950 group-hover:bg-cyan-900 border border-cyan-800 text-cyan-300 text-xs font-bold transition-colors flex items-center justify-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Begin Test</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Scorecard View when Exam Finished
  if (isExamFinished) {
    const totalQuestions = examDrills.length;
    let correctCount = 0;
    let incorrectCount = 0;
    let unattemptedCount = 0;

    examDrills.forEach((d) => {
      const ans = answers[d.id];
      if (!ans || ans.selectedOption === null) {
        unattemptedCount++;
      } else if (ans.selectedOption === d.correctOptionIndex) {
        correctCount++;
      } else {
        incorrectCount++;
      }
    });

    const netScore = +(correctCount * 2 - incorrectCount * 0.5).toFixed(2);
    const maxScore = totalQuestions * 2;
    const accuracy = correctCount + incorrectCount > 0
      ? ((correctCount / (correctCount + incorrectCount)) * 100).toFixed(1)
      : '0.0';

    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in-up pb-16">
        {/* Scorecard Hero */}
        <div className="p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl text-center space-y-6 relative overflow-hidden backdrop-blur-md">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-500 text-slate-950 flex items-center justify-center mx-auto shadow-glow-cyan font-bold">
            <Award className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
              Exam Blitz Complete
            </span>
            <h2 className="text-3xl font-extrabold text-slate-100">
              Score: <strong className="text-cyan-400 font-mono">{netScore}</strong> / {maxScore}
            </h2>
            <p className="text-xs text-slate-400">
              Marking Scheme: +2.0 for Correct • -0.50 Negative Marking
            </p>
          </div>

          {/* Metric Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-2">
            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-emerald-900/50">
              <span className="text-[11px] text-emerald-400 font-medium">Correct (+2.0)</span>
              <div className="text-2xl font-extrabold text-emerald-400 font-mono mt-0.5">
                {correctCount}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-rose-900/50">
              <span className="text-[11px] text-rose-400 font-medium">Incorrect (-0.5)</span>
              <div className="text-2xl font-extrabold text-rose-400 font-mono mt-0.5">
                {incorrectCount}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800">
              <span className="text-[11px] text-slate-400 font-medium">Unattempted</span>
              <div className="text-2xl font-extrabold text-slate-300 font-mono mt-0.5">
                {unattemptedCount}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-cyan-900/50">
              <span className="text-[11px] text-cyan-400 font-medium">Accuracy</span>
              <div className="text-2xl font-extrabold text-cyan-300 font-mono mt-0.5">
                {accuracy}%
              </div>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => startExam(questionCount)}
              className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs sm:text-sm shadow-glow-cyan transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retake Blitz Exam</span>
            </button>
            <button
              onClick={() => setActiveTab('explore')}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs sm:text-sm transition-colors"
            >
              Back to Concept Explorer
            </button>
          </div>
        </div>

        {/* Question-by-Question Detailed Teardown */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-slate-200">Question Performance Teardown</h3>

          {examDrills.map((drill, idx) => {
            const ans = answers[drill.id];
            const isCorrect = ans && ans.selectedOption === drill.correctOptionIndex;
            const wasUnattempted = !ans || ans.selectedOption === null;
            const letters = ['A', 'B', 'C', 'D'];

            return (
              <div
                key={drill.id}
                className={`p-5 rounded-2xl border space-y-3 bg-slate-900/70 ${
                  wasUnattempted
                    ? 'border-slate-800'
                    : isCorrect
                    ? 'border-emerald-900/60 bg-emerald-950/10'
                    : 'border-rose-900/60 bg-rose-950/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      Q{idx + 1}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      {drill.subtopicTitle}
                    </span>
                  </div>

                  <span
                    className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                      wasUnattempted
                        ? 'bg-slate-800 text-slate-400'
                        : isCorrect
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : 'bg-rose-950 text-rose-400 border border-rose-800'
                    }`}
                  >
                    {wasUnattempted ? 'Unattempted (0.0)' : isCorrect ? '+2.0 Marks' : '-0.50 Marks'}
                  </span>
                </div>

                <p className="text-sm font-semibold text-slate-200">{drill.questionText}</p>

                {/* Options mini list */}
                <div className="space-y-1.5 pt-1">
                  {drill.options.map((opt, oIdx) => {
                    const isOptionCorrect = oIdx === drill.correctOptionIndex;
                    const isOptionChosen = ans?.selectedOption === oIdx;

                    let optStyle = 'bg-slate-950/50 border-slate-800 text-slate-400';
                    if (isOptionCorrect) {
                      optStyle = 'bg-emerald-950/40 border-emerald-700 text-emerald-200 font-semibold';
                    } else if (isOptionChosen) {
                      optStyle = 'bg-rose-950/40 border-rose-700 text-rose-200';
                    }

                    return (
                      <div
                        key={oIdx}
                        className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${optStyle}`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold w-5">{letters[oIdx]}.</span>
                          <span>{opt}</span>
                        </div>
                        {isOptionCorrect && <span className="text-[10px] font-bold text-emerald-400">CORRECT ANSWER</span>}
                        {isOptionChosen && !isOptionCorrect && (
                          <span className="text-[10px] font-bold text-rose-400">YOUR CHOICE</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Explanation snippet */}
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                  <strong className="text-cyan-400">Explanation: </strong>
                  {drill.explanation}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Active Live Exam Simulation View
  const currentDrill = examDrills[currentIndex];
  const currentAnswer = answers[currentDrill?.id];
  const minutes = Math.floor(timeRemainingSeconds / 60);
  const seconds = timeRemainingSeconds % 60;
  const letters = ['A', 'B', 'C', 'D'];

  return (
    <div className="max-w-5xl mx-auto space-y-5 animate-fade-in-up pb-16">
      {/* Top Header with Timer and Question Counter */}
      <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-4 backdrop-blur-md sticky top-[115px] z-20">
        <div>
          <span className="text-xs font-mono font-bold text-cyan-400">
            Exam Simulation: Question {currentIndex + 1} of {examDrills.length}
          </span>
          <p className="text-xs text-slate-400 truncate max-w-[200px] sm:max-w-md">
            {currentDrill.subtopicTitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Countdown Clock */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-mono font-bold text-xs sm:text-sm ${
              timeRemainingSeconds < 120
                ? 'bg-rose-950/60 border-rose-800 text-rose-400 animate-pulse'
                : 'bg-slate-950 border-slate-800 text-slate-200'
            }`}
          >
            <Timer className="w-4 h-4" />
            <span>
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
          </div>

          <button
            onClick={finishExam}
            className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-glow-rose transition-colors"
          >
            Submit Test
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Main Question Body */}
        <div className="lg:col-span-3 space-y-5">
          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-sky-950/80 text-sky-400 border border-sky-800/60 uppercase">
                {currentDrill.drillType.replace(/_/g, ' ')}
              </span>
              <span className="text-xs font-mono text-slate-400">
                {currentDrill.sourceExam}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 text-base sm:text-lg font-bold text-slate-100 leading-relaxed">
              {currentDrill.questionText}
            </div>

            {/* Options */}
            <div className="space-y-3">
              {currentDrill.options.map((opt, optIdx) => {
                const isSelected = currentAnswer?.selectedOption === optIdx;

                return (
                  <button
                    key={optIdx}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`w-full p-4 rounded-xl border flex items-center justify-between text-left transition-all ${
                      isSelected
                        ? 'bg-cyan-950/50 border-cyan-500 text-cyan-200 shadow-glow-cyan'
                        : 'bg-slate-950/50 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-bold border ${
                          isSelected
                            ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {letters[optIdx]}
                      </span>
                      <span className="text-xs sm:text-sm font-medium">{opt}</span>
                    </div>

                    <kbd className="kbd-badge text-[10px]">{optIdx + 1}</kbd>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex items-center justify-between gap-3 text-xs">
            <button
              onClick={handleToggleReview}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border font-semibold transition-colors ${
                currentAnswer?.isMarkedForReview
                  ? 'bg-amber-950/60 border-amber-800 text-amber-400'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              <span>{currentAnswer?.isMarkedForReview ? 'Marked for Review' : 'Mark for Review'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                disabled={currentIndex === 0}
                onClick={() => {
                  soundFx.playKeyClick();
                  setCurrentIndex((prev) => prev - 1);
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:text-white disabled:opacity-40 transition-colors font-medium flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              <button
                disabled={currentIndex === examDrills.length - 1}
                onClick={() => {
                  soundFx.playKeyClick();
                  setCurrentIndex((prev) => prev + 1);
                }}
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-all shadow-glow-cyan flex items-center gap-1"
              >
                <span>Save & Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Question Palette Sidebar */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 backdrop-blur-md">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Question Palette
          </h4>

          <div className="grid grid-cols-5 gap-2">
            {examDrills.map((d, idx) => {
              const ans = answers[d.id];
              const isAnswered = ans && ans.selectedOption !== null;
              const isMarked = ans?.isMarkedForReview;
              const isCurrent = currentIndex === idx;

              let btnBg = 'bg-slate-950 border-slate-800 text-slate-400';
              if (isMarked) {
                btnBg = 'bg-amber-950 border-amber-700 text-amber-300';
              } else if (isAnswered) {
                btnBg = 'bg-emerald-950 border-emerald-700 text-emerald-300';
              }

              if (isCurrent) {
                btnBg += ' ring-2 ring-cyan-400';
              }

              return (
                <button
                  key={d.id}
                  onClick={() => {
                    soundFx.playKeyClick();
                    setCurrentIndex(idx);
                  }}
                  className={`h-9 rounded-lg border font-mono text-xs font-bold flex items-center justify-center transition-all ${btnBg}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-800 space-y-1.5 text-[11px] text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-emerald-950 border border-emerald-700" />
              <span>Answered</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-amber-950 border border-amber-700" />
              <span>Marked for Review</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-slate-950 border border-slate-800" />
              <span>Unvisited / Skipped</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
