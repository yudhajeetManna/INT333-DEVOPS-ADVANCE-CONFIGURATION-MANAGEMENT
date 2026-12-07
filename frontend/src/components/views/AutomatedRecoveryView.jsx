import React, { useState } from 'react';
import {
  PlayCircle,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Terminal,
  Activity,
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TerminalLog } from '../common/TerminalLog';
import { StatusBadge } from '../common/StatusBadge';

export const AutomatedRecoveryView = ({ onOpenRecoveryModal }) => {
  const { recoveryLogsData, isDemoMode, addToast } = useApp();
  const [activeTabFilter, setActiveTabFilter] = useState('ALL');
  const [simulatingPipeline, setSimulatingPipeline] = useState(false);
  const [activeSimStep, setActiveSimStep] = useState(null);

  const steps = recoveryLogsData.steps || [];
  const logs = recoveryLogsData.logs || '';

  const runPipelineSimulation = async () => {
    setSimulatingPipeline(true);
    addToast('Starting interactive 7-step remediation simulation...', 'info');

    for (let i = 1; i <= 7; i++) {
      setActiveSimStep(i);
      await new Promise((r) => setTimeout(r, 650));
    }

    addToast('Automated recovery & HTTP verification passed successfully!', 'success');
    setSimulatingPipeline(false);
    setActiveSimStep(null);
  };

  return (
    <div className="space-y-6">
      {/* Visual Pipeline Flow Header */}
      <div className="rounded-2xl bg-gradient-to-b from-charcoal-850/90 to-charcoal-900/95 border border-charcoal-750/80 p-6 shadow-card backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-5 border-b border-charcoal-750/60 mb-6 gap-4">
          <div>
            <h3 className="text-base font-bold font-mono text-white uppercase tracking-wider flex items-center gap-2">
              <PlayCircle className="w-5 h-5 text-cyan-400" />
              Closed-Loop 7-Step Self-Healing Workflow
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Incident detection &rarr; HARD state &rarr; Event handler &rarr; Ansible playbook &rarr; Nginx restart &rarr; HTTP verification &rarr; SQLite commit
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={runPipelineSimulation}
              disabled={simulatingPipeline}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-charcoal-800 hover:bg-charcoal-750 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-medium transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>{simulatingPipeline ? `Simulating Step ${activeSimStep}/7...` : 'Run Workflow Demo'}</span>
            </button>

            <button
              onClick={onOpenRecoveryModal}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-mono font-bold shadow-glow-cyan transition"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Execute Playbook
            </button>
          </div>
        </div>

        {/* 7-Step Interactive Pipeline DAG */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3 mb-6 relative">
          {steps.map((st, i) => {
            const isSimActive = activeSimStep === st.step;
            const isCompleted = activeSimStep ? activeSimStep > st.step : true;

            return (
              <div
                key={st.step}
                className={`rounded-xl p-3.5 flex flex-col justify-between transition-all duration-300 relative border ${
                  isSimActive
                    ? 'bg-blue-600/25 border-cyan-400 shadow-glow-cyan scale-105 z-10'
                    : 'bg-navy-950/90 border-charcoal-700/80 hover:border-slate-500'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                        isSimActive
                          ? 'bg-cyan-400 text-navy-950 shadow-glow-cyan animate-pulse'
                          : 'bg-blue-600/20 text-cyan-300 border border-blue-500/40'
                      }`}
                    >
                      {st.step}
                    </span>
                    {isSimActive ? (
                      <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : null}
                  </div>

                  <h4 className="text-xs font-bold text-white font-mono leading-tight mb-1">
                    {st.name}
                  </h4>
                  <p className="text-[10px] font-mono text-cyan-400 mb-2 font-semibold">{st.component}</p>
                  <p className="text-[10px] text-slate-400 leading-normal">{st.description}</p>
                </div>

                {st.timestamp && (
                  <div className="mt-3 pt-2 border-t border-charcoal-800 text-[9px] font-mono text-slate-500 flex justify-between">
                    <span>Lat: 0.4s</span>
                    <span>{st.timestamp}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Security callout banner */}
        <div className="p-4 rounded-xl bg-navy-950/90 border border-charcoal-700/80 flex items-start gap-3.5 text-xs">
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h5 className="font-bold text-white font-mono flex items-center gap-2">
              Security Guarantee: Least Privilege & Non-Arbitrary Execution
            </h5>
            <p className="text-slate-300 font-mono text-[11px] leading-relaxed">
              The DRIFTRECOVER web interface prohibits arbitrary shell command input. Remediations are bound strictly to an immutable allow-list (<code className="text-cyan-300 bg-charcoal-900 px-1 py-0.5 rounded">RESTART_NGINX</code>) triggering fixed executable arguments (<code className="text-cyan-300 bg-charcoal-900 px-1 py-0.5 rounded">/usr/bin/ansible-playbook /opt/driftrecover/playbooks/recover_nginx.yml</code>) without shell interpolation.
            </p>
          </div>
        </div>
      </div>

      {/* Terminal Log Console */}
      <TerminalLog logs={logs} title="Automated Remediation Execution Stream (Ubuntu VM)" maxHeight="h-96" />
    </div>
  );
};
