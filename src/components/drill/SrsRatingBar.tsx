import React from 'react';
import { RotateCcw, Clock, Check, Sparkles } from 'lucide-react';
import { SRSGrade } from '../../types/polity';
import { soundFx } from '../../lib/sound';

interface SrsRatingBarProps {
  onRate: (grade: SRSGrade) => void;
  selectedGrade?: SRSGrade;
}

export const SrsRatingBar: React.FC<SrsRatingBarProps> = ({ onRate, selectedGrade }) => {
  const grades = [
    {
      grade: 1 as SRSGrade,
      label: 'Again',
      sublabel: '< 1 Day',
      key: '1',
      icon: RotateCcw,
      style: 'bg-rose-950/40 border-rose-800/60 text-rose-300 hover:bg-rose-900/50 hover:border-rose-600 shadow-glow-rose',
      activeStyle: 'ring-2 ring-rose-500 bg-rose-900/60'
    },
    {
      grade: 2 as SRSGrade,
      label: 'Hard',
      sublabel: '1–2 Days',
      key: '2',
      icon: Clock,
      style: 'bg-amber-950/40 border-amber-800/60 text-amber-300 hover:bg-amber-900/50 hover:border-amber-600 shadow-glow-gold',
      activeStyle: 'ring-2 ring-amber-500 bg-amber-900/60'
    },
    {
      grade: 3 as SRSGrade,
      label: 'Good',
      sublabel: '3–6 Days',
      key: '3',
      icon: Check,
      style: 'bg-sky-950/40 border-sky-800/60 text-sky-300 hover:bg-sky-900/50 hover:border-sky-600 shadow-glow-cyan',
      activeStyle: 'ring-2 ring-sky-500 bg-sky-900/60'
    },
    {
      grade: 4 as SRSGrade,
      label: 'Easy',
      sublabel: '7–14+ Days',
      key: '4',
      icon: Sparkles,
      style: 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300 hover:bg-emerald-900/50 hover:border-emerald-600 shadow-glow-emerald',
      activeStyle: 'ring-2 ring-emerald-500 bg-emerald-900/60'
    },
  ];

  return (
    <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2.5">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span className="font-semibold text-slate-300 uppercase tracking-wider">
          Rate SM-2 Recall Difficulty
        </span>
        <span>Use keys <kbd className="kbd-badge">1</kbd> <kbd className="kbd-badge">2</kbd> <kbd className="kbd-badge">3</kbd> <kbd className="kbd-badge">4</kbd></span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {grades.map((item) => {
          const Icon = item.icon;
          const isSelected = selectedGrade === item.grade;

          return (
            <button
              key={item.grade}
              onClick={() => {
                soundFx.playKeyClick();
                onRate(item.grade);
              }}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
                item.style
              } ${isSelected ? item.activeStyle : ''}`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm">
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                <kbd className="kbd-badge text-[10px] ml-1">{item.key}</kbd>
              </div>
              <span className="text-[10px] opacity-75 font-mono">{item.sublabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
