import React from 'react';
import { X, Star, BookOpen, Zap, Trophy, Target, ArrowRight } from 'lucide-react';
import { MicroChunk, CampaignNodeProgress } from '../../types/polity';


interface StageDetailModalProps {
  chunk: MicroChunk;
  stageNumber: number;
  progress?: CampaignNodeProgress;
  onClose: () => void;
  onOpenConceptNotes: () => void;
  onStartQuest: () => void;
}

export const StageDetailModal: React.FC<StageDetailModalProps> = ({
  chunk,
  stageNumber,
  progress,
  onClose,
  onOpenConceptNotes,
  onStartQuest,
}) => {
  const stars = progress?.stars || 0;
  const bestScore = progress?.bestScore || 0;
  const totalQuestions = chunk.drills.length;
  const attempts = progress?.attemptsCount || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-slate-700/80 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden text-slate-100 animate-in zoom-in-95 duration-200">
        {/* Glow Header Accent */}
        <div className="h-2 bg-gradient-to-r from-cyan-500 via-amber-400 to-purple-600" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-7 space-y-6">
          {/* Stage Number & Badge */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 text-xs font-bold uppercase tracking-wider">
              <Target className="w-3.5 h-3.5 text-cyan-400" />
              <span>Stage {stageNumber}</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight px-4 leading-snug">
              {chunk.subtopicTitle}
            </h3>

            <div className="flex items-center justify-center gap-2 pt-1 font-mono text-xs">
              <span className="text-slate-400">{chunk.constitutionalAnchor.part}</span>
              <span className="text-slate-600">•</span>
              <span className="text-amber-400 font-bold">{chunk.constitutionalAnchor.articles}</span>
            </div>
          </div>

          {/* Stars & High Score Showcase Card */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 flex items-center justify-around">
            <div className="text-center space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Mastery Stars
              </span>
              <div className="flex items-center justify-center gap-1">
                {[1, 2, 3].map((starNum) => (
                  <Star
                    key={starNum}
                    className={`w-5 h-5 ${
                      stars >= starNum
                        ? 'text-amber-400 fill-amber-400 filter drop-shadow-[0_0_6px_rgba(245,158,11,0.8)]'
                        : 'text-slate-700 fill-slate-800'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="w-[1px] h-10 bg-slate-800" />

            <div className="text-center space-y-0.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Best Score
              </span>
              <div className="flex items-center justify-center gap-1.5 font-black text-lg text-emerald-400">
                <Trophy className="w-4 h-4" />
                <span>
                  {bestScore}/{totalQuestions}
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                {attempts > 0 ? `${attempts} attempts` : 'Not yet played'}
              </span>
            </div>
          </div>

          {/* Concept Summary Snippet */}
          <div className="bg-slate-850/50 border border-slate-800/80 rounded-xl p-3.5 text-xs text-slate-300 leading-relaxed">
            <span className="font-bold text-slate-200 block mb-1">Stage Scope:</span>
            {chunk.concept.plainEnglishExplanation.slice(0, 160)}...
          </div>

          {/* Dual Action Buttons */}
          <div className="space-y-3 pt-1">
            {/* Action 2: Start Drill Quest (Primary) */}
            <button
              onClick={onStartQuest}
              className="w-full group flex items-center justify-center gap-3 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black text-sm sm:text-base tracking-wide shadow-[0_6px_0_#92400e,0_12px_24px_rgba(245,158,11,0.4)] hover:shadow-[0_4px_0_#92400e,0_8px_16px_rgba(245,158,11,0.5)] active:translate-y-1 active:shadow-none transition-all cursor-pointer"
            >
              <Zap className="w-5 h-5 fill-slate-950 group-hover:scale-110 transition-transform" />
              <span>START DRILL QUEST ({totalQuestions} Drills)</span>
              <ArrowRight className="w-5 h-5 ml-1 group-hover:translate-x-1 transition-transform" />
            </button>

            {/* Action 1: Review Concept Notes (Secondary) */}
            <button
              onClick={onOpenConceptNotes}
              className="w-full flex items-center justify-center gap-2.5 py-3 px-6 rounded-2xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-cyan-300 hover:text-cyan-200 font-bold text-xs sm:text-sm tracking-wide shadow transition-all hover:border-cyan-500/40 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span>Review Concept Notes & Facts</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
