import React from 'react';
import {
  ShieldAlert,
  Target,
  BarChart3,
  Zap
} from 'lucide-react';
import { usePolityStore } from '../../store/usePolityStore';
import { getAllDrills } from '../../data/polityData';
import { soundFx } from '../../lib/sound';

export const WeaknessRadar: React.FC = () => {
  const {
    getWeaknessStats,
    startWeaknessRemediation,
    cards
  } = usePolityStore();

  const weaknessStats = getWeaknessStats();
  const allDrills = getAllDrills();

  // Aggregate stats by Trap Category
  const trapMap = new Map<string, { attempts: number; errors: number; concepts: string[]; drills: string[] }>();

  for (const drill of allDrills) {
    const trap = drill.weaknessMetadata?.trapCategory || 'general_recall';
    const card = cards[drill.id];

    if (!trapMap.has(trap)) {
      trapMap.set(trap, { attempts: 0, errors: 0, concepts: [], drills: [] });
    }

    const tData = trapMap.get(trap)!;
    tData.drills.push(drill.id);
    if (drill.weaknessMetadata?.testedConceptKey && !tData.concepts.includes(drill.weaknessMetadata.testedConceptKey)) {
      tData.concepts.push(drill.weaknessMetadata.testedConceptKey);
    }

    if (card && card.history.length > 0) {
      tData.attempts += card.history.length;
      tData.errors += card.history.filter((h) => !h.isCorrect).length;
    }
  }

  const trapList = Array.from(trapMap.entries()).map(([trapCategory, data]) => {
    const errorRate = data.attempts > 0 ? (data.errors / data.attempts) * 100 : 0;
    return {
      trapCategory,
      ...data,
      errorRate: +errorRate.toFixed(1)
    };
  }).sort((a, b) => b.errorRate - a.errorRate || b.errors - a.errors);

  const totalErrors = weaknessStats.reduce((acc, s) => acc + s.errorsCount, 0);

  const handleLaunchAllRemediation = () => {
    soundFx.playKeyClick();
    startWeaknessRemediation();
  };

  const handleLaunchTrapRemediation = (trap: string) => {
    soundFx.playKeyClick();
    startWeaknessRemediation(trap);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in-up pb-16">
      {/* Hero Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-rose-950/40 to-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-rose-950 text-rose-300 border border-rose-800">
                Examiner Trap Pattern Radar
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-950 text-amber-300 border border-amber-800">
                {totalErrors} Historical Mistakes Logged
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              Weakness Index & Trap Analysis
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Identify systemic knowledge gaps, boundary confusion in +89/+90 rules, and constitutional
              exceptions before the real exam.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={handleLaunchAllRemediation}
              className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-500 hover:to-red-400 text-white font-bold text-sm shadow-glow-rose transition-all transform hover:scale-[1.02]"
            >
              <Target className="w-4 h-4" />
              <span>Launch Targeted Remediation</span>
            </button>
          </div>
        </div>
      </div>

      {/* Trap Categories Radar Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-rose-400" />
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
              Trap Pattern Susceptibility Breakdown
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Ranked by Error Rate
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {trapList.map((trap) => {
            const hasData = trap.attempts > 0;

            return (
              <div
                key={trap.trapCategory}
                className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/90 hover:border-rose-900/60 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950 text-rose-400 border border-rose-900/60 uppercase tracking-wider">
                      {trap.trapCategory.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-400">
                      {trap.drills.length} Drills
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-100 capitalize">
                    {trap.trapCategory.replace(/_/g, ' ')}
                  </h4>

                  <div className="text-xs text-slate-400 space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span>Error Rate:</span>
                      <strong className={`font-mono ${trap.errorRate > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {hasData ? `${trap.errorRate}%` : 'Not drilled yet'}
                      </strong>
                    </div>

                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-rose-500 h-full rounded-full transition-all"
                        style={{ width: `${hasData ? trap.errorRate : 0}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-2 text-[11px] text-slate-500 font-mono">
                    Concepts: {trap.concepts.slice(0, 2).join(', ')}
                    {trap.concepts.length > 2 && ` +${trap.concepts.length - 2} more`}
                  </div>
                </div>

                <button
                  onClick={() => handleLaunchTrapRemediation(trap.trapCategory)}
                  className="w-full py-2 px-3 rounded-xl bg-slate-950 hover:bg-rose-950/60 border border-slate-800 hover:border-rose-800/60 text-slate-300 hover:text-rose-300 text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                >
                  <Zap className="w-3.5 h-3.5 text-rose-400" />
                  <span>Drill This Trap Type</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Granular Concept Key Mistakes Table */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
              Tested Concept Key Mistake Log
            </h4>
          </div>
          <span className="text-xs text-slate-500 font-mono">High-Yield Tested Articles</span>
        </div>

        <div className="space-y-2">
          {weaknessStats.slice(0, 12).map((stat, idx) => {
            const errorRate = stat.attemptsCount > 0 ? ((stat.errorsCount / stat.attemptsCount) * 100).toFixed(0) : '0';

            return (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-mono">
                    <strong className="text-slate-200 font-bold">{stat.testedConceptKey}</strong>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-900 text-slate-400 border border-slate-800">
                      Trap: {stat.trapCategory}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Weight: {stat.repetitionWeight}x • Last Attempted: {stat.lastAttemptDate ? new Date(stat.lastAttemptDate).toLocaleDateString() : 'Never'}
                  </span>
                </div>

                <div className="flex items-center gap-4 font-mono">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 block">Errors / Attempts</span>
                    <span className="font-bold text-slate-300">{stat.errorsCount} / {stat.attemptsCount}</span>
                  </div>

                  <div className="text-right min-w-[60px]">
                    <span className="text-[10px] text-slate-500 block">Error Rate</span>
                    <span className={`font-bold ${+errorRate > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {errorRate}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
