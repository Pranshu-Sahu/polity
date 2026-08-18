import React from 'react';
import { X, Keyboard, Zap, Navigation, Clock, Volume2 } from 'lucide-react';
import { usePolityStore } from '../../store/usePolityStore';

export const ShortcutsModal: React.FC = () => {
  const { isShortcutsOpen, setShortcutsOpen } = usePolityStore();

  if (!isShortcutsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in-up">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative text-slate-100 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-950/60 border border-cyan-800/60 text-cyan-400">
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">Keyboard Shortcuts Master Reference</h2>
              <p className="text-xs text-slate-400">Ultra-fast navigation designed for distraction-free recall</p>
            </div>
          </div>
          <button
            onClick={() => setShortcutsOpen(false)}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shortcut Groups */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Recall Arena Shortcuts */}
          <div className="bg-slate-950/60 rounded-xl p-4 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-cyan-400 border-b border-slate-800 pb-2">
              <Zap className="w-4 h-4" />
              <span>Drill & Recall Arena</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Select Option 1 / 2 / 3 / 4</span>
                <div className="flex gap-1">
                  <kbd className="kbd-badge">1</kbd>
                  <kbd className="kbd-badge">2</kbd>
                  <kbd className="kbd-badge">3</kbd>
                  <kbd className="kbd-badge">4</kbd>
                  <span className="text-slate-500">or</span>
                  <kbd className="kbd-badge">A</kbd>
                  <kbd className="kbd-badge">B</kbd>
                  <kbd className="kbd-badge">C</kbd>
                  <kbd className="kbd-badge">D</kbd>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Submit Answer / Next Question</span>
                <div className="flex gap-1">
                  <kbd className="kbd-badge">Space</kbd>
                  <span className="text-slate-500">/</span>
                  <kbd className="kbd-badge">Enter</kbd>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Toggle Distractor Teardown</span>
                <kbd className="kbd-badge">E</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">High-Yield Fact Hint</span>
                <kbd className="kbd-badge">H</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Toggle Bookmark / Flag</span>
                <kbd className="kbd-badge">F</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Next / Previous Question</span>
                <div className="flex gap-1">
                  <kbd className="kbd-badge">←</kbd>
                  <kbd className="kbd-badge">→</kbd>
                  <span className="text-slate-500">or</span>
                  <kbd className="kbd-badge">J</kbd>
                  <kbd className="kbd-badge">K</kbd>
                </div>
              </div>
            </div>
          </div>

          {/* Spaced Repetition SRS Ratings */}
          <div className="bg-slate-950/60 rounded-xl p-4 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-emerald-400 border-b border-slate-800 pb-2">
              <Clock className="w-4 h-4" />
              <span>SM-2 Spaced Repetition Ratings</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-rose-400 font-medium">[1] Again (Complete blackout)</span>
                <kbd className="kbd-badge text-rose-400 border-rose-800">1</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-amber-400 font-medium">[2] Hard (Hesitant recall)</span>
                <kbd className="kbd-badge text-amber-400 border-amber-800">2</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sky-400 font-medium">[3] Good (Normal recall)</span>
                <kbd className="kbd-badge text-sky-400 border-sky-800">3</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-emerald-400 font-medium">[4] Easy (Instant recall)</span>
                <kbd className="kbd-badge text-emerald-400 border-emerald-800">4</kbd>
              </div>
            </div>
          </div>

          {/* Module Navigation */}
          <div className="bg-slate-950/60 rounded-xl p-4 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-indigo-400 border-b border-slate-800 pb-2">
              <Navigation className="w-4 h-4" />
              <span>Module Navigation</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Concept Explorer</span>
                <kbd className="kbd-badge">Alt + 1</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Drill & Recall Arena</span>
                <kbd className="kbd-badge">Alt + 2</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">SRS Queue Review</span>
                <kbd className="kbd-badge">Alt + 3</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Weakness Radar</span>
                <kbd className="kbd-badge">Alt + 4</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Exam Blitz Simulation</span>
                <kbd className="kbd-badge">Alt + 5</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">+89/+90 Rule & Articles</span>
                <kbd className="kbd-badge">Alt + 6</kbd>
              </div>
            </div>
          </div>

          {/* Global System Controls */}
          <div className="bg-slate-950/60 rounded-xl p-4 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-amber-400 border-b border-slate-800 pb-2">
              <Volume2 className="w-4 h-4" />
              <span>System Controls</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Toggle Audio Mute / Unmute</span>
                <kbd className="kbd-badge">M</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Open This Help Modal</span>
                <kbd className="kbd-badge">?</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Close Modal / Dismiss</span>
                <kbd className="kbd-badge">Esc</kbd>
              </div>
            </div>
          </div>
        </div>

        {/* Footer tip */}
        <div className="mt-5 pt-3 border-t border-slate-800 text-center text-[11px] text-slate-500">
          Tip: You can use pure keyboard controls throughout your entire recall session without touching the mouse.
        </div>
      </div>
    </div>
  );
};
