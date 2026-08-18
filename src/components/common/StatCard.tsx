import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  subvalue?: string;
  icon: React.ElementType;
  color?: 'cyan' | 'emerald' | 'amber' | 'rose' | 'indigo';
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subvalue,
  icon: Icon,
  color = 'cyan',
  onClick,
}) => {
  const colorStyles = {
    cyan: {
      bg: 'bg-cyan-950/30 border-cyan-800/40 text-cyan-400',
      iconBg: 'bg-cyan-900/40 text-cyan-300',
      glow: 'hover:border-cyan-500/50 hover:shadow-glow-cyan',
    },
    emerald: {
      bg: 'bg-emerald-950/30 border-emerald-800/40 text-emerald-400',
      iconBg: 'bg-emerald-900/40 text-emerald-300',
      glow: 'hover:border-emerald-500/50 hover:shadow-glow-emerald',
    },
    amber: {
      bg: 'bg-amber-950/30 border-amber-800/40 text-amber-400',
      iconBg: 'bg-amber-900/40 text-amber-300',
      glow: 'hover:border-amber-500/50 hover:shadow-glow-gold',
    },
    rose: {
      bg: 'bg-rose-950/30 border-rose-800/40 text-rose-400',
      iconBg: 'bg-rose-900/40 text-rose-300',
      glow: 'hover:border-rose-500/50 hover:shadow-glow-rose',
    },
    indigo: {
      bg: 'bg-indigo-950/30 border-indigo-800/40 text-indigo-400',
      iconBg: 'bg-indigo-900/40 text-indigo-300',
      glow: 'hover:border-indigo-500/50',
    },
  };

  const current = colorStyles[color];

  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-xl border ${current.bg} ${current.glow} transition-all relative overflow-hidden backdrop-blur-sm ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <div className={`p-2 rounded-lg ${current.iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-2xl font-extrabold text-slate-100 font-mono tracking-tight">
          {value}
        </span>
        {subvalue && <span className="text-xs text-slate-400">{subvalue}</span>}
      </div>
    </div>
  );
};
