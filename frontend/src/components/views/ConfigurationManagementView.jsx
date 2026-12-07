import React, { useState } from 'react';
import {
  Cpu,
  FileCode,
  Package,
  CheckCircle2,
  AlertTriangle,
  History,
  ShieldCheck,
  RefreshCw,
  GitCompare,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';

export const ConfigurationManagementView = () => {
  const { puppetData, refreshData, isLoading, isDemoMode, addToast } = useApp();
  const [activeDiffTab, setActiveDiffTab] = useState('diff'); // 'diff' | 'raw'

  const summary = puppetData.lastRunSummary || {
    version: 'Puppet 7.24.0',
    lastRunTimestamp: '12 mins ago',
    totalResources: 18,
    applied: 18,
    restarted: 0,
    failed: 0,
    outOfSync: 0,
  };

  const packages = puppetData.managedPackages || [];
  const configFiles = puppetData.managedConfigFiles || [];
  const driftHistory = puppetData.driftHistory || [];

  return (
    <div className="space-y-6">
      {/* Puppet Engine Status Banner */}
      <div className="rounded-2xl bg-gradient-to-b from-charcoal-850/90 to-charcoal-900/95 border border-charcoal-750/80 p-6 shadow-card backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-charcoal-750/60 mb-6">
          <div className="flex items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-glow-purple border border-indigo-400/30">
              <Cpu className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h3 className="text-base font-bold font-mono text-white">
                  Puppet Configuration Management Engine
                </h3>
                <StatusBadge status={puppetData.agentStatus || 'ACTIVE'} size="sm" />
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Version: {summary.version} &bull; Catalog Hash: {summary.catalogVersion || '1732541732'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right text-xs font-mono text-slate-400 hidden sm:block">
              <div>Catalog Baseline Enforced:</div>
              <div className="text-emerald-400 font-bold">{summary.lastRunTimestamp}</div>
            </div>
            <button
              onClick={() => refreshData(false)}
              disabled={isLoading}
              className="p-2 rounded-xl bg-charcoal-800 hover:bg-charcoal-750 text-slate-300 border border-charcoal-700 transition"
              title="Sync Puppet Catalog"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Catalog Resource Telemetry Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-mono">
          <div className="bg-navy-950/90 p-3.5 rounded-xl border border-charcoal-700/80">
            <span className="text-slate-500 block text-[10px] font-bold">TOTAL RESOURCES</span>
            <span className="text-xl font-bold text-white mt-1 block">{summary.totalResources}</span>
          </div>
          <div className="bg-navy-950/90 p-3.5 rounded-xl border border-charcoal-700/80">
            <span className="text-slate-500 block text-[10px] font-bold">APPLIED (SYNCED)</span>
            <span className="text-xl font-bold text-emerald-400 mt-1 block">{summary.applied}</span>
          </div>
          <div className="bg-navy-950/90 p-3.5 rounded-xl border border-charcoal-700/80">
            <span className="text-slate-500 block text-[10px] font-bold">RESTARTED</span>
            <span className="text-xl font-bold text-cyan-400 mt-1 block">{summary.restarted}</span>
          </div>
          <div className="bg-navy-950/90 p-3.5 rounded-xl border border-charcoal-700/80">
            <span className="text-slate-500 block text-[10px] font-bold">FAILED</span>
            <span className="text-xl font-bold text-rose-400 mt-1 block">{summary.failed}</span>
          </div>
          <div className="bg-navy-950/90 p-3.5 rounded-xl border border-charcoal-700/80">
            <span className="text-slate-500 block text-[10px] font-bold">DRIFT DETECTED</span>
            <span className="text-xl font-bold text-amber-400 mt-1 block">{summary.outOfSync}</span>
          </div>
          <div className="bg-navy-950/90 p-3.5 rounded-xl border border-charcoal-700/80">
            <span className="text-slate-500 block text-[10px] font-bold">STATE COMPLIANCE</span>
            <span className="text-xl font-bold text-emerald-400 mt-1 block">100%</span>
          </div>
        </div>
      </div>

      {/* Visual Configuration Drift Studio (Diff Viewer) */}
      <div className="rounded-2xl bg-gradient-to-b from-charcoal-850/90 to-charcoal-900/95 border border-charcoal-750/80 p-6 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-charcoal-750/60 mb-5 gap-3">
          <div>
            <h4 className="text-sm font-bold font-mono text-white flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-amber-400" />
              Configuration Drift Studio & Automated Remediation
            </h4>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Live comparison between drifted host state and Puppet declared baseline catalog
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                addToast('Triggering Puppet catalog enforcement run...', 'info');
                setTimeout(() => addToast('Puppet reconciled /etc/nginx/sites-available/driftrecover to baseline', 'success'), 900);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono font-medium hover:bg-indigo-600/30 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Re-enforce Catalog
            </button>
          </div>
        </div>

        {/* Visual Git-Style Unified Diff Box */}
        <div className="bg-navy-950 rounded-xl border border-charcoal-700 overflow-hidden font-mono text-xs shadow-inner">
          <div className="bg-charcoal-900 px-4 py-2 border-b border-charcoal-700 text-slate-400 flex items-center justify-between text-[11px]">
            <span>Target: <strong>/etc/nginx/sites-available/driftrecover</strong></span>
            <span className="text-amber-400 font-semibold">DRIFT DETECTED & REMEDIATED</span>
          </div>

          <div className="p-3 text-[11px] leading-relaxed space-y-0.5">
            <div className="text-slate-500">@@ -1,6 +1,6 @@ Nginx Server Block VirtualHost Configuration</div>
            <div className="text-slate-400"> server &#123;</div>
            <div className="diff-line-removed px-2 py-0.5 rounded">
              -    listen 8081 default_server;   # UNAUTHORIZED DRIFT: Modified manually by local operator
            </div>
            <div className="diff-line-added px-2 py-0.5 rounded">
              +    listen 8080 default_server;   # PUPPET BASELINE: Restored by puppet agent catalog
            </div>
            <div className="text-slate-400">     server_name driftrecover-server;</div>
            <div className="text-slate-400">     root /var/www/driftrecover;</div>
            <div className="text-slate-400"> &#125;</div>
          </div>
        </div>
      </div>

      {/* Managed Files & Packages Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Managed Files */}
        <div className="rounded-2xl bg-charcoal-850/90 border border-charcoal-750/80 p-5 shadow-card space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-charcoal-750/60">
            <h4 className="text-sm font-bold font-mono text-white flex items-center gap-2">
              <FileCode className="w-4 h-4 text-cyan-400" />
              Managed Nginx Configuration Files
            </h4>
            <span className="text-xs font-mono text-slate-400">{configFiles.length} tracked</span>
          </div>

          <div className="space-y-2">
            {configFiles.map((file, i) => (
              <div key={i} className="bg-navy-950 p-3 rounded-xl border border-charcoal-700 text-xs font-mono space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-cyan-300 break-all">{file.path}</span>
                  <StatusBadge status={file.status} size="xs" />
                </div>
                <div className="text-[10px] text-slate-400 flex flex-wrap gap-x-4 gap-y-1 pt-1">
                  {file.owner && <span>Owner: <strong className="text-slate-200">{file.owner}:{file.group}</strong></span>}
                  {file.mode && <span>Mode: <strong className="text-slate-200">{file.mode}</strong></span>}
                  {file.target && <span>Symlink -&gt; <strong className="text-slate-200">{file.target}</strong></span>}
                  {file.md5 && <span className="text-slate-500">MD5: {file.md5.slice(0, 10)}...</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Managed System Packages */}
        <div className="rounded-2xl bg-charcoal-850/90 border border-charcoal-750/80 p-5 shadow-card space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-charcoal-750/60">
            <h4 className="text-sm font-bold font-mono text-white flex items-center gap-2">
              <Package className="w-4 h-4 text-blue-400" />
              Managed Packages & Daemon Desired State
            </h4>
            <span className="text-xs font-mono text-slate-400">APT & Systemd</span>
          </div>

          <div className="space-y-2.5">
            {packages.map((pkg, i) => (
              <div key={i} className="bg-navy-950 p-3 rounded-xl border border-charcoal-700 text-xs font-mono flex items-center justify-between">
                <div>
                  <span className="font-bold text-white">{pkg.name}</span>
                  <span className="text-slate-400 ml-2">({pkg.version})</span>
                </div>
                <StatusBadge status="INSTALLED" size="xs" />
              </div>
            ))}

            <div className="bg-navy-950 p-4 rounded-xl border border-charcoal-700 text-xs font-mono space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-semibold">Service[nginx] Desired State:</span>
                <StatusBadge status="RUNNING" size="xs" />
              </div>
              <div className="text-[11px] text-slate-400 space-y-1">
                <div>Ensure: <strong className="text-emerald-400">running</strong></div>
                <div>Enable: <strong className="text-emerald-400">true (systemd boot enabled)</strong></div>
                <div>Provider: <strong className="text-cyan-300">systemd</strong></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
