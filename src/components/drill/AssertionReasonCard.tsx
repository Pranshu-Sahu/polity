import React, { useEffect, useRef, useState } from 'react';
import { Drill } from '../../types/polity';
import { Scale, Check, X, ArrowDown } from 'lucide-react';
import { soundFx } from '../../lib/sound';

interface AssertionReasonCardProps {
  drill: Drill;
  selectedOption: number | null;
  isAnswered: boolean;
  onSelectOption: (index: number) => void;
}

export const AssertionReasonCard: React.FC<AssertionReasonCardProps> = ({
  drill,
  selectedOption,
  isAnswered,
  onSelectOption,
}) => {
  const letters = ['A', 'B', 'C', 'D'];
  const [animClass, setAnimClass] = useState<Record<number, string>>({});
  const prevAnswered = useRef(false);

  useEffect(() => {
    if (isAnswered && !prevAnswered.current && selectedOption !== null) {
      const isCorrect = selectedOption === drill.correctOptionIndex;
      const classes: Record<number, string> = {};
      if (isCorrect) { classes[selectedOption] = 'animate-correct-glow'; soundFx.playCorrect(); }
      else { classes[selectedOption] = 'animate-shake'; soundFx.playIncorrect(); }
      setAnimClass(classes);
      const t = setTimeout(() => setAnimClass({}), 700);
      prevAnswered.current = true;
      return () => clearTimeout(t);
    }
    if (!isAnswered) { prevAnswered.current = false; setAnimClass({}); }
  }, [isAnswered, selectedOption]);

  // Parse Assertion (A) and Reason (R) from question text if structured
  const lines = drill.questionText.split('\n');
  const assertionLine = lines.find((l) => l.startsWith('Assertion (A):')) || '';
  const reasonLine = lines.find((l) => l.startsWith('Reason (R):')) || '';
  const isStandardAR = assertionLine && reasonLine;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-indigo-950/80 text-indigo-400 border border-indigo-800/60 uppercase tracking-wider flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5" />
            Assertion-Reasoning Drill
          </span>
          <span className="text-xs text-slate-400 font-mono bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
            {drill.sourceExam}
          </span>
        </div>
      </div>

      {/* Assertion & Reason Stylized Blocks */}
      {isStandardAR ? (
        <div className="space-y-3">
          {/* Assertion (A) */}
          <div className="p-4 rounded-2xl bg-indigo-950/25 border border-indigo-800/50 shadow-inner">
            <div className="text-[11px] font-mono font-bold text-indigo-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <span className="px-1.5 py-0.2 rounded bg-indigo-900/60 text-indigo-300">A</span>
              <span>Assertion</span>
            </div>
            <p className="text-sm sm:text-base font-semibold text-slate-100 leading-relaxed">
              {assertionLine.replace('Assertion (A):', '').trim()}
            </p>
          </div>

          <div className="flex items-center justify-center">
            <div className="p-1 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
              <ArrowDown className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Reason (R) */}
          <div className="p-4 rounded-2xl bg-violet-950/25 border border-violet-800/50 shadow-inner">
            <div className="text-[11px] font-mono font-bold text-violet-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <span className="px-1.5 py-0.2 rounded bg-violet-900/60 text-violet-300">R</span>
              <span>Reason</span>
            </div>
            <p className="text-sm sm:text-base font-semibold text-slate-100 leading-relaxed">
              {reasonLine.replace('Reason (R):', '').trim()}
            </p>
          </div>
        </div>
      ) : (
        <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 shadow-inner">
          <h3 className="text-base sm:text-lg font-bold text-slate-100 leading-relaxed whitespace-pre-line">
            {drill.questionText}
          </h3>
        </div>
      )}

      {/* Options */}
      <div className="space-y-3">
        {drill.options.map((option, index) => {
          const isSelected = selectedOption === index;
          const isCorrect = drill.correctOptionIndex === index;

          let btnStyles = 'bg-slate-900/70 border-slate-800 text-slate-200 hover:border-indigo-600/60 hover:bg-slate-900';
          let badgeStyles = 'bg-slate-800 text-slate-400 border-slate-700';

          if (isAnswered) {
            if (isCorrect) {
              btnStyles = 'bg-emerald-950/40 border-emerald-500 text-emerald-100 shadow-glow-emerald';
              badgeStyles = 'bg-emerald-500 text-slate-950 font-bold border-emerald-400';
            } else if (isSelected) {
              btnStyles = 'bg-rose-950/40 border-rose-500 text-rose-100 shadow-glow-rose';
              badgeStyles = 'bg-rose-500 text-white font-bold border-rose-400';
            } else {
              btnStyles = 'bg-slate-950/40 border-slate-800/60 text-slate-500 opacity-60';
              badgeStyles = 'bg-slate-900 text-slate-600 border-slate-800';
            }
          } else if (isSelected) {
            btnStyles = 'bg-indigo-950/40 border-indigo-500 text-indigo-100 shadow-glow-indigo';
            badgeStyles = 'bg-indigo-500 text-slate-950 font-bold border-indigo-400';
          }

          const extraAnim = animClass[index] || '';
          return (
            <button
              key={index}
              disabled={isAnswered}
              onClick={() => {
                soundFx.playKeyClick();
                onSelectOption(index);
              }}
              className={`w-full p-4 rounded-xl border flex items-center justify-between text-left transition-all group select-none ${btnStyles} ${extraAnim}`}
            >
              <div className="flex items-center gap-3.5 flex-1 pr-2">
                <span
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-bold border transition-colors flex-shrink-0 ${badgeStyles}`}
                >
                  {letters[index]}
                </span>
                <span className="text-xs sm:text-sm font-medium leading-relaxed">
                  {option}
                </span>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {!isAnswered && (
                  <kbd className="kbd-badge group-hover:border-indigo-500 group-hover:text-indigo-400 transition-colors">
                    {index + 1}
                  </kbd>
                )}
                {isAnswered && isCorrect && (
                  <Check className="w-5 h-5 text-emerald-400 animate-pulse" />
                )}
                {isAnswered && isSelected && !isCorrect && (
                  <X className="w-5 h-5 text-rose-400" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
