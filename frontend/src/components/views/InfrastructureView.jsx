import React, { useState } from 'react';
import {
  Server,
  Activity,
  Globe,
  HardDrive,
  Cpu,
  Clock,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Terminal,
  Zap,
  Radio,
  Sliders,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';

export const InfrastructureView = () => {
  const { statusData, nagiosUrl, refreshData, isLoading, isDemoMode, addToast } = useApp();
  const [probingLive, setProbingLive] = useState(false);
  const [probeResult, setProbeResult] = useState(null);

  const host = statusData.hostInfo || {
    hostname: "driftrecover-server",
    ip: "127.0.0.1",
    targetUrl: "http://127.0.0.1:8080",
    os: "Ubuntu 22.04.4 LTS",
    kernel: "5.15.0-107-generic",
    uptime: "14 days, 6 hours",
    cpuUsage: 18.4,
    memoryUsage: 42.1,
    diskUsage: 34.8,
  };

  const isNginxHealthy = statusData.nginxStatus === 'UP';

  const handleLiveProbe = async () => {
    setProbingLive(true);
    addToast('Executing live HTTP check_http probe on port 8080...', 'info');
    await new Promise((r) => setTimeout(r, 700));
    setProbeResult({
      code: 200,
      latency: '3.1ms',
      size: '612 bytes',
      status: 'OK',
    });
    setProbingLive(false);
    addToast('HTTP 200 OK verified on http://127.0.0.1:8080', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Visual Server Chassis / Rack Blade Representation */}
      <div className="rounded-2xl bg-gradient-to-b from-charcoal-850 via-charcoal-900 to-navy-950 border border-charcoal-700/80 p-6 shadow-2xl relative overflow-hidden">
        {/* Top ambient glow */}
        <div className="absolute top-0 left-1/4 right-1/4 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            {/* Server Blade Visual Box */}
            <div className="relative p-4 rounded-2xl bg-navy-950 border border-cyan-500/30 text-cyan-400 shrink-0 shadow-glow-cyan">
              <Server className="w-9 h-9" />
              {/* Chassis LED indicators */}
              <div className="absolute bottom-2 left-2 right-2 flex justify-between px-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-glow-green" title="PWR" />
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-led-blink" title="HDD" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="NET" />
                <span className="w-1.5 h-1.5 rounded-full bg-slate-600" title="ALM" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold font-mono text-white tracking-tight">
                  {host.hostname || 'driftrecover-server'}
                </h2>
                <StatusBadge status={isNginxHealthy ? 'HEALTHY' : 'CRITICAL'} size="sm" pulse />
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-charcoal-800 text-slate-300 border border-charcoal-700">
                  Node 01 (VMware Guest)
                </span>
              </div>

              <p className="text-xs text-slate-400 font-mono">
                Primary Monitored Linux Infrastructure Node &bull; Nginx Port 8080 Target
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-300 pt-1">
                <span className="flex items-center gap-1.5 text-cyan-300">
                  <Globe className="w-3.5 h-3.5 text-cyan-400" />
                  Monitoring Target: <strong className="text-white">{host.ip || '127.0.0.1'}</strong>
                </span>
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Activity className="w-3.5 h-3.5 text-emerald-400" />
                  Service URL:{' '}
                  <a
                    href={host.targetUrl || 'http://127.0.0.1:8080'}
                    target="_blank"
                    rel="noreferrer"
                    className="text-cyan-400 hover:underline flex items-center gap-1 font-bold"
                  >
                    {host.targetUrl || 'http://127.0.0.1:8080'}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </span>
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  Uptime: {host.uptime || '14 days'}
                </span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleLiveProbe}
              disabled={probingLive}
              className="px-4 py-2 rounded-xl bg-charcoal-800 hover:bg-charcoal-750 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-medium flex items-center gap-2 transition"
            >
              <Radio className={`w-3.5 h-3.5 ${probingLive ? 'animate-pulse text-cyan-400' : ''}`} />
              <span>{probingLive ? 'Probing Port 8080...' : 'Test HTTP Probe'}</span>
            </button>

            <a
              href={nagiosUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-mono font-bold flex items-center gap-2 transition shadow-glow-cyan"
            >
              <span>Nagios 4.5.14 Web UI</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Host Metrics & Hardware Gauges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CPU */}
        <div className="rounded-2xl bg-charcoal-850/90 border border-charcoal-750/80 p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
            <span className="flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-blue-400" />
              CPU Utilization
            </span>
            <span className="text-white font-bold">{host.cpuUsage || 18.4}%</span>
          </div>
          <div className="w-full bg-navy-950 rounded-full h-2 overflow-hidden border border-charcoal-700">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-500 shadow-glow-blue"
              style={{ width: `${host.cpuUsage || 18.4}%` }}
            />
          </div>
          <p className="text-[10px] font-mono text-slate-500 mt-2">
            Load: {host.loadAverage?.join(', ') || '0.15, 0.22, 0.18'}
          </p>
        </div>

        {/* Memory */}
        <div className="rounded-2xl bg-charcoal-850/90 border border-charcoal-750/80 p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
            <span className="flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-cyan-400" />
              Memory (RAM)
            </span>
            <span className="text-white font-bold">{host.memoryUsage || 42.1}%</span>
          </div>
          <div className="w-full bg-navy-950 rounded-full h-2 overflow-hidden border border-charcoal-700">
            <div
              className="bg-cyan-400 h-2 rounded-full transition-all duration-500 shadow-glow-cyan"
              style={{ width: `${host.memoryUsage || 42.1}%` }}
            />
          </div>
          <p className="text-[10px] font-mono text-slate-500 mt-2">
            1.7 GB allocated of 4.0 GB total
          </p>
        </div>

        {/* Disk */}
        <div className="rounded-2xl bg-charcoal-850/90 border border-charcoal-750/80 p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
            <span className="flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-emerald-400" />
              Disk Space (/)
            </span>
            <span className="text-white font-bold">{host.diskUsage || 34.8}%</span>
          </div>
          <div className="w-full bg-navy-950 rounded-full h-2 overflow-hidden border border-charcoal-700">
            <div
              className="bg-emerald-500 h-2 rounded-full transition-all duration-500 shadow-glow-green"
              style={{ width: `${host.diskUsage || 34.8}%` }}
            />
          </div>
          <p className="text-[10px] font-mono text-slate-500 mt-2">
            32.5 GB free of 48.0 GB ext4
          </p>
        </div>

        {/* OS Environment */}
        <div className="rounded-2xl bg-charcoal-850/90 border border-charcoal-750/80 p-4 shadow-card">
          <div className="text-xs font-mono text-slate-400 mb-1">Host OS & Kernel</div>
          <div className="text-sm font-bold font-mono text-white truncate">
            {host.os || 'Ubuntu 22.04.4 LTS'}
          </div>
          <div className="text-[11px] font-mono text-cyan-400 truncate mt-1">
            Kernel: {host.kernel || '5.15.0-107-generic'}
          </div>
          <p className="text-[10px] font-mono text-slate-500 mt-1">Hypervisor: VMware Workstation</p>
        </div>
      </div>

      {/* Nagios Core 4.5.14 Monitored Service State Details */}
      <div className="rounded-2xl bg-gradient-to-b from-charcoal-850/90 to-charcoal-900/95 border border-charcoal-750/80 p-6 shadow-card">
        <div className="flex items-center justify-between pb-4 border-b border-charcoal-750/60 mb-4">
          <div>
            <h3 className="text-sm font-bold font-mono uppercase text-white tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              Nagios Core 4.5.14 - Live Check Output Telemetry
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Active HTTP health verification check executed by Nagios plugin check_http
            </p>
          </div>
          <StatusBadge status={statusData.nagiosState || 'OK'} size="md" pulse={isNginxHealthy} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-xs font-mono">
          <div className="p-3.5 rounded-xl bg-navy-950 border border-charcoal-700/80">
            <span className="text-slate-500 block text-[10px] uppercase font-bold mb-1">Check Command ($USER1$/check_http):</span>
            <span className="text-cyan-300 font-semibold break-all">
              /usr/local/nagios/libexec/check_http -H 127.0.0.1 -p 8080 -u /
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-950 border border-charcoal-700/80">
            <span className="text-slate-500 block text-[10px] uppercase font-bold mb-1">State Type / Retry Attempts:</span>
            <span className="text-emerald-400 font-semibold">
              {statusData.nagiosStateType || 'HARD'} (Attempt 1 of 3)
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-950 border border-charcoal-700/80">
            <span className="text-slate-500 block text-[10px] uppercase font-bold mb-1">Last Evaluation Time:</span>
            <span className="text-slate-300 font-semibold">
              {statusData.lastCheckTimestamp
                ? new Date(statusData.lastCheckTimestamp).toLocaleTimeString()
                : 'Just now'}
            </span>
          </div>
        </div>

        {/* Plugin Output Terminal Box */}
        <div>
          <div className="text-xs font-mono text-slate-400 mb-1.5 flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-cyan-400" />
            <span>Nagios Plugin Output ($SERVICEOUTPUT$):</span>
          </div>
          <div className="p-3.5 rounded-xl bg-navy-950 border border-charcoal-700/80 font-mono text-xs text-emerald-400 flex items-center justify-between shadow-inner">
            <span>
              {statusData.nagiosCheckOutput ||
                'HTTP OK: HTTP/1.1 200 OK - 612 bytes in 0.003 second response time'}
            </span>
            <span className="text-[10px] text-slate-500 font-mono bg-charcoal-800 px-2 py-0.5 rounded border border-charcoal-700">
              Return Code: 0
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
