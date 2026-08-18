import React, { useEffect, useRef, useState } from 'react';
import { Drill } from '../../types/polity';
import { Award, Check, X } from 'lucide-react';
import { soundFx } from '../../lib/sound';

interface DirectPyqCardProps {
  drill: Drill;
  selectedOption: number | null;
  isAnswered: boolean;
  onSelectOption: (index: number) => void;
}

export const DirectPyqCard: React.FC<DirectPyqCardProps> = ({
  drill,
  selectedOption,
  isAnswered,
  onSelectOption,
}) => {
  const letters = ['A', 'B', 'C', 'D'];
  const [animClass, setAnimClass] = useState<Record<number, string>>({});
  const prevAnswered = useRef(false);

  // Fire feedback animation the moment answer is locked in
  useEffect(() => {
    if (isAnswered && !prevAnswered.current && selectedOption !== null) {
      const isCorrect = selectedOption === drill.correctOptionIndex;
      const classes: Record<number, string> = {};

      if (isCorrect) {
        classes[selectedOption] = 'animate-correct-glow';
        soundFx.playCorrect();
      } else {
        classes[selectedOption] = 'animate-shake';
        soundFx.playIncorrect();
      }
      setAnimClass(classes);

      // Strip animation class after it completes so re-triggers work
      const timeout = setTimeout(() => setAnimClass({}), 700);
      prevAnswered.current = true;
      return () => clearTimeout(timeout);
    }
    if (!isAnswered) {
      prevAnswered.current = false;
      setAnimClass({});
    }
  }, [isAnswered, selectedOption]);

  return (
    <div className="space-y-5">
      {/* Exam Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-sky-950/80 text-sky-400 border border-sky-800/60 uppercase tracking-wider flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5" />
            Direct PYQ Drill
          </span>
          <span className="text-xs text-slate-400 font-mono bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
            {drill.sourceExam}
          </span>
        </div>
      </div>

      {/* Question Text */}
      <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 shadow-inner">
        <h3 className="text-base sm:text-lg font-bold text-slate-100 leading-relaxed">
          {drill.questionText}
        </h3>
      </div>

      {/* 4 Options */}
      <div className="space-y-3">
        {drill.options.map((option, index) => {
          const isSelected = selectedOption === index;
          const isCorrect = drill.correctOptionIndex === index;
          const extraAnim = animClass[index] || '';

          let btnStyles = 'bg-slate-900/70 border-slate-800 text-slate-200 hover:border-slate-600 hover:bg-slate-900';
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
            btnStyles = 'bg-cyan-950/40 border-cyan-500 text-cyan-100 shadow-glow-cyan';
            badgeStyles = 'bg-cyan-500 text-slate-950 font-bold border-cyan-400';
          }

          return (
            <button
              key={index}
              disabled={isAnswered}
              onClick={() => {
                soundFx.playKeyClick();
                onSelectOption(index);
              }}
              className={`w-full p-4 rounded-xl border flex items-center justify-between text-left transition-all group relative select-none ${btnStyles} ${extraAnim}`}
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
                  <kbd className="kbd-badge group-hover:border-cyan-500 group-hover:text-cyan-400 transition-colors">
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
