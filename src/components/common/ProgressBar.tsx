import React from 'react';

interface ProgressBarProps {
  value: number; // 0 to 100
  label?: string;
  sublabel?: string;
  color?: 'cyan' | 'emerald' | 'amber' | 'rose' | 'indigo';
  height?: 'sm' | 'md' | 'lg';
  showPercentage?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  label,
  sublabel,
  color = 'cyan',
  height = 'md',
  showPercentage = true,
}) => {
  const clampedValue = Math.min(100, Math.max(0, value));

  const colorStyles = {
    cyan: 'from-cyan-500 to-sky-400 shadow-glow-cyan',
    emerald: 'from-emerald-500 to-teal-400 shadow-glow-emerald',
    amber: 'from-amber-500 to-yellow-400 shadow-glow-gold',
    rose: 'from-rose-500 to-red-400 shadow-glow-rose',
    indigo: 'from-indigo-500 to-purple-400',
  };

  const heightStyles = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  return (
    <div className="w-full space-y-1.5">
      {(label || showPercentage) && (
        <div className="flex items-center justify-between text-xs">
          {label && <span className="text-slate-300 font-medium">{label}</span>}
          {sublabel && <span className="text-slate-400">{sublabel}</span>}
          {showPercentage && !sublabel && (
            <span className="text-slate-400 font-mono font-semibold">{clampedValue.toFixed(0)}%</span>
          )}
        </div>
      )}
      <div className={`w-full bg-slate-800/80 rounded-full overflow-hidden p-0.5 border border-slate-700/50 ${heightStyles[height]}`}>
        <div
          className={`h-full rounded-full bg-gradient-to-r ${colorStyles[color]} transition-all duration-500 ease-out`}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
    </div>
  );
};
