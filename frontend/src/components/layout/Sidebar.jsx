import React from 'react';
import {
  LayoutDashboard,
  Server,
  Activity,
  AlertCircle,
  PlayCircle,
  Cpu,
  FileText,
  Network,
  Settings,
  ShieldCheck,
  HardDrive,
  Wifi,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Sidebar = ({ isMobileOpen, setIsMobileOpen }) => {
  const { activeTab, setActiveTab, connectionStatus, isDemoMode, statusData } = useApp();
  const host = statusData.hostInfo || {};

  const navCategories = [
    {
      title: 'CORE PLATFORM',
      items: [
        { id: 'overview', label: 'System Overview', icon: LayoutDashboard },
        { id: 'infrastructure', label: 'Infrastructure Node', icon: Server, badge: '8080' },
        { id: 'services', label: 'Service Health Checks', icon: Activity, badge: 'Nagios' },
      ],
    },
    {
      title: 'INCIDENT REMEDIATION',
      items: [
        { id: 'incidents', label: 'Incident Management', icon: AlertCircle },
        { id: 'recovery', label: 'Automated Recovery', icon: PlayCircle, highlight: true },
      ],
    },
    {
      title: 'GOVERNANCE & AUDIT',
      items: [
        { id: 'configuration', label: 'Configuration (Puppet)', icon: Cpu },
        { id: 'audit', label: 'Audit Trail (SQLite)', icon: FileText },
      ],
    },
    {
      title: 'OPERATIONS',
      items: [
        { id: 'architecture', label: 'System Architecture', icon: Network },
        { id: 'settings', label: 'Settings & VM Link', icon: Settings },
      ],
    },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/85 backdrop-blur-md lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-gradient-to-b from-navy-950 via-charcoal-950 to-navy-950 border-r border-charcoal-800/80 flex flex-col transition-transform duration-300 ease-in-out shadow-2xl lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand / Logo */}
        <div className="p-5 border-b border-charcoal-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative p-2.5 rounded-xl bg-gradient-to-br from-blue-600 via-cyan-500 to-blue-700 shadow-glow-cyan border border-cyan-400/30">
              <ShieldCheck className="w-6 h-6 text-white" />
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-navy-950 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-base font-extrabold tracking-wider text-white">
                  DRIFT<span className="text-cyan-400">RECOVER</span>
                </span>
                <span className="text-[9px] font-mono px-1.5 py-0.2 bg-cyan-500/10 text-cyan-300 rounded border border-cyan-500/30 font-semibold">
                  PRO
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono tracking-tight leading-tight">
                Self-Healing DevOps Core
              </p>
            </div>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-4 space-y-5">
          {navCategories.map((cat, idx) => (
            <div key={idx} className="space-y-1">
              <div className="px-3 text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold mb-1.5">
                {cat.title}
              </div>

              {cat.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      if (setIsMobileOpen) setIsMobileOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all group relative ${
                      isActive
                        ? 'bg-blue-600/20 text-cyan-300 font-semibold border border-cyan-500/40 shadow-[0_0_15px_rgba(0,210,255,0.15)]'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-charcoal-850/60 border border-transparent'
                    }`}
                  >
                    {/* Active Left Indicator Bar */}
                    {isActive && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-cyan-400 rounded-r-full shadow-glow-cyan" />
                    )}

                    <div className="flex items-center gap-3">
                      <Icon
                        className={`w-4 h-4 transition-colors ${
                          isActive
                            ? 'text-cyan-400'
                            : 'text-slate-500 group-hover:text-slate-300'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>

                    {item.badge && (
                      <span
                        className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                          isActive
                            ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                            : 'bg-charcoal-800 text-slate-400'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom Hardware & Host Telemetry Box */}
        <div className="p-3.5 border-t border-charcoal-800/80 bg-charcoal-950/70">
          <div className="bg-charcoal-900/90 border border-charcoal-750/80 rounded-xl p-3 space-y-2.5 shadow-inner">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold flex items-center gap-1.5">
                <Server className="w-3 h-3 text-cyan-400" />
                VM Guest Node
              </span>
              {isDemoMode ? (
                <span className="px-1.5 py-0.5 text-[9px] font-mono bg-amber-500/20 text-amber-300 rounded border border-amber-500/40 font-semibold">
                  SIMULATION
                </span>
              ) : connectionStatus === 'connected' ? (
                <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  ONLINE
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[10px] font-mono text-rose-400 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                  OFFLINE
                </span>
              )}
            </div>

            {/* Mini Host Telemetry Meters */}
            <div className="space-y-1.5 text-[10px] font-mono">
              <div>
                <div className="flex justify-between text-slate-400 mb-0.5">
                  <span>CPU Load</span>
                  <span className="text-white font-bold">{host.cpuUsage || 18.4}%</span>
                </div>
                <div className="w-full bg-navy-950 rounded-full h-1.5 overflow-hidden border border-charcoal-800">
                  <div
                    className="bg-blue-500 h-1.5 rounded-full shadow-glow-blue"
                    style={{ width: `${host.cpuUsage || 18.4}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-400 mb-0.5">
                  <span>Memory</span>
                  <span className="text-white font-bold">{host.memoryUsage || 42.1}%</span>
                </div>
                <div className="w-full bg-navy-950 rounded-full h-1.5 overflow-hidden border border-charcoal-800">
                  <div
                    className="bg-cyan-400 h-1.5 rounded-full shadow-glow-cyan"
                    style={{ width: `${host.memoryUsage || 42.1}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-charcoal-800 flex justify-between items-center text-[10px] font-mono text-slate-400">
              <span>Target: <strong className="text-slate-200">127.0.0.1:8080</strong></span>
              <span className="text-emerald-400">Nagios 4.5.14</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
