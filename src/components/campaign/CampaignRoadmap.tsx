import React, { useState, useRef } from 'react';
import {
  Star,
  Trophy,
  MapPin,
  Flame,
  Volume2,
  VolumeX,
  Compass,
  ArrowDown,
  Crown,
} from 'lucide-react';

import { POLITY_DATA } from '../../data/polityData';
import { MicroChunk } from '../../types/polity';
import { usePolityStore } from '../../store/usePolityStore';
import { CampaignStageNode } from './CampaignStageNode';
import { MilestoneChestNode } from './MilestoneChestNode';
import { StageDetailModal } from './StageDetailModal';
import { CampaignConceptModal } from './CampaignConceptModal';

interface RoadmapLayoutItem {
  type: 'stage' | 'chest' | 'chapter_header';
  chunk?: MicroChunk;
  stageNumber?: number;
  chestId?: string;
  chapterTitle?: string;
  chapterSubtitle?: string;
  requiredStars?: number;
  rewardName?: string;
  rewardDescription?: string;
  xPercent: number;
  yPx: number;
}

export const CampaignRoadmap: React.FC = () => {
  const {
    campaignProgress,
    getCampaignTotalStars,
    getCampaignCompletedStagesCount,
    getNextActiveChunkId,
    startCampaignStageDrill,
    isSoundMuted,
    toggleSound,
    stats,
  } = usePolityStore();

  const [activeModalChunk, setActiveModalChunk] = useState<MicroChunk | null>(null);
  const [activeConceptChunk, setActiveConceptChunk] = useState<MicroChunk | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeNodeRef = useRef<HTMLDivElement>(null);

  const totalStars = getCampaignTotalStars();
  const completedStages = getCampaignCompletedStagesCount();
  const maxPossibleStars = POLITY_DATA.length * 3;
  const nextActiveChunkId = getNextActiveChunkId();

  // Generate roadmap geometry and items
  const layoutItems: RoadmapLayoutItem[] = [];
  let currentY = 80;
  let stageCount = 0;

  // Chapter 1: State Executive (Chunks 0 - 5)
  layoutItems.push({
    type: 'chapter_header',
    chapterTitle: 'CHAPTER 1: THE STATE EXECUTIVE',
    chapterSubtitle: 'Governor, Council of Ministers & Advocate General (Arts 153–167)',
    xPercent: 50,
    yPx: currentY,
  });
  currentY += 90;

  POLITY_DATA.slice(0, 6).forEach((chunk, i) => {
    stageCount++;
    const cyclePos = i % 4;
    let x = 50;
    if (cyclePos === 1) x = 76;
    else if (cyclePos === 2) x = 50;
    else if (cyclePos === 3) x = 24;

    layoutItems.push({
      type: 'stage',
      chunk,
      stageNumber: stageCount,
      xPercent: x,
      yPx: currentY,
    });
    currentY += 150;
  });

  // Milestone Chest 1 after Chapter 1
  layoutItems.push({
    type: 'chest',
    chestId: 'chest_executive_mastery',
    chapterTitle: 'Chapter 1 Milestone Reward',
    requiredStars: 10,
    rewardName: 'Executive Seal of Excellence',
    rewardDescription: 'Mastered Governor powers, appointment rules, and discretionary boundaries.',
    xPercent: 50,
    yPx: currentY,
  });
  currentY += 140;

  // Chapter 2: State Legislature (Chunks 6 - 10)
  layoutItems.push({
    type: 'chapter_header',
    chapterTitle: 'CHAPTER 2: THE STATE LEGISLATURE',
    chapterSubtitle: 'Assembly, Council, Lawmaking & Bills Assent (Arts 168–213)',
    xPercent: 50,
    yPx: currentY,
  });
  currentY += 90;

  POLITY_DATA.slice(6, 11).forEach((chunk, i) => {
    stageCount++;
    const cyclePos = i % 4;
    let x = 50;
    if (cyclePos === 1) x = 76;
    else if (cyclePos === 2) x = 50;
    else if (cyclePos === 3) x = 24;

    layoutItems.push({
      type: 'stage',
      chunk,
      stageNumber: stageCount,
      xPercent: x,
      yPx: currentY,
    });
    currentY += 150;
  });

  // Milestone Chest 2 after Chapter 2
  layoutItems.push({
    type: 'chest',
    chestId: 'chest_legislature_mastery',
    chapterTitle: 'Chapter 2 Milestone Reward',
    requiredStars: 22,
    rewardName: 'Parliamentarian Golden Scepter',
    rewardDescription: 'Conquered bicameral structures, quorum formulas, and money bill traps.',
    xPercent: 50,
    yPx: currentY,
  });
  currentY += 140;

  // Chapter 3: State Judiciary (Chunks 11 - 12)
  layoutItems.push({
    type: 'chapter_header',
    chapterTitle: 'CHAPTER 3: STATE JUDICIARY & BASTION',
    chapterSubtitle: 'High Courts, Writs & Subordinate Judiciary (Arts 214–237)',
    xPercent: 50,
    yPx: currentY,
  });
  currentY += 90;

  POLITY_DATA.slice(11, 13).forEach((chunk, i) => {
    stageCount++;
    const cyclePos = i % 4;
    let x = 50;
    if (cyclePos === 1) x = 76;
    else if (cyclePos === 2) x = 50;
    else if (cyclePos === 3) x = 24;

    layoutItems.push({
      type: 'stage',
      chunk,
      stageNumber: stageCount,
      xPercent: x,
      yPx: currentY,
    });
    currentY += 150;
  });

  // Final Grand Trophy Chest
  layoutItems.push({
    type: 'chest',
    chestId: 'chest_grand_polity_crown',
    chapterTitle: 'Constitutional Grandmaster Crown',
    requiredStars: 32,
    rewardName: 'Part VI Grand Champion Crown',
    rewardDescription: 'Achieved complete mastery over all State Constitutional machinery!',
    xPercent: 50,
    yPx: currentY,
  });
  currentY += 130;

  const totalHeight = currentY;

  // Extract only stage nodes for connecting path
  const stageNodes = layoutItems.filter((item) => item.type === 'stage');

  const scrollToCurrentLevel = () => {
    if (activeNodeRef.current) {
      activeNodeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="space-y-6 pb-20 max-w-4xl mx-auto">
      {/* Top Banner / Campaign HUD */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 p-5 sm:p-6 shadow-2xl">
        {/* Subtle Background Glow */}
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-5">
          {/* Header Title & Intro */}
          <div className="text-center md:text-left space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Compass className="w-3.5 h-3.5 text-amber-400" />
              <span>Constitutional Quest Arena</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5 justify-center md:justify-start">
              <span>Part VI Campaign Journey</span>
              <Crown className="w-6 h-6 text-amber-400 fill-amber-400 inline drop-shadow" />
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-md">
              Traverse the serpentine constitutional trail. Master each subtopic with 3-star recall to conquer State Polity!
            </p>
          </div>

          {/* Quick HUD Counters */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {/* Stars Counter */}
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-slate-950/80 border border-amber-500/40 shadow-lg shadow-amber-950/20">
              <Star className="w-6 h-6 text-amber-400 fill-amber-400 filter drop-shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Stars Earned
                </span>
                <span className="text-lg font-black text-amber-300 font-mono leading-none">
                  {totalStars} <span className="text-xs text-slate-500 font-normal">/ {maxPossibleStars}</span>
                </span>
              </div>
            </div>

            {/* Stages Cleared */}
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-slate-950/80 border border-cyan-500/40 shadow-lg shadow-cyan-950/20">
              <Trophy className="w-6 h-6 text-cyan-400 drop-shadow" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Cleared
                </span>
                <span className="text-lg font-black text-cyan-300 font-mono leading-none">
                  {completedStages} <span className="text-xs text-slate-500 font-normal">/ {POLITY_DATA.length}</span>
                </span>
              </div>
            </div>

            {/* Day Streak */}
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-slate-950/80 border border-rose-500/40 shadow-lg shadow-rose-950/20">
              <Flame className="w-6 h-6 text-rose-500 fill-rose-500 drop-shadow" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Streak
                </span>
                <span className="text-lg font-black text-rose-400 font-mono leading-none">
                  {stats.currentStreakDays} <span className="text-[10px] text-slate-500 font-normal">Days</span>
                </span>
              </div>
            </div>

            {/* Sound Toggle */}
            <button
              onClick={toggleSound}
              className={`p-2.5 rounded-2xl border transition-all ${
                isSoundMuted
                  ? 'bg-slate-900 border-slate-800 text-slate-500'
                  : 'bg-indigo-950/60 border-indigo-500/40 text-indigo-300 hover:bg-indigo-900/60'
              }`}
              title={isSoundMuted ? 'Unmute Sound FX' : 'Mute Sound FX'}
            >
              {isSoundMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="mt-5 space-y-1.5">
          <div className="flex justify-between text-[11px] font-semibold">
            <span className="text-slate-400">Campaign Mastery Progress</span>
            <span className="text-amber-400 font-mono font-bold">
              {Math.round((totalStars / maxPossibleStars) * 100)}%
            </span>
          </div>
          <div className="h-2.5 w-full bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 via-amber-400 to-yellow-400 rounded-full transition-all duration-500 shadow-[0_0_12px_rgba(245,158,11,0.6)]"
              style={{ width: `${Math.max(4, (totalStars / maxPossibleStars) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Floating Action Button: Jump to Current Stage */}
      <div className="sticky top-20 z-40 flex justify-end pointer-events-none">
        <button
          onClick={scrollToCurrentLevel}
          className="pointer-events-auto flex items-center gap-2 px-3.5 py-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-extrabold text-xs shadow-xl shadow-amber-500/30 hover:scale-105 active:scale-95 transition-all cursor-pointer border border-yellow-200"
        >
          <MapPin className="w-4 h-4 fill-slate-950" />
          <span>Jump to Next Stage</span>
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Serpentine Roadmap Canvas Container */}
      <div
        ref={containerRef}
        className="relative w-full rounded-3xl bg-slate-950/80 border border-slate-800/80 shadow-2xl overflow-hidden p-4 sm:p-6"
        style={{ height: `${totalHeight}px` }}
      >
        {/* Dynamic SVG Serpentine Curved Tubes */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
          viewBox={`0 0 100 ${totalHeight}`}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="roadGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Render S-Curve Bezier segments between stage nodes */}
          {stageNodes.map((node, i) => {
            if (i === stageNodes.length - 1) return null;
            const nextNode = stageNodes[i + 1];

            const y1 = node.yPx;
            const y2 = nextNode.yPx;
            const midY = (node.yPx + nextNode.yPx) / 2;

            const isPassed =
              campaignProgress[node.chunk?.chunkId || '']?.completed &&
              campaignProgress[nextNode.chunk?.chunkId || '']?.completed;


            return (
              <g key={i}>
                {/* Background Shadow Track */}
                <path
                  d={`M ${node.xPercent} ${y1} C ${node.xPercent} ${midY}, ${nextNode.xPercent} ${midY}, ${nextNode.xPercent} ${y2}`}
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="22"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />

                {/* Outer Rail Tube */}
                <path
                  d={`M ${node.xPercent} ${y1} C ${node.xPercent} ${midY}, ${nextNode.xPercent} ${midY}, ${nextNode.xPercent} ${y2}`}
                  fill="none"
                  stroke={isPassed ? '#059669' : '#334155'}
                  strokeWidth="12"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />

                {/* Inner Glowing Centerline */}
                <path
                  d={`M ${node.xPercent} ${y1} C ${node.xPercent} ${midY}, ${nextNode.xPercent} ${midY}, ${nextNode.xPercent} ${y2}`}
                  fill="none"
                  stroke={isPassed ? '#34d399' : 'url(#roadGradient)'}
                  strokeWidth="4"
                  strokeDasharray="8 8"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  opacity={isPassed ? 0.9 : 0.6}
                />
              </g>
            );
          })}
        </svg>

        {/* Render Roadmap Elements (Headers, Nodes, Chests) */}
        {layoutItems.map((item, index) => {
          if (item.type === 'chapter_header') {
            return (
              <div
                key={index}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 w-full max-w-md px-4 text-center pointer-events-none"
                style={{ left: `${item.xPercent}%`, top: `${item.yPx}px` }}
              >
                <div className="inline-block bg-slate-900/95 border-2 border-slate-700/80 rounded-2xl px-5 py-2.5 shadow-2xl backdrop-blur-md">
                  <div className="text-xs sm:text-sm font-black text-amber-400 uppercase tracking-widest">
                    {item.chapterTitle}
                  </div>
                  <div className="text-[11px] text-slate-400 font-medium mt-0.5">
                    {item.chapterSubtitle}
                  </div>
                </div>
              </div>
            );
          }

          if (item.type === 'chest') {
            const isUnlocked = totalStars >= (item.requiredStars || 0);
            return (
              <MilestoneChestNode
                key={index}
                id={item.chestId || ''}
                chapterTitle={item.chapterTitle || ''}
                requiredStars={item.requiredStars || 0}
                rewardName={item.rewardName || ''}
                rewardDescription={item.rewardDescription || ''}
                isUnlocked={isUnlocked}
                xPercent={item.xPercent}
                yPx={item.yPx}
              />
            );
          }

          if (item.type === 'stage' && item.chunk) {
            const isCurrent = item.chunk.chunkId === nextActiveChunkId;
            const progress = campaignProgress[item.chunk.chunkId];

            return (
              <div key={index} ref={isCurrent ? activeNodeRef : undefined}>
                <CampaignStageNode
                  chunk={item.chunk}
                  stageNumber={item.stageNumber || 1}
                  progress={progress}
                  isCurrent={isCurrent}
                  xPercent={item.xPercent}
                  yPx={item.yPx}
                  onClick={(c) => setActiveModalChunk(c)}
                />
              </div>
            );
          }

          return null;
        })}
      </div>

      {/* Dual-Action Stage Launcher Popup */}
      {activeModalChunk && (
        <StageDetailModal
          chunk={activeModalChunk}
          stageNumber={
            layoutItems.find((item) => item.chunk?.chunkId === activeModalChunk.chunkId)?.stageNumber || 1
          }
          progress={campaignProgress[activeModalChunk.chunkId]}
          onClose={() => setActiveModalChunk(null)}
          onOpenConceptNotes={() => {
            const c = activeModalChunk;
            setActiveModalChunk(null);
            setActiveConceptChunk(c);
          }}
          onStartQuest={() => {
            const chunkId = activeModalChunk.chunkId;
            setActiveModalChunk(null);
            startCampaignStageDrill(chunkId);
          }}
        />
      )}

      {/* Concept Notes Full Review Modal */}
      {activeConceptChunk && (
        <CampaignConceptModal
          chunk={activeConceptChunk}
          onClose={() => setActiveConceptChunk(null)}
          onStartDrill={() => {
            const chunkId = activeConceptChunk.chunkId;
            setActiveConceptChunk(null);
            startCampaignStageDrill(chunkId);
          }}
        />
      )}
    </div>
  );
};
