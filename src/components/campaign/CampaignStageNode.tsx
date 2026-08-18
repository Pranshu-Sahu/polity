import React from 'react';
import { Star, Check, Sparkles } from 'lucide-react';
import { MicroChunk, CampaignNodeProgress } from '../../types/polity';


interface CampaignStageNodeProps {
  chunk: MicroChunk;
  stageNumber: number;
  progress?: CampaignNodeProgress;
  isCurrent: boolean;
  xPercent: number;
  yPx: number;
  onClick: (chunk: MicroChunk) => void;
}

export const CampaignStageNode: React.FC<CampaignStageNodeProps> = ({
  chunk,
  stageNumber,
  progress,
  isCurrent,
  xPercent,
  yPx,
  onClick,
}) => {
  const stars = progress?.stars || 0;
  const isCompleted = progress?.completed || stars > 0;
  const isThreeStar = stars === 3;

  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center group cursor-pointer select-none"
      style={{ left: `${xPercent}%`, top: `${yPx}px` }}
      onClick={() => onClick(chunk)}
    >
      {/* Current Active Stage Floating Pin Indicator */}
      {isCurrent && (
        <div className="absolute -top-11 flex flex-col items-center pointer-events-none animate-bounce z-30">
          <div className="bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full shadow-lg border border-yellow-200 tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-slate-950 animate-spin" />
            <span>PLAY NEXT</span>
          </div>
          <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[6px] border-t-amber-400 -mt-0.5" />
        </div>
      )}

      {/* Main 3D Circular Candy Stage Button */}
      <div className="relative">
        {/* Outer Glow Halo for Active or 3-Star Nodes */}
        {isCurrent && (
          <div className="absolute -inset-2.5 rounded-full bg-cyan-400/30 blur-md animate-pulse" />
        )}
        {isThreeStar && !isCurrent && (
          <div className="absolute -inset-2 rounded-full bg-amber-400/20 blur-md" />
        )}

        <button
          type="button"
          className={`relative w-18 h-18 sm:w-20 sm:h-20 rounded-full flex flex-col items-center justify-center transition-all duration-300 transform group-hover:scale-110 active:scale-95 ${
            isThreeStar
              ? 'bg-gradient-to-b from-amber-400 via-amber-500 to-yellow-600 border-[3.5px] border-yellow-200 shadow-[0_8px_0_#92400e,0_12px_20px_rgba(245,158,11,0.4)] text-slate-950'
              : isCompleted
              ? 'bg-gradient-to-b from-emerald-500 via-emerald-600 to-teal-700 border-[3.5px] border-emerald-300 shadow-[0_8px_0_#065f46,0_12px_20px_rgba(16,185,129,0.3)] text-white'
              : isCurrent
              ? 'bg-gradient-to-b from-cyan-400 via-cyan-500 to-blue-600 border-[3.5px] border-cyan-100 shadow-[0_8px_0_#0369a1,0_12px_20px_rgba(6,182,212,0.4)] text-white'
              : 'bg-gradient-to-b from-slate-800 via-slate-850 to-slate-900 border-[3.5px] border-slate-600/70 shadow-[0_8px_0_#0f172a,0_8px_16px_rgba(0,0,0,0.5)] text-slate-300 group-hover:border-cyan-400/60'
          }`}
        >
          {/* Top Gloss Reflection Highlight */}
          <div className="absolute top-1 left-2 right-2 h-4 sm:h-5 rounded-full bg-white/30 blur-[1px] pointer-events-none" />

          {/* Level Number */}
          <span className="font-extrabold text-xl sm:text-2xl tracking-tighter drop-shadow-sm">
            {stageNumber}
          </span>

          {/* Completed Checkmark Mini Badge */}
          {isCompleted && (
            <div
              className={`absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center shadow-md border ${
                isThreeStar
                  ? 'bg-yellow-300 text-amber-950 border-white'
                  : 'bg-emerald-400 text-slate-950 border-white'
              }`}
            >
              <Check className="w-3.5 h-3.5 stroke-[3]" />
            </div>
          )}
        </button>
      </div>

      {/* Star Mastery Cluster */}
      <div className="mt-3 flex items-center gap-0.5 bg-slate-950/80 px-2 py-0.5 rounded-full border border-slate-800 shadow-md backdrop-blur-sm">
        {[1, 2, 3].map((starNum) => {
          const filled = stars >= starNum;
          return (
            <Star
              key={starNum}
              className={`w-3.5 h-3.5 transition-colors duration-200 ${
                filled
                  ? 'text-amber-400 fill-amber-400 filter drop-shadow-[0_0_4px_rgba(245,158,11,0.8)]'
                  : 'text-slate-700 fill-slate-800/60'
              }`}
            />
          );
        })}
      </div>

      {/* Subtopic Title Label Pill */}
      <div className="mt-1 text-center max-w-[130px] sm:max-w-[160px] pointer-events-none transition-transform duration-200 group-hover:scale-105">
        <span className="inline-block text-[11px] font-semibold text-slate-300 bg-slate-900/90 px-2.5 py-1 rounded-md border border-slate-800/80 shadow truncate w-full">
          {chunk.subtopicTitle.replace(/^The\s+/, '')}
        </span>
        <span className="block text-[9.5px] font-mono text-cyan-400/80 mt-0.5 font-medium">
          {chunk.constitutionalAnchor.articles}
        </span>
      </div>
    </div>
  );
};
