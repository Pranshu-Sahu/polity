import React, { useState } from 'react';
import {
  Clock,
  Sparkles,
  Zap,
  Search
} from 'lucide-react';
import { usePolityStore } from '../../store/usePolityStore';
import { getAllDrills } from '../../data/polityData';
import { isCardDue, getMaturityLevel, getMaturityLabel } from '../../lib/sm2';
import { soundFx } from '../../lib/sound';

export const SrsQueueView: React.FC = () => {
  const {
    cards,
    startSrsReview,
    startDrillSession,
    getDueCardsCount,
    getMaturityCounts
  } = usePolityStore();

  const [filterMaturity, setFilterMaturity] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const allDrills = getAllDrills();
  const dueCount = getDueCardsCount();
  const maturity = getMaturityCounts();

  // Calculate Average Ease Factor
  const cardList = Object.values(cards);
  const avgEase =
    cardList.length > 0
      ? (cardList.reduce((acc, c) => acc + c.easeFactor, 0) / cardList.length).toFixed(2)
      : '2.50';

  // Filtered Cards
  const filteredDrills = allDrills.filter((drill) => {
    const card = cards[drill.id];
    const level = getMaturityLevel(card);
    const isDue = isCardDue(card || { nextReviewDate: '' } as any);

    const matchesSearch =
      drill.questionText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drill.subtopicTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drill.constitutionalAnchor.articles.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterMaturity === 'due') return isDue;
    if (filterMaturity === 'new') return level === 'new';
    if (filterMaturity === 'learning') return level === 'learning';
    if (filterMaturity === 'review') return level === 'review';
    if (filterMaturity === 'mastered') return level === 'mastered';

    return true;
  });

  const handleStartReview = () => {
    soundFx.playKeyClick();
    startSrsReview();
  };

  const handlePracticeSingle = (drillId: string) => {
    soundFx.playKeyClick();
    startDrillSession([drillId], 'Targeted SRS Drill Practice');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in-up pb-16">
      {/* Hero Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-indigo-950 text-indigo-300 border border-indigo-800">
                SuperMemo SM-2 Engine
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-800">
                Avg Ease Factor: {avgEase}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              Spaced Repetition Review Queue
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              SM-2 calculates the optimal recall interval for every constitutional statute based on
              your historical accuracy and response latencies.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={handleStartReview}
              className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-sky-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white font-bold text-sm shadow-glow-cyan transition-all transform hover:scale-[1.02]"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span>Review Due Queue ({dueCount} Due)</span>
            </button>
          </div>
        </div>

        {/* Maturity Buckets */}
        <div className="mt-8 pt-6 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div
            onClick={() => setFilterMaturity('new')}
            className={`p-3.5 rounded-2xl bg-slate-950/60 border cursor-pointer transition-all ${
              filterMaturity === 'new'
                ? 'border-slate-500 bg-slate-900/90'
                : 'border-slate-800/80 hover:border-slate-700'
            }`}
          >
            <span className="text-[11px] font-medium text-slate-400">New Cards</span>
            <div className="text-xl font-extrabold text-slate-300 font-mono mt-0.5">
              {maturity.newCount}
            </div>
            <span className="text-[10px] text-slate-500">Not yet drilled</span>
          </div>

          <div
            onClick={() => setFilterMaturity('learning')}
            className={`p-3.5 rounded-2xl bg-slate-950/60 border cursor-pointer transition-all ${
              filterMaturity === 'learning'
                ? 'border-amber-500 bg-amber-950/30'
                : 'border-slate-800/80 hover:border-amber-900/60'
            }`}
          >
            <span className="text-[11px] font-medium text-amber-400">Learning</span>
            <div className="text-xl font-extrabold text-amber-300 font-mono mt-0.5">
              {maturity.learningCount}
            </div>
            <span className="text-[10px] text-slate-500">1–2 Repetitions</span>
          </div>

          <div
            onClick={() => setFilterMaturity('review')}
            className={`p-3.5 rounded-2xl bg-slate-950/60 border cursor-pointer transition-all ${
              filterMaturity === 'review'
                ? 'border-cyan-500 bg-cyan-950/30'
                : 'border-slate-800/80 hover:border-cyan-900/60'
            }`}
          >
            <span className="text-[11px] font-medium text-cyan-400">Review</span>
            <div className="text-xl font-extrabold text-cyan-300 font-mono mt-0.5">
              {maturity.reviewCount}
            </div>
            <span className="text-[10px] text-slate-500">Interval &lt; 21 days</span>
          </div>

          <div
            onClick={() => setFilterMaturity('mastered')}
            className={`p-3.5 rounded-2xl bg-slate-950/60 border cursor-pointer transition-all ${
              filterMaturity === 'mastered'
                ? 'border-emerald-500 bg-emerald-950/30'
                : 'border-slate-800/80 hover:border-emerald-900/60'
            }`}
          >
            <span className="text-[11px] font-medium text-emerald-400">Mastered</span>
            <div className="text-xl font-extrabold text-emerald-300 font-mono mt-0.5">
              {maturity.masteredCount}
            </div>
            <span className="text-[10px] text-slate-500">Interval &ge; 21 days</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-2xl border border-slate-800 backdrop-blur-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search spaced repetition cards by topic or question text..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 text-xs sm:text-sm text-slate-200 placeholder:text-slate-500 outline-none transition-all"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: 'All Cards' },
            { id: 'due', label: `Due Today (${dueCount})` },
            { id: 'learning', label: 'Learning' },
            { id: 'review', label: 'Review' },
            { id: 'mastered', label: 'Mastered' }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                soundFx.playKeyClick();
                setFilterMaturity(cat.id);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                filterMaturity === cat.id
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                  : 'bg-slate-950/60 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Table / List */}
      <div className="space-y-3">
        {filteredDrills.map((drill) => {
          const card = cards[drill.id];
          const level = getMaturityLevel(card);
          const badgeMeta = getMaturityLabel(level);
          const isDue = isCardDue(card || { nextReviewDate: '' } as any);

          return (
            <div
              key={drill.id}
              onClick={() => handlePracticeSingle(drill.id)}
              className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-indigo-500/50 hover:bg-slate-900 transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border uppercase tracking-wider ${badgeMeta.color}`}
                  >
                    {badgeMeta.label}
                  </span>
                  {isDue && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950/80 text-rose-300 border border-rose-800/80 uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Due For Review
                    </span>
                  )}
                  <span className="text-[11px] font-mono text-slate-400">
                    {drill.constitutionalAnchor.articles} ({drill.constitutionalAnchor.part})
                  </span>
                </div>

                <h4 className="text-xs sm:text-sm font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors line-clamp-2">
                  {drill.questionText}
                </h4>

                <div className="text-[11px] text-slate-500 flex items-center gap-2">
                  <span>{drill.subtopicTitle}</span>
                  <span>•</span>
                  <span>Exam: {drill.sourceExam}</span>
                </div>
              </div>

              {/* SM-2 Matrix Indicators */}
              <div className="flex items-center gap-4 text-xs font-mono border-t md:border-t-0 pt-2 md:pt-0 border-slate-800 justify-between md:justify-end">
                <div className="text-center">
                  <span className="text-[10px] text-slate-500 block">Reps</span>
                  <span className="font-bold text-slate-300">{card?.repetitions || 0}</span>
                </div>
                <div className="text-center">
                  <span className="text-[10px] text-slate-500 block">Interval</span>
                  <span className="font-bold text-cyan-400">{card?.intervalDays || 0}d</span>
                </div>
                <div className="text-center">
                  <span className="text-[10px] text-slate-500 block">Ease Factor</span>
                  <span className="font-bold text-amber-400">{card?.easeFactor ? card.easeFactor.toFixed(2) : '2.50'}</span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePracticeSingle(drill.id);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-800 text-indigo-300 text-xs font-semibold transition-colors flex items-center gap-1.5 ml-2"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Recall</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredDrills.length === 0 && (
        <div className="text-center py-16 bg-slate-900/40 rounded-2xl border border-slate-800">
          <Clock className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h4 className="text-base font-semibold text-slate-300">No SRS cards match this filter</h4>
          <p className="text-xs text-slate-500 mt-1">Start practicing drills to schedule your spaced repetition queue.</p>
        </div>
      )}
    </div>
  );
};
