import React from 'react';
import { X, BookOpen, AlertTriangle, CheckSquare, Square, Zap, ShieldCheck } from 'lucide-react';

import { MicroChunk } from '../../types/polity';
import { usePolityStore } from '../../store/usePolityStore';

interface CampaignConceptModalProps {
  chunk: MicroChunk;
  onClose: () => void;
  onStartDrill: () => void;
}

export const CampaignConceptModal: React.FC<CampaignConceptModalProps> = ({
  chunk,
  onClose,
  onStartDrill,
}) => {
  const { checkedFacts, toggleFactChecked } = usePolityStore();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border-b border-slate-800 flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-bold px-2.5 py-0.5 rounded-full">
                {chunk.constitutionalAnchor.part}
              </span>
              <span className="bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-mono font-bold px-2.5 py-0.5 rounded-full">
                {chunk.constitutionalAnchor.articles}
              </span>
              {chunk.constitutionalAnchor.amendments && (
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-mono px-2 py-0.5 rounded-full">
                  {chunk.constitutionalAnchor.amendments}
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {chunk.subtopicTitle}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6 text-sm">
          {/* Core Concept */}
          <div className="bg-slate-850/80 border border-slate-800 rounded-xl p-4.5 space-y-2">
            <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider">
              <BookOpen className="w-4 h-4" />
              <span>Core Constitutional Concept</span>
            </div>
            <p className="text-slate-200 leading-relaxed text-sm">
              {chunk.concept.plainEnglishExplanation}
            </p>
          </div>

          {/* High Yield Facts Checklist */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>High-Yield Revision Checklist</span>
              </div>
              <span className="text-xs text-slate-400 font-mono">Click to check off</span>
            </div>

            <div className="space-y-2">
              {chunk.concept.highYieldFacts.map((fact, index) => {
                const factKey = `${chunk.chunkId}::fact_${index}`;
                const isChecked = !!checkedFacts[factKey];

                return (
                  <div
                    key={index}
                    onClick={() => toggleFactChecked(factKey)}
                    className={`flex items-start gap-3 p-3 rounded-lg border transition-all cursor-pointer select-none ${
                      isChecked
                        ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-100'
                        : 'bg-slate-900/60 border-slate-800/80 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="mt-0.5 text-slate-400">
                      {isChecked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-500" />
                      )}
                    </div>
                    <span className={`text-xs sm:text-sm leading-relaxed ${isChecked ? 'line-through opacity-80' : ''}`}>
                      {fact}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Traps & Exceptions */}
          {chunk.concept.exceptionsAndTraps.length > 0 && (
            <div className="bg-rose-950/20 border border-rose-500/30 rounded-xl p-4.5 space-y-2.5">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" />
                <span>Constitutional Traps & Common Exam Pitfalls</span>
              </div>
              <ul className="space-y-2 list-disc list-inside text-xs sm:text-sm text-rose-200/90 leading-relaxed">
                {chunk.concept.exceptionsAndTraps.map((trap, i) => (
                  <li key={i}>{trap}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer with Actions */}
        <div className="px-6 py-4 bg-slate-950/90 border-t border-slate-800/90 flex items-center justify-between gap-4">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 transition font-semibold text-xs"
          >
            Back to Map
          </button>

          <button
            onClick={onStartDrill}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white font-bold text-xs sm:text-sm shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>Start Drill Quest ({chunk.drills.length} Questions) →</span>
          </button>
        </div>
      </div>
    </div>
  );
};
