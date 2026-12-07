import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Terminal,
  Search,
  Filter,
  Check,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';

export const ServiceHealthView = () => {
  const { servicesData, isDemoMode } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const filtered = servicesData.filter((srv) => {
    const matchSearch =
      srv.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      srv.checkCommand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      srv.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchStatus = filterStatus === 'ALL' || srv.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Controls Bar */}
      <div className="rounded-2xl bg-gradient-to-b from-charcoal-850/90 to-charcoal-900/95 border border-charcoal-750/80 p-5 shadow-card flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search monitored daemon or command..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-950 border border-charcoal-700 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          {['ALL', 'OK', 'WARNING', 'CRITICAL'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition ${
                filterStatus === st
                  ? 'bg-blue-600/30 text-cyan-300 border border-cyan-500/50'
                  : 'bg-navy-950 text-slate-400 hover:text-white border border-charcoal-700'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((srv) => (
          <div
            key={srv.id}
            className="rounded-2xl bg-gradient-to-b from-charcoal-850/90 to-charcoal-900/95 border border-charcoal-750/80 p-5 shadow-card space-y-3.5 hover:border-cyan-500/40 transition group"
          >
            <div className="flex items-start justify-between">
              <div>
                <h4 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                  {srv.name}
                  {srv.port && (
                    <span className="text-[10px] font-mono px-2 py-0.5 bg-charcoal-800 text-cyan-400 rounded-lg border border-charcoal-700 font-semibold">
                      Port {srv.port}
                    </span>
                  )}
                </h4>
                <p className="text-xs text-slate-400 mt-0.5 font-mono">{srv.description}</p>
              </div>
              <StatusBadge status={srv.status} size="sm" pulse={srv.status === 'CRITICAL'} />
            </div>

            <div className="bg-navy-950 border border-charcoal-700/80 p-3 rounded-xl text-xs font-mono shadow-inner">
              <span className="text-slate-500 block text-[10px] font-bold mb-0.5">CHECK COMMAND:</span>
              <span className="text-cyan-300 break-all">{srv.checkCommand}</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-[11px] font-mono text-slate-400">
              <div className="bg-charcoal-900/80 p-2.5 rounded-lg border border-charcoal-800">
                <span className="block text-slate-500 text-[9px] font-bold">STATE TYPE</span>
                <span className="text-slate-200 font-semibold">{srv.stateType} ({srv.attempt})</span>
              </div>
              <div className="bg-charcoal-900/80 p-2.5 rounded-lg border border-charcoal-800">
                <span className="block text-slate-500 text-[9px] font-bold">LAST EVAL</span>
                <span className="text-slate-200 font-semibold">{srv.lastCheck}</span>
              </div>
              <div className="bg-charcoal-900/80 p-2.5 rounded-lg border border-charcoal-800">
                <span className="block text-slate-500 text-[9px] font-bold">LATENCY</span>
                <span className="text-cyan-400 font-bold">{srv.latency}</span>
              </div>
            </div>

            <div className="bg-navy-950 p-3 rounded-xl border border-charcoal-700/80 text-[11px] font-mono shadow-inner">
              <span className="text-slate-500 block text-[9px] font-bold mb-0.5">PLUGIN OUTPUT:</span>
              <span className={srv.status === 'OK' ? 'text-emerald-400' : 'text-rose-400'}>
                {srv.pluginOutput}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
