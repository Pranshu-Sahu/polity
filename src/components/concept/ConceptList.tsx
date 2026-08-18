import React, { useState, useMemo } from 'react';
import {
  Search,
  BookOpen,
  Zap,
  Flame,
  Sparkles
} from 'lucide-react';
import { POLITY_DATA } from '../../data/polityData';
import { usePolityStore } from '../../store/usePolityStore';
import { ConceptDetail } from './ConceptDetail';
import { soundFx } from '../../lib/sound';

export const ConceptList: React.FC = () => {
  const {
    selectedChunkId,
    setSelectedChunkId,
    startChunkDrill,
    startAllDrills,
    cards
  } = usePolityStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const filteredChunks = useMemo(() => {
    return POLITY_DATA.filter((chunk) => {
      const matchSearch =
        chunk.subtopicTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chunk.constitutionalAnchor.articles.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chunk.concept.plainEnglishExplanation.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chunk.concept.highYieldFacts.some((f) => f.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchSearch) return false;

      if (filterCategory === 'executive') {
        return chunk.subtopicTitle.toLowerCase().includes('governor') ||
          chunk.subtopicTitle.toLowerCase().includes('chief minister') ||
          chunk.subtopicTitle.toLowerCase().includes('advocate general');
      }
      if (filterCategory === 'legislature') {
        return chunk.subtopicTitle.toLowerCase().includes('legislatur') ||
          chunk.subtopicTitle.toLowerCase().includes('assembl') ||
          chunk.subtopicTitle.toLowerCase().includes('council') ||
          chunk.subtopicTitle.toLowerCase().includes('bill');
      }
      if (filterCategory === 'finance_procedure') {
        return chunk.subtopicTitle.toLowerCase().includes('financial') ||
          chunk.subtopicTitle.toLowerCase().includes('budget') ||
          chunk.subtopicTitle.toLowerCase().includes('mapping') ||
          chunk.subtopicTitle.toLowerCase().includes('delhi');
      }

      return true;
    });
  }, [searchQuery, filterCategory]);

  const selectedChunk = POLITY_DATA.find((c) => c.chunkId === selectedChunkId);

  // Calculate stats
  const totalDrills = POLITY_DATA.reduce((acc, c) => acc + c.drills.length, 0);
  const masteredDrills = POLITY_DATA.reduce((acc, c) => {
    return (
      acc +
      c.drills.filter((d) => {
        const card = cards[d.id];
        return card && card.repetitions >= 2;
      }).length
    );
  }, 0);

  if (selectedChunkId && selectedChunk) {
    return <ConceptDetail chunk={selectedChunk} onBack={() => setSelectedChunkId(null)} />;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in-up pb-16">
      {/* Hero Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-sky-950/40 to-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-800">
                13 Micro-Chunks • 52 Drills
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-indigo-950 text-indigo-300 border border-indigo-800">
                Part VI (Articles 152–237)
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              Micro-Chunk Concept Explorer
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Master the Constitutional Architecture of Indian States with plain English concepts,
              high-yield mnemonics (+89/+90 rule), exception traps, and multi-angle active recall.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => {
                soundFx.playKeyClick();
                startAllDrills();
              }}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-600 to-sky-500 hover:from-cyan-500 hover:to-sky-400 text-white font-bold text-sm shadow-glow-cyan transition-all transform hover:scale-[1.02]"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span>Launch All 52 Drills</span>
            </button>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>
              Overall Retention Mastery:{' '}
              <strong className="text-cyan-300 font-mono">
                {masteredDrills} / {totalDrills} Drills Mastered
              </strong>
            </span>
          </div>
          <div className="w-full sm:w-64 bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-cyan-500 to-sky-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${(masteredDrills / (totalDrills || 1)) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Search & Category Filter Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-2xl border border-slate-800 backdrop-blur-sm">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search concepts, articles (e.g. Art 168), traps, or +89 mapping..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 text-xs sm:text-sm text-slate-200 placeholder:text-slate-500 outline-none transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: 'All Chunks' },
            { id: 'executive', label: 'State Executive' },
            { id: 'legislature', label: 'State Legislature' },
            { id: 'finance_procedure', label: 'Finance & Misc' }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                soundFx.playKeyClick();
                setFilterCategory(cat.id);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                filterCategory === cat.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-950/60 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chunks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredChunks.map((chunk, index) => {
          const completedCount = chunk.drills.filter((d) => {
            const card = cards[d.id];
            return card && card.repetitions > 0;
          }).length;

          const progressPercent = (completedCount / chunk.drills.length) * 100;

          return (
            <div
              key={chunk.chunkId}
              onClick={() => {
                soundFx.playKeyClick();
                setSelectedChunkId(chunk.chunkId);
              }}
              className="group p-5 rounded-2xl bg-slate-900/70 border border-slate-800/90 hover:border-cyan-500/50 hover:bg-slate-900 transition-all cursor-pointer shadow-lg hover:shadow-glow-cyan flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                {/* Header Anchors */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-800">
                      {chunk.constitutionalAnchor.part}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-indigo-950 text-indigo-300 border border-indigo-800">
                      {chunk.constitutionalAnchor.articles}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">
                    Chunk #{index + 1}
                  </span>
                </div>

                {/* Subtopic Title */}
                <h3 className="font-bold text-sm sm:text-base text-slate-100 group-hover:text-cyan-300 transition-colors leading-snug line-clamp-2">
                  {chunk.subtopicTitle}
                </h3>

                {/* Brief Plain English Snippet */}
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {chunk.concept.plainEnglishExplanation}
                </p>
              </div>

              {/* Footer with Drills Progress and CTA */}
              <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 font-medium">
                    {completedCount} / {chunk.drills.length} Drills Practiced
                  </span>
                  <span className="text-cyan-400 font-mono font-semibold">
                    {progressPercent.toFixed(0)}%
                  </span>
                </div>

                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-cyan-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-amber-400/90 font-medium flex items-center gap-1">
                    <Flame className="w-3 h-3 text-amber-500" />
                    {chunk.concept.exceptionsAndTraps.length} Traps
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      soundFx.playKeyClick();
                      startChunkDrill(chunk.chunkId);
                    }}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-800/80 text-cyan-300 text-xs font-semibold transition-colors"
                  >
                    <Zap className="w-3 h-3" />
                    <span>Drill</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredChunks.length === 0 && (
        <div className="text-center py-16 bg-slate-900/40 rounded-2xl border border-slate-800">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h4 className="text-base font-semibold text-slate-300">No polity micro-chunks match your filter</h4>
          <p className="text-xs text-slate-500 mt-1">Try searching for different keywords or clear the search filter.</p>
        </div>
      )}
    </div>
  );
};
