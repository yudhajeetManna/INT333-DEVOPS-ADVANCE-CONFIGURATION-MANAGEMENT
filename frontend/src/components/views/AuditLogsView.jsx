import React, { useState } from 'react';
import {
  FileText,
  Search,
  Download,
  Filter,
  CheckCircle2,
  XCircle,
  Database,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Code,
  Copy,
  Check,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';

export const AuditLogsView = () => {
  const { auditLogsData, isDemoMode, addToast } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [copiedQuery, setCopiedQuery] = useState(false);
  const itemsPerPage = 6;

  const rawSqlQuery = `SELECT id, incident_type, detected_at, recovery_action, recovery_status, verification_status, operator FROM incidents ORDER BY id DESC;`;

  const filtered = auditLogsData.filter((log) => {
    const incId = String(log.id || log.incidentId || '');
    const incType = String(log.incidentType || '');
    const action = String(log.recoveryAction || '');
    const operator = String(log.operator || '');

    const matchesSearch =
      incId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      operator.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAction = filterAction === 'ALL' || log.recoveryAction === filterAction;
    return matchesSearch && matchesAction;
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const copyQuery = () => {
    navigator.clipboard.writeText(rawSqlQuery);
    setCopiedQuery(true);
    addToast('SQLite query copied to clipboard', 'info');
    setTimeout(() => setCopiedQuery(false), 2000);
  };

  const exportToJson = () => {
    const blob = new Blob([JSON.stringify(auditLogsData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `driftrecover_audit_logs_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported audit trail to JSON', 'success');
  };

  const exportToCsv = () => {
    const headers = ['ID', 'Incident Type', 'Detected At', 'Recovery Action', 'Recovery Status', 'Verification Status', 'Operator'];
    const rows = auditLogsData.map((l) => [
      l.id,
      `"${l.incidentType}"`,
      `"${l.detectedAt}"`,
      `"${l.recoveryAction}"`,
      `"${l.recoveryStatus}"`,
      `"${l.verificationStatus || 'PASSED'}"`,
      `"${l.operator || 'SYSTEM'}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `driftrecover_audit_logs_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported audit trail to CSV', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header and SQL Command Chip */}
      <div className="rounded-2xl bg-gradient-to-b from-charcoal-850/90 to-charcoal-900/95 border border-charcoal-750/80 p-5 shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold font-mono text-white flex items-center gap-2">
            <Database className="w-5 h-5 text-cyan-400" />
            SQLite Audit Ledger (/var/lib/driftrecover/incidents.db)
          </h3>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Immutable regulatory record of incident detection, automated remediations, and verification results
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={copyQuery}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-950 hover:bg-charcoal-800 text-cyan-300 text-xs font-mono border border-cyan-500/30 transition"
            title="Copy SQLite Query"
          >
            {copiedQuery ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Code className="w-3.5 h-3.5" />}
            <span>SQL Query</span>
          </button>
          <button
            onClick={exportToCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-charcoal-800 hover:bg-charcoal-750 text-slate-300 text-xs font-mono border border-charcoal-700 transition"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button
            onClick={exportToJson}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-charcoal-800 hover:bg-charcoal-750 text-slate-300 text-xs font-mono border border-charcoal-700 transition"
          >
            <Download className="w-3.5 h-3.5" /> JSON
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-xl bg-charcoal-850/90 border border-charcoal-750/80 p-4 shadow-card flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search records, actions, operators..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-navy-950 border border-charcoal-700 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Action:
          </span>
          {['ALL', 'RESTART_NGINX', 'PUPPET_REMEDIATE'].map((act) => (
            <button
              key={act}
              onClick={() => {
                setFilterAction(act);
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 rounded text-xs font-mono transition ${
                filterAction === act
                  ? 'bg-blue-600/30 text-cyan-300 border border-cyan-500/50'
                  : 'bg-navy-950 text-slate-400 border border-charcoal-700'
              }`}
            >
              {act === 'ALL' ? 'ALL' : act.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="rounded-2xl bg-charcoal-850/90 border border-charcoal-750/80 overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="bg-charcoal-900/90 border-b border-charcoal-700 text-slate-400">
                <th className="py-3 px-4">RECORD ID</th>
                <th className="py-3 px-4">INCIDENT TYPE</th>
                <th className="py-3 px-4">DETECTED AT</th>
                <th className="py-3 px-4">RECOVERY ACTION</th>
                <th className="py-3 px-4">RECOVERY STATUS</th>
                <th className="py-3 px-4">VERIFICATION STATUS</th>
                <th className="py-3 px-4">OPERATOR / TRIGGER</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-800 text-slate-300">
              {paginated.length > 0 ? (
                paginated.map((log) => (
                  <tr key={log.id} className="hover:bg-charcoal-800/60 transition group">
                    <td className="py-3 px-4 font-bold text-cyan-300">#{log.id}</td>
                    <td className="py-3 px-4 font-semibold text-white">{log.incidentType}</td>
                    <td className="py-3 px-4 text-slate-400">{log.detectedAt}</td>
                    <td className="py-3 px-4 text-amber-300 font-semibold">{log.recoveryAction}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={log.recoveryStatus} size="xs" />
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {log.verificationStatus || 'PASSED'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      <span className="px-2 py-0.5 rounded bg-navy-950 border border-charcoal-700 text-[10px]">
                        {log.operator || 'NAGIOS_EVENT_HANDLER'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 italic">
                    No audit records match the query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination footer */}
        <div className="p-4 bg-charcoal-900/80 border-t border-charcoal-750/80 flex items-center justify-between text-xs font-mono text-slate-400">
          <span>
            Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
            {Math.min(currentPage * itemsPerPage, filtered.length)} of {filtered.length} entries
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg bg-charcoal-800 hover:bg-charcoal-750 text-slate-300 disabled:opacity-40 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-white px-2">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg bg-charcoal-800 hover:bg-charcoal-750 text-slate-300 disabled:opacity-40 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
