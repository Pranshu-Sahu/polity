import React from 'react';
import { Gift, Award, CheckCircle2, Sparkles } from 'lucide-react';
import { usePolityStore } from '../../store/usePolityStore';
import { triggerConfetti } from '../../lib/confetti';

interface MilestoneChestNodeProps {
  id: string;
  chapterTitle: string;
  requiredStars: number;
  rewardName: string;
  rewardDescription: string;
  isUnlocked: boolean;
  xPercent: number;
  yPx: number;
}

export const MilestoneChestNode: React.FC<MilestoneChestNodeProps> = ({
  id,
  chapterTitle,
  requiredStars,
  rewardName,
  rewardDescription,
  isUnlocked,
  xPercent,
  yPx,
}) => {
  const { claimedChests, claimChest, getCampaignTotalStars } = usePolityStore();
  const isClaimed = claimedChests.includes(id);
  const totalStars = getCampaignTotalStars();
  const canClaim = isUnlocked && totalStars >= requiredStars && !isClaimed;

  const handleClick = (e: React.MouseEvent) => {
    if (canClaim) {
      triggerConfetti(e.clientX, e.clientY, 70);
      claimChest(id);
    }
  };

  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center group"
      style={{ left: `${xPercent}%`, top: `${yPx}px` }}
    >
      <button
        onClick={handleClick}
        disabled={!canClaim && !isClaimed}
        className={`relative w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 transform active:scale-95 ${
          isClaimed
            ? 'bg-gradient-to-br from-emerald-600/30 to-teal-900/40 border-2 border-emerald-500/50 shadow-lg shadow-emerald-950/40'
            : canClaim
            ? 'bg-gradient-to-br from-amber-500 to-yellow-600 border-2 border-yellow-300 shadow-xl shadow-amber-500/40 animate-bounce cursor-pointer'
            : 'bg-slate-900/90 border-2 border-dashed border-slate-700/80 opacity-70 cursor-not-allowed'
        }`}
        title={`${chapterTitle}: ${rewardName} - ${rewardDescription}`}

      >
        {/* Glow halo if claimable */}
        {canClaim && (
          <span className="absolute -inset-1 rounded-2xl bg-amber-400/40 blur-sm animate-pulse" />
        )}

        {isClaimed ? (
          <div className="relative flex flex-col items-center">
            <Award className="w-8 h-8 text-emerald-400 drop-shadow" />
            <span className="absolute -top-2 -right-2 bg-emerald-500 text-slate-950 rounded-full p-0.5 shadow">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </span>
          </div>
        ) : canClaim ? (
          <div className="relative flex flex-col items-center">
            <Gift className="w-8 h-8 text-slate-950 animate-wiggle drop-shadow" />
            <Sparkles className="w-4 h-4 text-yellow-100 absolute -top-1 -right-1 animate-spin" />
          </div>
        ) : (
          <Gift className="w-7 h-7 text-slate-500" />
        )}
      </button>

      {/* Floating Badge Label */}
      <div className="mt-2 text-center pointer-events-none">
        <div
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide shadow-md ${
            isClaimed
              ? 'bg-emerald-950/80 border border-emerald-500/30 text-emerald-300'
              : canClaim
              ? 'bg-amber-500 text-slate-950 border border-yellow-200'
              : 'bg-slate-900/80 border border-slate-800 text-slate-400'
          }`}
        >
          {isClaimed ? 'CLAIMED' : canClaim ? 'CLAIM CHEST!' : `🔒 ${requiredStars} ⭐ REWARD`}
        </div>
        <div className="text-[10px] text-slate-400 font-medium max-w-[140px] truncate mt-0.5">
          {rewardName}
        </div>
      </div>
    </div>
  );
};
