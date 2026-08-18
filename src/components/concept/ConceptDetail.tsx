import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Zap,
  AlertTriangle,
  BookMarked,
  Shield,
  FileCheck,
  Scale,
  HelpCircle,
  ChevronDown,
  ChevronRight as ChevronRightIcon,
  Sparkles,
  BookOpen,
  FlaskConical,
  CheckCheck
} from 'lucide-react';
import { MicroChunk, DrillType } from '../../types/polity';
import { usePolityStore } from '../../store/usePolityStore';
import { FactChecklist } from './FactChecklist';
import { soundFx } from '../../lib/sound';
import { POLITY_DATA } from '../../data/polityData';

interface ConceptDetailProps {
  chunk: MicroChunk;
  onBack: () => void;
}

const drillTypeMeta: Record<DrillType, { label: string; icon: React.ElementType; color: string }> = {
  direct_pyq: { label: 'Direct PYQ', icon: FileCheck, color: 'text-sky-400 bg-sky-950/40 border-sky-800' },
  error_trap: { label: 'Error-Trap', icon: AlertTriangle, color: 'text-amber-400 bg-amber-950/40 border-amber-800' },
  assertion_reason: { label: 'Assertion-Reason', icon: Scale, color: 'text-indigo-400 bg-indigo-950/40 border-indigo-800' },
  cloze_fill: { label: 'Cloze Fill', icon: HelpCircle, color: 'text-emerald-400 bg-emerald-950/40 border-emerald-800' },
};

export const ConceptDetail: React.FC<ConceptDetailProps> = ({ chunk, onBack }) => {
  const { startChunkDrill, startDrillSession, cards, setSelectedChunkId } = usePolityStore();

  const [factsOpen, setFactsOpen] = useState(true);
  const [trapsOpen, setTrapsOpen] = useState(false);
  const [drillsOpen, setDrillsOpen] = useState(false);

  const currentIndex = POLITY_DATA.findIndex((c) => c.chunkId === chunk.chunkId);
  const prevChunk = currentIndex > 0 ? POLITY_DATA[currentIndex - 1] : null;
  const nextChunk = currentIndex < POLITY_DATA.length - 1 ? POLITY_DATA[currentIndex + 1] : null;

  const completedDrills = chunk.drills.filter((d) => {
    const card = cards[d.id];
    return card && card.repetitions > 0;
  }).length;

  const handleStartDrill = () => {
    soundFx.playKeyClick();
    startChunkDrill(chunk.chunkId);
  };

  const handleStartSingleDrill = (drillId: string) => {
    soundFx.playKeyClick();
    startDrillSession([drillId], `Drill: ${chunk.subtopicTitle}`);
  };

  // Space / Enter launches drills from this view
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleStartDrill();
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        onBack();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [chunk.chunkId]);

  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-fade-in-up pb-20">
      {/* ── Breadcrumb Navigation ── */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 text-xs font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Micro-Chunks</span>
        </button>

        <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono">
          {prevChunk && (
            <button
              onClick={() => { soundFx.playKeyClick(); setSelectedChunkId(prevChunk.chunkId); }}
              title={prevChunk.subtopicTitle}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <span>{currentIndex + 1} / {POLITY_DATA.length}</span>
          {nextChunk && (
            <button
              onClick={() => { soundFx.playKeyClick(); setSelectedChunkId(nextChunk.chunkId); }}
              title={nextChunk.subtopicTitle}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* ── Constitutional Anchor Header Card ── */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-sky-950/20 to-slate-950 overflow-hidden shadow-xl">
        {/* Top anchor strip */}
        <div className="flex flex-wrap items-center gap-2 px-6 pt-5 pb-3 border-b border-slate-800/80">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-800 uppercase tracking-wider">
            <Shield className="w-3.5 h-3.5" />
            {chunk.constitutionalAnchor.part}
          </span>
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold bg-indigo-950 text-indigo-300 border border-indigo-800">
            <BookMarked className="w-3.5 h-3.5" />
            {chunk.constitutionalAnchor.articles}
          </span>
          {chunk.constitutionalAnchor.amendments && (
            <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-medium bg-amber-950/60 text-amber-300 border border-amber-800/60">
              {chunk.constitutionalAnchor.amendments}
            </span>
          )}
          <div className="ml-auto flex items-center gap-2">
            <div className="text-[11px] font-mono text-slate-400">
              <span className="text-cyan-400 font-bold">{completedDrills}</span>/{chunk.drills.length} drills done
            </div>
            <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${(completedDrills / chunk.drills.length) * 100}%` }} />
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="px-6 pt-4 pb-3">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-100 tracking-tight leading-snug">
            {chunk.subtopicTitle}
          </h2>
        </div>

        {/* Zero-Jargon Explanation */}
        <div className="mx-6 mb-5 p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 text-sm text-slate-200 leading-relaxed">
          <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            <BookOpen className="w-3 h-3" />
            Plain-English Concept Summary
          </div>
          {chunk.concept.plainEnglishExplanation}
        </div>

        {/* Primary CTA */}
        <div className="px-6 pb-5 flex flex-col sm:flex-row gap-3">
          <button
            id="enter-drill-btn"
            onClick={handleStartDrill}
            className="flex-1 flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-600 to-sky-500 hover:from-cyan-500 hover:to-sky-400 text-white font-bold text-sm shadow-glow-cyan transition-all transform hover:scale-[1.01] active:scale-[0.99]"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>Enter Multi-Angle Drill Session</span>
            <span className="flex items-center gap-1 ml-1 text-cyan-200 text-xs font-normal">
              <kbd className="kbd-badge bg-cyan-800/60 text-cyan-200 border-cyan-600 text-[10px]">Space</kbd>
              <kbd className="kbd-badge bg-cyan-800/60 text-cyan-200 border-cyan-600 text-[10px]">Enter</kbd>
            </span>
          </button>
          <button
            onClick={onBack}
            className="px-4 py-3 rounded-2xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white text-sm font-medium transition-colors flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back</span>
            <kbd className="kbd-badge text-[10px]">Esc</kbd>
          </button>
        </div>
      </div>

      {/* ── High-Yield Facts Accordion ── */}
      <div className="rounded-2xl border border-slate-800 overflow-hidden bg-slate-900/60 backdrop-blur-sm">
        <button
          onClick={() => { soundFx.playKeyClick(); setFactsOpen(!factsOpen); }}
          className="w-full px-5 py-4 flex items-center justify-between hover:bg-slate-900 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-sky-950/60 border border-sky-800/60">
              <Sparkles className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-left">
              <div className="text-sm font-bold text-slate-200">High-Yield Facts & Memorisation Anchors</div>
              <div className="text-[11px] text-slate-400">
                {chunk.concept.highYieldFacts.length} facts — click to mark mastered
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-slate-500">
              {chunk.concept.highYieldFacts.filter(() => false).length} mastered
            </span>
            {factsOpen
              ? <ChevronDown className="w-4 h-4 text-slate-400" />
              : <ChevronRightIcon className="w-4 h-4 text-slate-400" />
            }
          </div>
        </button>
        <div className={`accordion-content ${factsOpen ? 'open' : 'closed'}`}>
          <div className="px-5 pb-5 border-t border-slate-800/80">
            <div className="pt-4">
              <FactChecklist chunkId={chunk.chunkId} facts={chunk.concept.highYieldFacts} />
            </div>
          </div>
        </div>
      </div>

      {/* ── Exceptions & Traps Accordion ── */}
      <div className="rounded-2xl border border-rose-950/50 overflow-hidden bg-slate-900/60 backdrop-blur-sm">
        <button
          onClick={() => { soundFx.playKeyClick(); setTrapsOpen(!trapsOpen); }}
          className="w-full px-5 py-4 flex items-center justify-between hover:bg-slate-900 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-rose-950/60 border border-rose-800/60">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-left">
              <div className="text-sm font-bold text-rose-300">Examiner Traps & Constitutional Exceptions</div>
              <div className="text-[11px] text-rose-400/60">
                {chunk.concept.exceptionsAndTraps.length} traps — critical for avoiding negative marks
              </div>
            </div>
          </div>
          {trapsOpen
            ? <ChevronDown className="w-4 h-4 text-rose-400" />
            : <ChevronRightIcon className="w-4 h-4 text-rose-400" />
          }
        </button>
        <div className={`accordion-content ${trapsOpen ? 'open' : 'closed'}`}>
          <div className="px-5 pb-5 border-t border-rose-950/50">
            <div className="space-y-3 pt-4">
              {chunk.concept.exceptionsAndTraps.map((trap, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-rose-950/20 border border-rose-900/40 flex items-start gap-3"
                >
                  <span className="flex-shrink-0 px-1.5 py-0.5 rounded bg-rose-900/60 text-rose-300 text-[10px] font-mono font-bold mt-0.5">
                    TRAP {idx + 1}
                  </span>
                  <p className="text-xs sm:text-sm text-rose-200/90 leading-relaxed">{trap}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── 4-Angle Drill Suite Accordion ── */}
      <div className="rounded-2xl border border-slate-800 overflow-hidden bg-slate-900/60 backdrop-blur-sm">
        <button
          onClick={() => { soundFx.playKeyClick(); setDrillsOpen(!drillsOpen); }}
          className="w-full px-5 py-4 flex items-center justify-between hover:bg-slate-900 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-cyan-950/60 border border-cyan-800/60">
              <FlaskConical className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-left">
              <div className="text-sm font-bold text-slate-200">4-Angle Multi-Drill Suite</div>
              <div className="text-[11px] text-slate-400">
                {completedDrills}/{chunk.drills.length} practised · PYQ · Error Spotter · A-R · Cloze
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {completedDrills === chunk.drills.length && (
              <CheckCheck className="w-4 h-4 text-emerald-400" />
            )}
            {drillsOpen
              ? <ChevronDown className="w-4 h-4 text-slate-400" />
              : <ChevronRightIcon className="w-4 h-4 text-slate-400" />
            }
          </div>
        </button>
        <div className={`accordion-content ${drillsOpen ? 'open' : 'closed'}`}>
          <div className="px-5 pb-5 border-t border-slate-800/80">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
              {chunk.drills.map((drill, idx) => {
                const meta = drillTypeMeta[drill.drillType] || drillTypeMeta.direct_pyq;
                const Icon = meta.icon;
                const cardState = cards[drill.id];
                const isCompleted = !!cardState && cardState.repetitions > 0;

                return (
                  <div
                    key={drill.id}
                    onClick={() => handleStartSingleDrill(drill.id)}
                    className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900 transition-all cursor-pointer group space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold px-2 py-0.5 rounded border ${meta.color}`}>
                        <Icon className="w-3.5 h-3.5" />
                        {meta.label}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {isCompleted && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-950/60 text-emerald-400 border border-emerald-800/50">
                            Rep {cardState.repetitions} · EF {cardState.easeFactor.toFixed(1)}
                          </span>
                        )}
                        <span className="text-[10px] text-slate-500 font-mono">#{idx + 1}</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-2 group-hover:text-slate-100">
                      {drill.questionText}
                    </p>
                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-900">
                      <span className="text-slate-500 truncate max-w-[180px]">{drill.sourceExam}</span>
                      <span className="text-cyan-400 font-semibold group-hover:underline">Practice →</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
