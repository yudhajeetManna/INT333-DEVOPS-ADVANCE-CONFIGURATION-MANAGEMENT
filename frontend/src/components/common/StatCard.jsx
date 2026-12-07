import React from 'react';
import { ArrowUpRight, TrendingUp } from 'lucide-react';

export const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  accentColor = 'blue',
  status,
  trend,
  isDemo = false,
  onClick,
}) => {
  const accentTopGlow = {
    blue: 'from-blue-500/40 via-blue-500/10 to-transparent border-t-blue-500',
    cyan: 'from-cyan-400/40 via-cyan-400/10 to-transparent border-t-cyan-400',
    green: 'from-emerald-500/40 via-emerald-500/10 to-transparent border-t-emerald-400',
    red: 'from-rose-500/40 via-rose-500/10 to-transparent border-t-rose-500',
    amber: 'from-amber-500/40 via-amber-500/10 to-transparent border-t-amber-400',
    purple: 'from-purple-500/40 via-purple-500/10 to-transparent border-t-purple-400',
  }[accentColor] || 'from-blue-500/40 via-blue-500/10 to-transparent border-t-blue-500';

  const iconBg = {
    blue: 'bg-blue-500/15 text-blue-400 border-blue-500/30 group-hover:shadow-[0_0_15px_rgba(59,130,246,0.35)]',
    cyan: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30 group-hover:shadow-[0_0_15px_rgba(0,210,255,0.35)]',
    green: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 group-hover:shadow-[0_0_15px_rgba(16,185,129,0.35)]',
    red: 'bg-rose-500/15 text-rose-400 border-rose-500/30 group-hover:shadow-[0_0_15px_rgba(239,68,68,0.35)]',
    amber: 'bg-amber-500/15 text-amber-400 border-amber-500/30 group-hover:shadow-[0_0_15px_rgba(245,158,11,0.35)]',
    purple: 'bg-purple-500/15 text-purple-400 border-purple-500/30 group-hover:shadow-[0_0_15px_rgba(139,92,246,0.35)]',
  }[accentColor] || 'bg-blue-500/15 text-blue-400 border-blue-500/30';

  return (
    <div
      onClick={onClick}
      className={`group relative overflow-hidden rounded-xl bg-gradient-to-b from-charcoal-850/90 to-charcoal-900/95 border border-charcoal-750/70 border-t-2 shadow-card backdrop-blur-md p-5 transition-all duration-300 hover:-translate-y-1 hover:border-charcoal-600 hover:shadow-2xl ${accentTopGlow} ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      {/* Top subtle light flare */}
      <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${accentTopGlow}`} />

      {isDemo && (
        <span className="absolute top-2.5 right-2.5 px-1.5 py-0.5 text-[9px] font-mono tracking-wider uppercase bg-amber-500/15 text-amber-300 border border-amber-500/30 rounded-full font-semibold">
          DEMO
        </span>
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5 flex-1 min-w-0">
          <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            {title}
          </p>

          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl font-bold font-mono tracking-tight text-white drop-shadow-sm truncate">
              {value}
            </h3>
            {status && (
              <span className="text-[11px] font-mono font-medium text-slate-400">
                {status}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 pt-0.5">
            {trend && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-mono text-emerald-400 font-semibold">
                <TrendingUp className="w-3 h-3" />
                {trend}
              </span>
            )}
            {subtitle && (
              <p className="text-xs text-slate-400 truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {Icon && (
          <div
            className={`p-3 rounded-xl border transition-all duration-300 shrink-0 ${iconBg}`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {onClick && (
        <div className="mt-3 pt-2.5 border-t border-charcoal-800 flex items-center justify-between text-[10px] font-mono text-slate-500 group-hover:text-cyan-400 transition-colors">
          <span>Inspect view</span>
          <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </div>
      )}
    </div>
  );
};
