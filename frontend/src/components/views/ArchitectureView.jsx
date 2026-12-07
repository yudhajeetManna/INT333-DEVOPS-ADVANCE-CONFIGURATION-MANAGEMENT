import React, { useState } from 'react';
import {
  Network,
  Server,
  Activity,
  PlayCircle,
  ShieldCheck,
  CheckCircle2,
  Database,
  Cpu,
  ArrowRight,
  Info,
  Layers,
  Sparkles,
} from 'lucide-react';

export const ArchitectureView = () => {
  const [selectedNode, setSelectedNode] = useState('nagios');

  const nodes = [
    {
      id: 'nginx',
      label: '1. Nginx Server',
      sub: 'Monitored Target',
      port: 'Port 8080',
      role: 'Production Linux web server process serving HTTP traffic on TCP port 8080.',
      config: '/etc/nginx/sites-available/driftrecover',
      command: 'systemctl status nginx',
      status: 'MONITORED WORKLOAD',
    },
    {
      id: 'nagios',
      label: '2. Nagios Core',
      sub: 'Active Detection',
      port: 'v4.5.14',
      role: 'Executes check_http polling. Manages SOFT -> HARD CRITICAL state transitions (3 retries).',
      config: '/usr/local/nagios/etc/objects/driftrecover.cfg',
      command: '/usr/local/nagios/libexec/check_http -H 127.0.0.1 -p 8080',
      status: 'DETECTION ENGINE',
    },
    {
      id: 'eventhandler',
      label: '3. Event Handler',
      sub: 'Remediation Broker',
      port: 'POSIX Bash',
      role: 'Nagios event handler script invoked automatically when HARD CRITICAL state occurs.',
      config: '/usr/local/nagios/libexec/eventhandlers/handle_nginx_down.sh',
      command: 'handle_nginx_down.sh CRITICAL HARD 3',
      status: 'EVENT BROKER',
    },
    {
      id: 'ansible',
      label: '4. Ansible Engine',
      sub: 'Approved Playbook',
      port: 'v2.12+',
      role: 'Executes allow-listed recovery playbook: cleans locks, validates syntax, restarts Nginx daemon.',
      config: '/opt/driftrecover/playbooks/recover_nginx.yml',
      command: 'ansible-playbook /opt/driftrecover/playbooks/recover_nginx.yml -c local',
      status: 'REMEDIATION ENGINE',
    },
    {
      id: 'nginx_restarted',
      label: '5. Nginx Restored',
      sub: 'Systemd Unit',
      port: 'systemctl',
      role: 'Systemd restarts nginx.service, binds port 8080, and accepts incoming connections.',
      config: '/lib/systemd/system/nginx.service',
      command: 'systemctl restart nginx',
      status: 'RESTORED DAEMON',
    },
    {
      id: 'verification',
      label: '6. Verification Probe',
      sub: 'Health Check',
      port: 'HTTP 200',
      role: 'Automated verification probe issues HTTP GET to verify 200 OK before marking recovery complete.',
      config: 'curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8080',
      command: 'curl -I http://127.0.0.1:8080',
      status: 'VERIFICATION PASSED',
    },
    {
      id: 'sqlite',
      label: '7. SQLite DB',
      sub: 'Audit Ledger',
      port: 'Storage',
      role: 'Appends immutable audit record with detection timestamp, execution duration, and verification pass/fail.',
      config: '/var/lib/driftrecover/incidents.db',
      command: 'sqlite3 /var/lib/driftrecover/incidents.db "SELECT * FROM incidents;"',
      status: 'REGULATORY AUDIT',
    },
  ];

  const puppetNode = {
    id: 'puppet',
    label: 'Puppet Configuration Governance',
    sub: 'Desired State Baseline',
    port: 'v7.24.0',
    role: 'Operates in parallel to continuously detect and correct configuration drift (package version, config file content, permissions, systemd state).',
    config: '/etc/puppetlabs/code/environments/production/manifests/site.pp',
    command: 'puppet agent -t',
    status: 'PARALLEL GOVERNANCE',
  };

  const activeNodeData = [...nodes, puppetNode].find((n) => n.id === selectedNode) || nodes[1];

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="rounded-2xl bg-gradient-to-b from-charcoal-850/90 to-charcoal-900/95 border border-charcoal-750/80 p-5 shadow-card">
        <h3 className="text-base font-bold font-mono text-white flex items-center gap-2">
          <Network className="w-5 h-5 text-cyan-400" />
          DRIFTRECOVER High-Fidelity Closed-Loop Architecture
        </h3>
        <p className="text-xs text-slate-400 font-mono mt-0.5">
          Detection &rarr; HARD state &rarr; Event handler &rarr; Ansible &rarr; Restoration &rarr; HTTP verification &rarr; SQLite audit &bull; Governed by Puppet desired state
        </p>
      </div>

      {/* Interactive Main Architecture Flow */}
      <div className="rounded-2xl bg-gradient-to-b from-charcoal-850/90 to-charcoal-900/95 border border-charcoal-750/80 p-6 shadow-card space-y-6">
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-glow-cyan" />
            A. Closed-Loop Incident Remediation & Verification Sequence
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3 relative">
            {nodes.map((node, idx) => {
              const isSelected = selectedNode === node.id;
              return (
                <div
                  key={node.id}
                  onClick={() => setSelectedNode(node.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'bg-blue-600/25 border-cyan-400 shadow-glow-cyan scale-105 z-10'
                      : 'bg-navy-950/90 border-charcoal-700/80 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-charcoal-800 text-slate-300">
                      Step {idx + 1}
                    </span>
                    <span className="text-[9px] font-mono text-emerald-400 font-bold">
                      {node.port}
                    </span>
                  </div>
                  <h5 className="text-xs font-bold font-mono text-white leading-tight">
                    {node.label}
                  </h5>
                  <p className="text-[10px] text-slate-400 mt-1">{node.sub}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Puppet Component */}
        <div className="pt-4 border-t border-charcoal-750/60">
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-400 mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-400 shadow-glow-purple" />
            B. Configuration Management Component (Baseline & Drift Correction)
          </h4>

          <div
            onClick={() => setSelectedNode('puppet')}
            className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              selectedNode === 'puppet'
                ? 'bg-indigo-950/40 border-indigo-400 shadow-lg'
                : 'bg-navy-950/90 border-charcoal-700/80 hover:border-slate-500'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                <Cpu className="w-6 h-6" />
              </div>
              <div>
                <h5 className="text-sm font-bold font-mono text-white">
                  Puppet Configuration Management Engine
                </h5>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Operates continuously to audit file permissions, package versions, and enforce baseline configs
                </p>
              </div>
            </div>

            <span className="text-xs font-mono text-indigo-300 font-semibold px-3 py-1 rounded bg-indigo-900/40 border border-indigo-700 self-start sm:self-auto">
              DESIRED STATE ENFORCEMENT
            </span>
          </div>
        </div>

        {/* Selected Component Technical Telemetry Box */}
        <div className="p-5 rounded-xl bg-navy-950/90 border border-charcoal-750/90 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-charcoal-800">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-cyan-400" />
              <h5 className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                Component Telemetry: {activeNodeData.label}
              </h5>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-charcoal-800 text-cyan-300">
              {activeNodeData.status}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
            <div>
              <span className="text-slate-500 block text-[10px] font-bold">RESPONSIBILITY:</span>
              <p className="text-slate-200 mt-1 leading-relaxed text-[11px]">{activeNodeData.role}</p>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] font-bold">CONFIGURATION FILE / TARGET:</span>
              <p className="text-cyan-300 bg-charcoal-900/90 p-2 rounded-lg border border-charcoal-750 mt-1 break-all text-[11px]">
                {activeNodeData.config}
              </p>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] font-bold">CLI VERIFICATION COMMAND:</span>
              <p className="text-emerald-400 bg-charcoal-900/90 p-2 rounded-lg border border-charcoal-750 mt-1 break-all text-[11px]">
                {activeNodeData.command}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
