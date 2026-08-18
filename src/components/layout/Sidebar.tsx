import React from 'react';
import {
  Compass,
  BookOpen,
  Zap,
  Clock,
  ShieldAlert,
  Target,
  Calculator
} from 'lucide-react';
import { usePolityStore } from '../../store/usePolityStore';

import { ActiveTab } from '../../types/polity';
import { soundFx } from '../../lib/sound';

interface TabItem {
  id: ActiveTab;
  label: string;
  sublabel: string;
  icon: React.ElementType;
  badge?: string | number;
  shortcut: string;
}

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, getDueCardsCount, getWeaknessStats, getCampaignTotalStars } = usePolityStore();

  const dueCount = getDueCardsCount();
  const weaknessCount = getWeaknessStats().filter(w => w.errorsCount > 0).length;
  const totalStars = getCampaignTotalStars();

  const tabs: TabItem[] = [
    {
      id: 'campaign',
      label: 'Campaign Quest',
      sublabel: 'Candy Crush Style Map',
      icon: Compass,
      badge: totalStars > 0 ? `${totalStars} ⭐` : undefined,
      shortcut: 'Alt+0'
    },
    {
      id: 'explore',
      label: 'Concept Explorer',
      sublabel: 'Part VI Micro-Chunks',
      icon: BookOpen,
      shortcut: 'Alt+1'
    },

    {
      id: 'drill',
      label: 'Recall Arena',
      sublabel: '4-Angle Multi-Drill',
      icon: Zap,
      shortcut: 'Alt+2'
    },
    {
      id: 'srs',
      label: 'SRS Queue',
      sublabel: 'SuperMemo SM-2',
      icon: Clock,
      badge: dueCount > 0 ? dueCount : undefined,
      shortcut: 'Alt+3'
    },
    {
      id: 'weakness',
      label: 'Weakness Radar',
      sublabel: 'Trap Pattern Index',
      icon: ShieldAlert,
      badge: weaknessCount > 0 ? `${weaknessCount} traps` : undefined,
      shortcut: 'Alt+4'
    },
    {
      id: 'blitz',
      label: 'Exam Blitz',
      sublabel: 'Timed Mock Simulation',
      icon: Target,
      shortcut: 'Alt+5'
    },
    {
      id: 'calculator',
      label: '+89/+90 Rule Hub',
      sublabel: 'Article Mapping Tool',
      icon: Calculator,
      shortcut: 'Alt+6'
    }
  ];

  return (
    <nav className="w-full bg-slate-950/60 border-b border-slate-800/80 px-2 lg:px-8 py-2 sticky top-[57px] z-30 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex items-center justify-start sm:justify-center overflow-x-auto no-scrollbar gap-1.5 sm:gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => {
                soundFx.playKeyClick();
                setActiveTab(tab.id);
              }}
              className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all select-none relative ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-glow-cyan'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
              <div className="flex flex-col text-left">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold">{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                        tab.id === 'srs'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </div>
              </div>
              <kbd className="hidden xl:inline-flex text-[9px] font-mono text-slate-500 ml-1 opacity-70">
                {tab.shortcut}
              </kbd>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
