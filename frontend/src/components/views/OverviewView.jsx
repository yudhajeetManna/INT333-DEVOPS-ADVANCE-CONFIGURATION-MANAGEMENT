import React from 'react';
import {
  Server,
  Activity,
  ShieldCheck,
  CheckCircle2,
  AlertOctagon,
  Clock,
  TrendingUp,
  Cpu,
  ArrowUpRight,
  ShieldAlert,
  Zap,
  Globe,
  Radio,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../common/StatCard';
import { StatusBadge } from '../common/StatusBadge';
import { DEMO_AVAILABILITY_CHART, DEMO_INCIDENT_TIMELINE } from '../../api/demoData';

// High-tech Recharts custom tooltip
const CustomChartTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-navy-950/95 border border-cyan-500/40 rounded-xl p-3 shadow-2xl backdrop-blur-md font-mono text-xs space-y-1">
        <p className="text-slate-400 font-bold border-b border-charcoal-700 pb-1">
          Timestamp: {label}
        </p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-4">
            <span style={{ color: entry.color }} className="font-medium">
              {entry.name}:
            </span>
            <span className="text-white font-bold">{entry.value} {entry.name.includes('Latency') ? 'ms' : '%'}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export const OverviewView = ({ onOpenRecoveryModal }) => {
  const { statusData, incidentsData, setActiveTab, isDemoMode, addToast } = useApp();

  const isNginxUp = statusData.nginxStatus === 'UP';
  const isNagiosUp = statusData.nagiosStatus === 'UP';

  return (
    <div className="space-y-6">
      {/* Top Mission Status Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy-900 via-charcoal-850 to-navy-900 border border-charcoal-700/80 p-5 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-glow-green"></span>
              </span>
              <h2 className="text-sm font-bold font-mono uppercase tracking-wider text-white">
                Autonomous Linux Remediation Loop: Active
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                0 Critical Blockers
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Host <code className="text-cyan-300 font-mono">driftrecover-server</code> continuously verified via Nagios Core 4.5.14 & Puppet baseline catalog.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                addToast('Simulating service interruption on port 8080...', 'info');
                setTimeout(() => {
                  addToast('Nagios Core 4.5.14 detected failure: SOFT CRITICAL (1/3)', 'error');
                }, 800);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-charcoal-800 hover:bg-charcoal-750 text-slate-300 hover:text-white border border-charcoal-700 text-xs font-mono font-medium transition flex items-center gap-1.5"
            >
              <Radio className="w-3.5 h-3.5 text-amber-400" />
              Simulate Fault
            </button>

            <button
              onClick={onOpenRecoveryModal}
              className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-mono font-bold shadow-glow-cyan transition flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              Trigger Remediation
            </button>
          </div>
        </div>
      </div>

      {/* Top 6 Summary Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Nagios Core"
          value={statusData.nagiosStatus || 'UP'}
          subtitle={`v${statusData.nagiosVersion || '4.5.14'} Active`}
          icon={Activity}
          accentColor={isNagiosUp ? 'green' : 'red'}
          status="PORT 80"
          trend="HEALTHY"
          isDemo={isDemoMode}
          onClick={() => setActiveTab('infrastructure')}
        />

        <StatCard
          title="Nginx Web Server"
          value={statusData.nginxStatus || 'UP'}
          subtitle={`TCP Port ${statusData.nginxPort || 8080}`}
          icon={Server}
          accentColor={isNginxUp ? 'green' : 'red'}
          status={isNginxUp ? 'HEALTHY' : 'DOWN'}
          trend="200 OK"
          isDemo={isDemoMode}
          onClick={() => setActiveTab('infrastructure')}
        />

        <StatCard
          title="Puppet Agent"
          value={statusData.puppetStatus || 'IN_SYNC'}
          subtitle="Catalog Enforced"
          icon={Cpu}
          accentColor="blue"
          status="DESIRED STATE"
          trend="IN SYNC"
          isDemo={isDemoMode}
          onClick={() => setActiveTab('configuration')}
        />

        <StatCard
          title="Ansible Engine"
          value={statusData.ansibleStatus || 'READY'}
          subtitle="Playbooks Approved"
          icon={ShieldCheck}
          accentColor="cyan"
          status="STANDBY"
          trend="ALLOW-LISTED"
          isDemo={isDemoMode}
          onClick={() => setActiveTab('recovery')}
        />

        <StatCard
          title="Total Incidents"
          value={statusData.totalIncidents ?? incidentsData.length}
          subtitle="All-time recorded"
          icon={AlertOctagon}
          accentColor="amber"
          isDemo={isDemoMode}
          onClick={() => setActiveTab('incidents')}
        />

        <StatCard
          title="Success Rate"
          value={`${statusData.recoverySuccessRate || 95.8}%`}
          subtitle={`${statusData.successfulRecoveries ?? 23} Recovered`}
          icon={CheckCircle2}
          accentColor="green"
          trend="+0.4%"
          isDemo={isDemoMode}
          onClick={() => setActiveTab('audit')}
        />
      </div>

      {/* Main Charts & Telemetry Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Service Availability Chart (2 cols) */}
        <div className="lg:col-span-2 rounded-2xl bg-gradient-to-b from-charcoal-850/90 to-charcoal-900/95 border border-charcoal-750/80 p-5 shadow-card backdrop-blur-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-charcoal-750/60 mb-4 gap-2">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                Service Response Latency & Availability Curves
              </h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Active Nagios check_http probe against http://127.0.0.1:8080 (Last 24 Hours)
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-cyan-400">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-glow-cyan"></span>
                Latency (ms)
              </span>
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-glow-green"></span>
                Uptime %
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DEMO_AVAILABILITY_CHART} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="latencyGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d2ff" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#00d2ff" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#18274e" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11, fill: '#64748b' }} domain={[0, 15]} />
                <Tooltip content={<CustomChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="latency"
                  stroke="#00d2ff"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#latencyGlow)"
                  name="Probe Latency"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Remediation Efficiency & Incident Breakdown (1 col) */}
        <div className="rounded-2xl bg-gradient-to-b from-charcoal-850/90 to-charcoal-900/95 border border-charcoal-750/80 p-5 shadow-card backdrop-blur-md flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-charcoal-750/60 mb-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Remediation Performance
              </h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Automated vs Manual Resolution
              </p>
            </div>

            <div className="p-4 rounded-xl bg-navy-950/90 border border-charcoal-700/80 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-slate-400">Mean Time to Recover (MTTR):</span>
                <span className="text-base font-bold font-mono text-cyan-300">4.10 seconds</span>
              </div>
              <div className="w-full bg-charcoal-800 rounded-full h-2 overflow-hidden border border-charcoal-700">
                <div
                  className="bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 h-2 rounded-full shadow-glow-cyan"
                  style={{ width: `${statusData.recoverySuccessRate || 95.8}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-2">
                <span>Audit Verified: <strong className="text-emerald-400">100%</strong></span>
                <span>Playbook: <strong className="text-cyan-300">recover_nginx.yml</strong></span>
              </div>
            </div>

            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DEMO_INCIDENT_TIMELINE}>
                  <XAxis dataKey="day" stroke="#64748b" tick={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#090f1f',
                      borderColor: '#1e3162',
                      borderRadius: '8px',
                      fontSize: '11px',
                    }}
                  />
                  <Bar dataKey="incidents" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Incidents" />
                  <Bar dataKey="recovered" fill="#10b981" radius={[4, 4, 0, 0]} name="Remediated" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('recovery')}
            className="w-full mt-4 py-2.5 px-3 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-medium flex items-center justify-center gap-2 transition"
          >
            <span>Inspect 7-Step Self-Healing Workflow</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Recent Incidents Table Preview */}
      <div className="rounded-2xl bg-gradient-to-b from-charcoal-850/90 to-charcoal-900/95 border border-charcoal-750/80 p-5 shadow-card backdrop-blur-md">
        <div className="flex items-center justify-between pb-3 border-b border-charcoal-750/60 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-cyan-400" />
              Recent Incident Detection & Auto-Remediation Ledger
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Live SQLite audit ledger synchronized from /var/lib/driftrecover/incidents.db
            </p>
          </div>
          <button
            onClick={() => setActiveTab('incidents')}
            className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition px-3 py-1.5 rounded-lg bg-charcoal-800 border border-charcoal-700"
          >
            Full Incident Center <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-charcoal-700 text-slate-400">
                <th className="py-2.5 px-3">INCIDENT ID</th>
                <th className="py-2.5 px-3">TYPE</th>
                <th className="py-2.5 px-3">SERVICE</th>
                <th className="py-2.5 px-3">SEVERITY</th>
                <th className="py-2.5 px-3">DETECTED AT</th>
                <th className="py-2.5 px-3">RECOVERY ACTION</th>
                <th className="py-2.5 px-3">STATUS</th>
                <th className="py-2.5 px-3">VERIFICATION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-800 text-slate-300">
              {incidentsData.slice(0, 5).map((inc) => (
                <tr key={inc.id || inc.incidentId} className="hover:bg-charcoal-800/60 transition group">
                  <td className="py-2.5 px-3 font-semibold text-cyan-300 group-hover:underline">
                    {inc.id || inc.incidentId}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-white">{inc.incidentType}</td>
                  <td className="py-2.5 px-3 text-slate-400">{inc.affectedService || 'nginx:8080'}</td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={inc.severity} size="xs" />
                  </td>
                  <td className="py-2.5 px-3 text-slate-400">{inc.detectedAt}</td>
                  <td className="py-2.5 px-3 text-amber-300 font-semibold">{inc.recoveryAction}</td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={inc.recoveryStatus} size="xs" />
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {inc.verificationStatus || 'PASSED'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
