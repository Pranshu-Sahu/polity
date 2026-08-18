import React from 'react';
import {
  Flame,
  Volume2,
  VolumeX,
  Keyboard,
  Sun,
  Moon,
  Sparkles,
  RotateCcw,
  Star
} from 'lucide-react';
import { usePolityStore } from '../../store/usePolityStore';
import { soundFx } from '../../lib/sound';

export const Navbar: React.FC = () => {
  const {
    stats,
    isSoundMuted,
    toggleSound,
    theme,
    setTheme,
    setShortcutsOpen,
    getDueCardsCount,
    getCampaignTotalStars,
    setActiveTab,
    resetAllData
  } = usePolityStore();

  const dueCount = getDueCardsCount();
  const totalStars = getCampaignTotalStars();


  const handleThemeCycle = () => {
    soundFx.playKeyClick();
    if (theme === 'dark') setTheme('slate');
    else if (theme === 'slate') setTheme('sepia');
    else if (theme === 'sepia') setTheme('light');
    else setTheme('dark');
  };

  const handleReset = () => {
    if (window.confirm('Reset all SRS spaced repetition history and drill statistics?')) {
      resetAllData();
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md px-4 lg:px-8 py-2.5 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand & Tagline */}
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => {
            soundFx.playKeyClick();
            setActiveTab('explore');
          }}
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-sky-500 to-indigo-500 flex items-center justify-center shadow-glow-cyan text-white font-bold font-mono text-lg tracking-wider group-hover:scale-105 transition-transform">
            PR
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-base lg:text-lg tracking-tight bg-gradient-to-r from-slate-100 via-sky-100 to-cyan-400 bg-clip-text text-transparent">
                PolityRecall Engine
              </h1>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-cyan-950/80 text-cyan-400 border border-cyan-800/60 uppercase tracking-wider">
                Part VI & State Polity
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium hidden md:block">
              SuperMemo SM-2 • 4-Angle Drills • Distractor Teardowns
            </p>
          </div>
        </div>

        {/* Action Badges & Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Campaign Stars Badge */}
          <button
            onClick={() => {
              soundFx.playKeyClick();
              setActiveTab('campaign');
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-950/40 text-amber-300 border border-amber-500/40 hover:bg-amber-900/40 shadow-inner transition-all text-xs font-semibold"
            title="Campaign Quest Stars"
          >
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span>{totalStars} ⭐</span>
          </button>

          {/* Daily Streak */}
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-amber-900/40 text-amber-400 text-xs font-semibold shadow-inner"
            title={`Study Streak: ${stats.currentStreakDays} days active!`}
          >
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500 animate-pulse" />
            <span>{stats.currentStreakDays}d</span>
          </div>


          {/* Daily Goal Badge */}
          <div
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-300 text-xs font-medium"
            title={`Daily Goal: ${stats.todayCompletedCount} / ${stats.dailyGoal} drills today`}
          >
            <span className="text-slate-400">Goal:</span>
            <span className="font-mono font-bold text-sky-400">
              {stats.todayCompletedCount}/{stats.dailyGoal}
            </span>
          </div>

          {/* SRS Due Badge */}
          <button
            onClick={() => {
              soundFx.playKeyClick();
              setActiveTab('srs');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              dueCount > 0
                ? 'bg-rose-950/40 text-rose-300 border-rose-800/60 shadow-glow-rose hover:bg-rose-900/40'
                : 'bg-emerald-950/30 text-emerald-300 border-emerald-800/40 hover:bg-emerald-900/30'
            }`}
            title="Spaced Repetition Cards Due"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{dueCount} Due</span>
          </button>

          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            className={`p-2 rounded-lg border transition-colors ${
              isSoundMuted
                ? 'text-slate-500 border-slate-800 bg-slate-900 hover:text-slate-300'
                : 'text-cyan-400 border-cyan-800/50 bg-cyan-950/30 hover:bg-cyan-900/40'
            }`}
            title={isSoundMuted ? 'Unmute Audio (Press M)' : 'Mute Audio (Press M)'}
          >
            {isSoundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Theme Switcher */}
          <button
            onClick={handleThemeCycle}
            className="p-2 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-amber-400 hover:border-slate-700 transition-colors"
            title={`Current Theme: ${theme.toUpperCase()} (Click to cycle)`}
          >
            {theme === 'light' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Keyboard Shortcuts Trigger */}
          <button
            onClick={() => {
              soundFx.playKeyClick();
              setShortcutsOpen(true);
            }}
            className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-colors text-xs font-mono"
            title="Keyboard Shortcuts Cheat Sheet (Press ?)"
          >
            <Keyboard className="w-3.5 h-3.5" />
            <kbd className="kbd-badge">?</kbd>
          </button>

          {/* Reset SRS Data */}
          <button
            onClick={handleReset}
            className="p-2 rounded-lg border border-slate-800 bg-slate-900 text-slate-500 hover:text-rose-400 hover:border-rose-900/60 transition-colors"
            title="Reset All Progress & SRS Data"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
