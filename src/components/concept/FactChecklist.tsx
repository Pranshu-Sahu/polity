import React from 'react';
import { CheckCircle2, Circle, Sparkles } from 'lucide-react';
import { usePolityStore } from '../../store/usePolityStore';
import { soundFx } from '../../lib/sound';

interface FactChecklistProps {
  chunkId: string;
  facts: string[];
}

export const FactChecklist: React.FC<FactChecklistProps> = ({ chunkId, facts }) => {
  const { checkedFacts, toggleFactChecked } = usePolityStore();

  const checkedCount = facts.filter((_, idx) => !!checkedFacts[`${chunkId}_fact_${idx}`]).length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-sky-400" />
          <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            High-Yield Facts & Memorization Anchors
          </h4>
        </div>
        <span className="text-xs font-mono font-medium text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700">
          {checkedCount} / {facts.length} Mastered
        </span>
      </div>

      <div className="space-y-2">
        {facts.map((fact, index) => {
          const factKey = `${chunkId}_fact_${index}`;
          const isChecked = !!checkedFacts[factKey];

          return (
            <div
              key={factKey}
              onClick={() => {
                soundFx.playKeyClick();
                toggleFactChecked(factKey);
              }}
              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 select-none ${
                isChecked
                  ? 'bg-cyan-950/20 border-cyan-800/50 text-slate-200'
                  : 'bg-slate-900/60 border-slate-800/80 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <button
                type="button"
                className={`mt-0.5 flex-shrink-0 transition-transform ${
                  isChecked ? 'text-cyan-400 scale-110' : 'text-slate-500'
                }`}
              >
                {isChecked ? (
                  <CheckCircle2 className="w-4 h-4 fill-cyan-950" />
                ) : (
                  <Circle className="w-4 h-4" />
                )}
              </button>
              <div className="text-xs leading-relaxed">
                <span className={isChecked ? 'line-through text-slate-400' : 'text-slate-200'}>
                  {fact}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
