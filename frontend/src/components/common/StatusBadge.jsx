import React from 'react';

export const StatusBadge = ({ status, size = 'sm', pulse = false }) => {
  const norm = String(status || 'UNKNOWN').toUpperCase();

  let colorClasses = 'bg-slate-900/90 text-slate-300 border-slate-700/80';
  let dotColor = 'bg-slate-400';
  let glowColor = '';

  if (['UP', 'OK', 'HEALTHY', 'RUNNING', 'SUCCESS', 'PASSED', 'IN_SYNC', 'APPLIED', 'RECOVERED', 'OPTIMAL', 'READY', 'INSTALLED'].includes(norm)) {
    colorClasses = 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40 shadow-glow-green';
    dotColor = 'bg-emerald-400';
    glowColor = 'shadow-[0_0_8px_rgba(16,185,129,0.5)]';
  } else if (['CRITICAL', 'DOWN', 'FAILED', 'HARD CRITICAL', 'ERROR', 'PURGED'].includes(norm)) {
    colorClasses = 'bg-rose-950/70 text-rose-300 border-rose-500/40 shadow-glow-red';
    dotColor = 'bg-rose-400';
    glowColor = 'shadow-[0_0_8px_rgba(239,68,68,0.5)]';
  } else if (['WARNING', 'SOFT WARNING', 'OUT_OF_SYNC', 'DRIFT_DETECTED', 'DEGRADED', 'RESTART_NGINX', 'PERMISSIONS_DRIFT'].includes(norm)) {
    colorClasses = 'bg-amber-950/70 text-amber-300 border-amber-500/40 shadow-glow-amber';
    dotColor = 'bg-amber-400';
    glowColor = 'shadow-[0_0_8px_rgba(245,158,11,0.5)]';
  } else if (['CHECKING', 'IN_PROGRESS', 'PENDING', 'ACTIVE'].includes(norm)) {
    colorClasses = 'bg-cyan-950/70 text-cyan-300 border-cyan-500/40 shadow-glow-cyan';
    dotColor = 'bg-cyan-400';
    glowColor = 'shadow-[0_0_8px_rgba(0,210,255,0.5)]';
  }

  const sizeClasses = {
    xs: 'px-1.5 py-0.5 text-[9px] font-mono tracking-wider',
    sm: 'px-2.5 py-0.5 text-[11px] font-mono font-medium tracking-wide',
    md: 'px-3 py-1 text-xs font-mono font-semibold tracking-wide',
    lg: 'px-4 py-1.5 text-sm font-mono font-bold tracking-wide',
  }[size] || 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${sizeClasses} ${colorClasses} backdrop-blur-md transition-all duration-200 select-none`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${dotColor} ${glowColor} ${
          pulse ? 'animate-ping' : ''
        }`}
      />
      {norm}
    </span>
  );
};
