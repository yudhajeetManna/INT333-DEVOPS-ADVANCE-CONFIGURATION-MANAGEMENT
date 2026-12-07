import React, { useState, useEffect } from 'react';
import {
  Menu,
  RefreshCw,
  Play,
  Wifi,
  WifiOff,
  AlertOctagon,
  Clock,
  ShieldCheck,
  Bell,
  Activity,
  Terminal,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Header = ({ onOpenMobileSidebar, onOpenRecoveryModal }) => {
  const {
    activeTab,
    connectionStatus,
    isDemoMode,
    refreshData,
    isLoading,
    lastUpdated,
  } = useApp();

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const titles = {
    overview: { title: 'System Overview & Control', sub: 'Executive health telemetry, service uptime curves & live incident metrics' },
    infrastructure: { title: 'Infrastructure Monitoring', sub: 'Ubuntu VMware node metrics, Nagios Core 4.5.14 engine & HTTP port 8080' },
    services: { title: 'Service Health & Nagios Checks', sub: 'Real-time daemon checks, retry counters (1/3) & plugin output streams' },
    incidents: { title: 'Incident Management Center', sub: 'Incident triaging, severity analysis & audit verification status' },
    recovery: { title: 'Automated Remediation Engine', sub: '7-Step self-healing lifecycle, Ansible playbook execution & verification' },
    configuration: { title: 'Configuration Governance (Puppet)', sub: 'Catalog baseline enforcement, managed packages & drift diff analysis' },
    audit: { title: 'Regulatory Audit Ledger (SQLite)', sub: 'Immutable compliance trail stored in /var/lib/driftrecover/incidents.db' },
    architecture: { title: 'System Architecture', sub: 'Closed-loop incident recovery pipeline & Puppet configuration governance' },
    settings: { title: 'System Settings & Integration', sub: 'Configure VMware Ubuntu IP, secret authorization keys & live latency ping' },
  };

  const current = titles[activeTab] || { title: 'DRIFTRECOVER', sub: 'DevOps Monitoring Platform' };

  return (
    <header className="sticky top-0 z-30 bg-charcoal-900/85 backdrop-blur-xl border-b border-charcoal-750/70 px-6 py-3 flex items-center justify-between shadow-lg">
      {/* Left: Mobile trigger & Page Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={onOpenMobileSidebar}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-charcoal-800 lg:hidden border border-charcoal-700 transition"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-base sm:text-lg font-bold text-white tracking-tight font-sans flex items-center gap-2">
              {current.title}
            </h1>
            {isDemoMode && (
              <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold tracking-wider">
                SIMULATED DATA
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 hidden sm:block font-mono">
            {current.sub}
          </p>
        </div>
      </div>

      {/* Right: Heartbeat, Clock, Refresh, Remediate Button */}
      <div className="flex items-center gap-3">
        {/* Real-time system heartbeat */}
        <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-950 border border-charcoal-700/80 text-xs font-mono">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-slate-300 text-[11px]">Heartbeat:</span>
          <span className="text-emerald-400 font-semibold text-[11px]">Nagios 4.5.14</span>
        </div>

        {/* Live digital clock */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-950 border border-charcoal-700/80 text-xs font-mono text-slate-300">
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-semibold">{currentTime.toLocaleTimeString()}</span>
        </div>

        {/* Refresh button with spinner */}
        <button
          onClick={() => refreshData(false)}
          disabled={isLoading}
          className="p-2 rounded-xl bg-charcoal-850 hover:bg-charcoal-750 text-slate-300 hover:text-white border border-charcoal-700 transition shadow-inner"
          title="Refresh telemetry"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
        </button>

        {/* High-visibility Remediation Action button */}
        <button
          onClick={onOpenRecoveryModal}
          className="relative group flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-mono font-bold shadow-glow-cyan transition-all duration-200 active:scale-95"
        >
          <Zap className="w-3.5 h-3.5 fill-current" />
          <span className="hidden sm:inline">Remediate Service</span>
          <span className="sm:hidden">Recover</span>
        </button>
      </div>
    </header>
  );
};
