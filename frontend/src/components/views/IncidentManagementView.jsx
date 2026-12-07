import React, { useState } from 'react';
import {
  AlertCircle,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Eye,
  Play,
  Clock,
  ShieldAlert,
  ArrowUpDown,
  FileText,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';

export const IncidentManagementView = ({ onOpenRecoveryModal }) => {
  const { incidentsData, isDemoMode } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedIncident, setSelectedIncident] = useState(null);

  const filtered = incidentsData.filter((inc) => {
    const incId = inc.id || inc.incidentId || '';
    const incType = inc.incidentType || '';
    const incSrv = inc.affectedService || '';
    const matchesSearch =
      incId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incSrv.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSeverity = severityFilter === 'ALL' || inc.severity === severityFilter;
    const matchesStatus = statusFilter === 'ALL' || inc.recoveryStatus === statusFilter;

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="rounded-2xl bg-gradient-to-b from-charcoal-850/90 to-charcoal-900/95 border border-charcoal-750/80 p-5 shadow-card flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search incident ID, type, service..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-950 border border-charcoal-700 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Severity filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-mono text-slate-400">Severity:</span>
            {['ALL', 'CRITICAL', 'WARNING'].map((sev) => (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev)}
                className={`px-3 py-1 rounded-lg text-xs font-mono transition ${
                  severityFilter === sev
                    ? 'bg-blue-600/30 text-cyan-300 border border-cyan-500/50'
                    : 'bg-navy-950 text-slate-400 border border-charcoal-700 hover:text-white'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          {/* Recovery Status filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-mono text-slate-400">Recovery:</span>
            {['ALL', 'SUCCESS', 'FAILED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg text-xs font-mono transition ${
                  statusFilter === st
                    ? 'bg-blue-600/30 text-cyan-300 border border-cyan-500/50'
                    : 'bg-navy-950 text-slate-400 border border-charcoal-700 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            onClick={onOpenRecoveryModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-mono font-bold shadow-glow-cyan transition ml-auto"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            Remediate Service
          </button>
        </div>
      </div>

      {/* Incidents Table */}
      <div className="rounded-2xl bg-charcoal-850/90 border border-charcoal-750/80 overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="bg-charcoal-900/90 border-b border-charcoal-700 text-slate-400">
                <th className="py-3 px-4">INCIDENT ID</th>
                <th className="py-3 px-4">INCIDENT TYPE</th>
                <th className="py-3 px-4">DETECTION TIME</th>
                <th className="py-3 px-4">AFFECTED SERVICE</th>
                <th className="py-3 px-4">SEVERITY</th>
                <th className="py-3 px-4">RECOVERY ACTION</th>
                <th className="py-3 px-4">RECOVERY STATUS</th>
                <th className="py-3 px-4">VERIFICATION</th>
                <th className="py-3 px-4 text-center">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-800 text-slate-300">
              {filtered.length > 0 ? (
                filtered.map((inc) => (
                  <tr key={inc.id || inc.incidentId} className="hover:bg-charcoal-800/60 transition group">
                    <td className="py-3 px-4 font-bold text-cyan-300 group-hover:underline">{inc.id || inc.incidentId}</td>
                    <td className="py-3 px-4 font-semibold text-white">{inc.incidentType}</td>
                    <td className="py-3 px-4 text-slate-400">{inc.detectedAt}</td>
                    <td className="py-3 px-4 text-slate-300">{inc.affectedService || 'nginx:8080'}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={inc.severity} size="xs" />
                    </td>
                    <td className="py-3 px-4 text-amber-300 font-semibold">{inc.recoveryAction}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={inc.recoveryStatus} size="xs" />
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {inc.verificationStatus || 'PASSED'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => setSelectedIncident(inc)}
                        className="p-1.5 rounded-lg bg-charcoal-700/80 hover:bg-charcoal-600 text-cyan-300 transition"
                        title="View Incident Diagnostics"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500 italic">
                    No incidents matching the selected criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Incident Detail Modal */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/85 backdrop-blur-md animate-fade-in">
          <div className="bg-charcoal-850 border border-charcoal-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-charcoal-750 mb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold font-mono text-white">
                  Incident Diagnostics: {selectedIncident.id || selectedIncident.incidentId}
                </h3>
              </div>
              <button
                onClick={() => setSelectedIncident(null)}
                className="text-slate-400 hover:text-white text-sm font-bold p-1 rounded-lg hover:bg-charcoal-700 transition"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3.5 text-xs font-mono">
              <div className="grid grid-cols-2 gap-3 bg-navy-950 p-3.5 rounded-xl border border-charcoal-700">
                <div>
                  <span className="text-slate-500 block text-[10px] font-bold">INCIDENT TYPE:</span>
                  <span className="text-white font-bold">{selectedIncident.incidentType}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-bold">SEVERITY:</span>
                  <StatusBadge status={selectedIncident.severity} size="xs" />
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-bold">AFFECTED SERVICE:</span>
                  <span className="text-cyan-300">{selectedIncident.affectedService}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-bold">DETECTION TIME:</span>
                  <span className="text-slate-300">{selectedIncident.detectedAt}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-bold">RECOVERY ACTION:</span>
                  <span className="text-amber-400 font-semibold">{selectedIncident.recoveryAction}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-bold">RECOVERY STATUS:</span>
                  <StatusBadge status={selectedIncident.recoveryStatus} size="xs" />
                </div>
              </div>

              <div>
                <span className="text-slate-400 font-bold block mb-1">REMEDIATION DIAGNOSTIC TELEMETRY:</span>
                <div className="p-3.5 rounded-xl bg-navy-950 border border-charcoal-700 text-slate-300 leading-relaxed text-[11px]">
                  {selectedIncident.details || selectedIncident.outputSummary || 'No extra diagnostic information available.'}
                </div>
              </div>

              <div className="flex justify-between items-center text-[11px] text-slate-500 pt-2 border-t border-charcoal-700/60">
                <span>Verification: <strong className="text-emerald-400">{selectedIncident.verificationStatus || 'PASSED'}</strong></span>
                <span>Audit Source: SQLite (/var/lib/driftrecover/incidents.db)</span>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setSelectedIncident(null)}
                className="px-4 py-2 rounded-xl bg-charcoal-700 hover:bg-charcoal-600 text-xs font-mono text-white transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
