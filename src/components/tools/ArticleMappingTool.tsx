import React, { useState } from 'react';
import {
  Calculator,
  Search
} from 'lucide-react';
import { soundFx } from '../../lib/sound';

interface ArticlePair {
  unionArt: number;
  unionTitle: string;
  rule: '+89' | '+90';
  stateArt: number;
  stateTitle: string;
  notes: string;
}

const COMMON_MAPPINGS: ArticlePair[] = [
  { unionArt: 72, unionTitle: "President's Pardoning Power", rule: '+89', stateArt: 161, stateTitle: "Governor's Pardoning Power", notes: "Governor cannot pardon death sentences or court-martial sentences." },
  { unionArt: 74, unionTitle: "Council of Ministers to aid and advise President", rule: '+89', stateArt: 163, stateTitle: "Council of Ministers to aid and advise Governor", notes: "Governor has wider constitutional discretion under Art 163(2)." },
  { unionArt: 75, unionTitle: "Appointment of Prime Minister and Ministers", rule: '+89', stateArt: 164, stateTitle: "Appointment of Chief Minister and Ministers", notes: "Ministers hold office during pleasure of Governor (15% limit via 91st CAA)." },
  { unionArt: 76, unionTitle: "Attorney-General for India", rule: '+89', stateArt: 165, stateTitle: "Advocate-General for the State", notes: "Advocate General must be qualified to be a High Court Judge." },
  { unionArt: 79, unionTitle: "Constitution of Parliament", rule: '+89', stateArt: 168, stateTitle: "Constitution of Legislatures in States", notes: "Only 6 states currently have bicameral legislatures." },
  { unionArt: 80, unionTitle: "Composition of Council of States (Rajya Sabha)", rule: '+89', stateArt: 169, stateTitle: "Abolition or creation of Legislative Councils", notes: "Requires Special Majority under Art 368 in Assembly + Simple Majority in Parliament." },
  { unionArt: 81, unionTitle: "Composition of House of the People (Lok Sabha)", rule: '+89', stateArt: 170, stateTitle: "Composition of Legislative Assemblies", notes: "Strength: Max 500, Min 60 (exceptions: Sikkim 32, Goa 40, Mizoram 40)." },
  { unionArt: 85, unionTitle: "Sessions of Parliament, prorogation and dissolution", rule: '+89', stateArt: 174, stateTitle: "Sessions of the State Legislature, prorogation and dissolution", notes: "Max gap between two sessions cannot exceed 6 months." },
  { unionArt: 89, unionTitle: "Chairman and Deputy Chairman of Rajya Sabha", rule: '+89', stateArt: 178, stateTitle: "Speaker and Deputy Speaker of Legislative Assembly", notes: "Elected from among the members of the House." },
  { unionArt: 100, unionTitle: "Voting in Houses, power of Houses to act & Quorum", rule: '+89', stateArt: 189, stateTitle: "Voting in Houses & Quorum for State Legislature", notes: "Quorum is 10 members or 1/10th of total strength, whichever is greater." },
  { unionArt: 102, unionTitle: "Disqualifications for membership of Parliament", rule: '+89', stateArt: 191, stateTitle: "Disqualifications for membership of State Legislature", notes: "Governor decides on ECI advice (Art 192). Defection decided by Speaker." },
  { unionArt: 105, unionTitle: "Powers, privileges of Parliament and its Members", rule: '+89', stateArt: 194, stateTitle: "Powers, privileges of State Legislatures and Members", notes: "Freedom of speech in legislature, immunity from court proceedings." },
  { unionArt: 110, unionTitle: "Definition of 'Money Bills' in Parliament", rule: '+89', stateArt: 199, stateTitle: "Definition of 'Money Bills' in State Legislature", notes: "Speaker of Assembly has final authority to certify Money Bill." },
  { unionArt: 112, unionTitle: "Annual Financial Statement (Union Budget)", rule: '+90', stateArt: 202, stateTitle: "Annual Financial Statement (State Budget)", notes: "+90 rule starts from Article 112!" },
  { unionArt: 113, unionTitle: "Procedure in Parliament with respect to estimates", rule: '+90', stateArt: 203, stateTitle: "Procedure in Legislature with respect to estimates", notes: "Demands for grants can only be made on Governor's recommendation." },
  { unionArt: 114, unionTitle: "Appropriation Bills in Parliament", rule: '+90', stateArt: 204, stateTitle: "Appropriation Bills in State Legislature", notes: "No money withdrawn from Consolidated Fund without Appropriation Act." },
  { unionArt: 116, unionTitle: "Votes on account, votes of credit and exceptional grants", rule: '+90', stateArt: 206, stateTitle: "Votes on account, votes of credit and exceptional grants", notes: "Advance grant to cover expenditure pending budget passage." },
  { unionArt: 117, unionTitle: "Special provisions as to Financial Bills", rule: '+90', stateArt: 207, stateTitle: "Special provisions as to Financial Bills in State", notes: "Requires prior recommendation of the Governor." },
  { unionArt: 123, unionTitle: "Power of President to promulgate Ordinances", rule: '+90', stateArt: 213, stateTitle: "Power of Governor to promulgate Ordinances", notes: "Ordinance expires 6 weeks from reassembly of legislature." },
];

export const ArticleMappingTool: React.FC = () => {
  const [inputUnionArt, setInputUnionArt] = useState<string>('79');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const artNum = parseInt(inputUnionArt, 10);
  let ruleType: '+89' | '+90' | 'invalid' = 'invalid';
  let computedStateArt: number | null = null;
  let explanation = '';

  if (!isNaN(artNum)) {
    if (artNum >= 72 && artNum <= 111) {
      ruleType = '+89';
      computedStateArt = artNum + 89;
      explanation = `Article ${artNum} falls in the Executive & Legislative range (Arts 72–111). Applying +89 yields State Article ${computedStateArt}.`;
    } else if (artNum >= 112 && artNum <= 123) {
      ruleType = '+90';
      computedStateArt = artNum + 90;
      explanation = `Article ${artNum} falls in the Financial Procedure & Ordinance range (Arts 112–123). Applying +90 yields State Article ${computedStateArt}.`;
    } else {
      ruleType = 'invalid';
      explanation = 'The +89 / +90 mathematical mapping specifically applies to Union Articles 72 through 123.';
    }
  }

  // Find if exact matching pair exists in common mappings
  const matchedPair = COMMON_MAPPINGS.find((p) => p.unionArt === artNum);

  const filteredPairs = COMMON_MAPPINGS.filter(
    (p) =>
      p.unionTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.stateTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.unionArt.toString().includes(searchQuery) ||
      p.stateArt.toString().includes(searchQuery) ||
      p.notes.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in-up pb-16">
      {/* Hero */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-sky-950/40 to-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-3 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-800">
              Exam Mnemonic Engine
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-indigo-950 text-indigo-300 border border-indigo-800">
              Union (Part V) ➔ State (Part VI)
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
            Interactive +89 / +90 Rule Calculator & Reference Hub
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Eliminate confusion between Central and State constitutional articles. Learn the mathematical
            cut-off boundary that competitive exam question-setters frequently exploit.
          </p>
        </div>
      </div>

      {/* Interactive Calculator Box */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-6 backdrop-blur-md">
        <div className="flex items-center gap-2 font-bold text-slate-200 uppercase tracking-wider text-xs sm:text-sm">
          <Calculator className="w-5 h-5 text-cyan-400" />
          <span>Instant Mathematical Statute Mapper</span>
        </div>

        {/* Input & Output Formula Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          {/* Union Input */}
          <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <label className="text-xs font-bold text-sky-400 uppercase tracking-wider block">
              Union Article (Part V)
            </label>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm text-slate-500 font-bold">Art.</span>
              <input
                type="number"
                min="72"
                max="123"
                value={inputUnionArt}
                onChange={(e) => setInputUnionArt(e.target.value)}
                className="w-full bg-transparent font-mono text-2xl font-extrabold text-slate-100 outline-none border-b border-slate-700 focus:border-cyan-400 transition-colors"
                placeholder="79"
              />
            </div>
            <span className="text-[11px] text-slate-400 block truncate">
              {matchedPair ? matchedPair.unionTitle : 'Union Statute'}
            </span>
          </div>

          {/* Operator */}
          <div className="flex flex-col items-center justify-center p-3 text-center space-y-1">
            <div
              className={`px-4 py-2 rounded-2xl font-mono text-lg font-extrabold border ${
                ruleType === '+89'
                  ? 'bg-cyan-950 text-cyan-300 border-cyan-700 shadow-glow-cyan'
                  : ruleType === '+90'
                  ? 'bg-amber-950 text-amber-300 border-amber-700 shadow-glow-gold'
                  : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
            >
              {ruleType !== 'invalid' ? `Rule: ${ruleType}` : 'Range: 72–123'}
            </div>
            <span className="text-[10px] text-slate-400 font-mono">
              {ruleType === '+89' ? 'Applied for Arts 72–111' : ruleType === '+90' ? 'Applied for Arts 112–123' : 'Outside rule range'}
            </span>
          </div>

          {/* State Output */}
          <div
            className={`p-5 rounded-2xl border space-y-2 ${
              computedStateArt
                ? 'bg-indigo-950/30 border-indigo-800/80 shadow-glow-cyan'
                : 'bg-slate-950 border-slate-800'
            }`}
          >
            <label className="text-xs font-bold text-indigo-400 uppercase tracking-wider block">
              State Article (Part VI)
            </label>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm text-slate-500 font-bold">Art.</span>
              <span className="font-mono text-2xl font-extrabold text-indigo-300">
                {computedStateArt ?? '—'}
              </span>
            </div>
            <span className="text-[11px] text-slate-400 block truncate">
              {matchedPair ? matchedPair.stateTitle : computedStateArt ? 'State Statute Provision' : 'Invalid Range'}
            </span>
          </div>
        </div>

        {/* Dynamic Explanation Note */}
        <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
          <strong className="text-cyan-400 font-mono">Boundary Logic: </strong>
          {explanation}
        </div>

        {/* Quick Click Shortcut Badges */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Frequently Tested Quick Select:
          </span>
          <div className="flex flex-wrap gap-2">
            {[72, 74, 76, 79, 81, 100, 110, 112, 123].map((art) => (
              <button
                key={art}
                onClick={() => {
                  soundFx.playKeyClick();
                  setInputUnionArt(art.toString());
                }}
                className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold border transition-colors ${
                  inputUnionArt === art.toString()
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-cyan-700'
                }`}
              >
                Art. {art}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Complete Mappings Directory */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
              Comprehensive Union ➔ State Statute Directory ({filteredPairs.length} Mappings)
            </h3>
            <p className="text-xs text-slate-400">Complete mapped catalogue of Parts V and VI</p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search statutes, quorum, budget..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder:text-slate-500 outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div className="space-y-3">
          {filteredPairs.map((pair, index) => (
            <div
              key={index}
              className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition-all space-y-2.5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                {/* Union Provision */}
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-sky-950 text-sky-400 border border-sky-800">
                    Art. {pair.unionArt} (Union)
                  </span>
                  <span className="text-xs font-bold text-slate-200">{pair.unionTitle}</span>
                </div>

                {/* Math Badge */}
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold self-start sm:self-auto ${
                    pair.rule === '+89'
                      ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                      : 'bg-amber-950 text-amber-300 border border-amber-800'
                  }`}
                >
                  {pair.rule}
                </span>

                {/* State Provision */}
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-indigo-950 text-indigo-300 border border-indigo-800">
                    Art. {pair.stateArt} (State)
                  </span>
                  <span className="text-xs font-bold text-slate-200">{pair.stateTitle}</span>
                </div>
              </div>

              {/* Legal Notes & Exam Trap Insight */}
              <div className="text-xs text-slate-400 flex items-start gap-2 pt-1 font-sans">
                <span className="text-amber-400 font-bold flex-shrink-0">Exam Key:</span>
                <span>{pair.notes}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
