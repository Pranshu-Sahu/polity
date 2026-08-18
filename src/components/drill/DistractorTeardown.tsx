import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Sparkles,
  AlertTriangle,
  Target
} from 'lucide-react';
import { Drill } from '../../types/polity';

interface DistractorTeardownProps {
  drill: Drill;
  selectedOption: number;
}

/** Map trapCategory slugs to human-readable labels + colour classes */
const TRAP_LABELS: Record<string, { label: string; style: string }> = {
  numerical_inversion: { label: 'Numerical Inversion Trap', style: 'bg-amber-950/50 border-amber-800 text-amber-300' },
  procedural_swap: { label: 'Procedural Swap Trap', style: 'bg-rose-950/50 border-rose-800 text-rose-300' },
  scope_error: { label: 'Scope Error Trap', style: 'bg-purple-950/50 border-purple-800 text-purple-300' },
  false_equivalence: { label: 'False Equivalence Trap', style: 'bg-sky-950/50 border-sky-800 text-sky-300' },
  article_confusion: { label: 'Article Confusion Trap', style: 'bg-indigo-950/50 border-indigo-800 text-indigo-300' },
  majority_confusion: { label: 'Majority Confusion Trap', style: 'bg-orange-950/50 border-orange-800 text-orange-300' },
};

function getTrapMeta(trapCategory?: string) {
  if (!trapCategory) return null;
  const key = trapCategory.toLowerCase().replace(/[\s-]+/g, '_');
  return TRAP_LABELS[key] || {
    label: trapCategory.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) + ' Trap',
    style: 'bg-rose-950/50 border-rose-800 text-rose-300'
  };
}

export const DistractorTeardown: React.FC<DistractorTeardownProps> = ({ drill, selectedOption }) => {
  const [isOpen, setIsOpen] = useState(true);

  const letters = ['A', 'B', 'C', 'D'];
  const isWrong = selectedOption !== drill.correctOptionIndex;
  const trapMeta = getTrapMeta(drill.weaknessMetadata?.trapCategory);

  return (
    <div className="rounded-2xl bg-slate-950/80 border border-slate-800 overflow-hidden shadow-xl animate-fade-in-up">
      {/* Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-5 py-3.5 bg-slate-900/90 border-b border-slate-800/80 flex items-center justify-between text-left hover:bg-slate-900 transition-colors"
      >
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-lg bg-sky-950 text-sky-400 border border-sky-800/60">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-slate-200 uppercase tracking-wider">
              Distractor Teardown & Pedagogical Breakdown
            </h4>
            <p className="text-[11px] text-slate-400">
              Why each wrong option is constitutionally flawed · Press{' '}
              <kbd className="kbd-badge text-[10px]">E</kbd> to toggle
            </p>
          </div>
        </div>
        <div className="p-1.5 rounded-lg bg-slate-800 text-slate-400">
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-5 space-y-4 text-xs sm:text-sm">

          {/* ── Trap Warning Banner (shown if user got it wrong or always for awareness) ── */}
          {trapMeta && (
            <div className={`p-3.5 rounded-xl border flex items-start gap-3 ${isWrong ? trapMeta.style : 'bg-amber-950/20 border-amber-900/40 text-amber-300/80'}`}>
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider">
                  {isWrong ? '⚠ Constitutional Trap Triggered!' : '⚠ Examiner Trap Category Identified'}
                </div>
                <div className="font-semibold">{trapMeta.label}</div>
                {drill.weaknessMetadata && (
                  <div className="text-[11px] opacity-80">
                    Concept key: <strong>{drill.weaknessMetadata.testedConceptKey}</strong>{' '}
                    · Repetition weight: <strong>{drill.weaknessMetadata.repetitionWeight}×</strong>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Correct Answer Rationale ── */}
          <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-800/60 text-emerald-200/90 leading-relaxed space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-emerald-400 text-xs uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4" />
              <span>Correct Answer Rationale (Option {letters[drill.correctOptionIndex]})</span>
            </div>
            <p className="font-sans text-slate-200 text-xs sm:text-sm leading-relaxed">
              {drill.explanation}
            </p>
          </div>

          {/* ── Distractor Breakdown Matrix ── */}
          <div className="space-y-2.5">
            <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-rose-400" />
              Why the Distractors are Incorrect:
            </h5>

            <div className="space-y-2">
              {drill.options.map((optionText, index) => {
                if (index === drill.correctOptionIndex) return null;

                const distractorReason =
                  drill.distractorAnalysis?.[index.toString()] ||
                  'This option contradicts the actual constitutional provision.';
                const wasChosen = selectedOption === index;

                return (
                  <div
                    key={index}
                    className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-start gap-3 transition-colors ${
                      wasChosen
                        ? 'bg-rose-950/30 border-rose-700/70 text-rose-200 ring-1 ring-rose-600/30'
                        : 'bg-slate-900/50 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="w-6 h-6 rounded-lg bg-slate-800 text-slate-300 font-mono font-bold text-xs flex items-center justify-center border border-slate-700">
                        {letters[index]}
                      </span>
                      <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                      {wasChosen && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-rose-800 text-rose-100 uppercase tracking-wide">
                          Your Pick
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 flex-1">
                      <div className="text-xs font-medium text-slate-300">
                        "{optionText}"
                      </div>
                      <div className="text-xs text-rose-300/90 leading-relaxed font-sans">
                        <strong className="text-rose-400">Constitutional Flaw:</strong> {distractorReason}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer metadata */}
          {drill.weaknessMetadata && (
            <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 font-mono">
              <span className="flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-cyan-400/70" />
                Concept Key: <strong className="text-cyan-400">{drill.weaknessMetadata.testedConceptKey}</strong>
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                Source: {drill.sourceExam}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
