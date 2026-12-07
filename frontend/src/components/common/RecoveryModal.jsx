import React, { useState } from 'react';
import { AlertTriangle, Play, ShieldAlert, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const RecoveryModal = ({ isOpen, onClose }) => {
  const { triggerRestartNginx, apiKey, isDemoMode } = useApp();
  const [tokenInput, setTokenInput] = useState(apiKey);
  const [isExecuting, setIsExecuting] = useState(false);
  const [result, setResult] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const handleExecute = async () => {
    setIsExecuting(true);
    setResult(null);
    setCurrentStep(1);

    try {
      // Step simulation for visual feedback
      await new Promise(r => setTimeout(r, 600));
      setCurrentStep(2);
      await new Promise(r => setTimeout(r, 800));
      setCurrentStep(3);
      await new Promise(r => setTimeout(r, 600));
      setCurrentStep(4);

      const res = await triggerRestartNginx(tokenInput);
      setResult({ success: true, data: res });
      setCurrentStep(5);
    } catch (err) {
      setResult({ success: false, error: err.message || 'Execution failed' });
    } finally {
      setIsExecuting(false);
    }
  };

  const steps = [
    { title: "Authenticate privileged action token" },
    { title: "Verify action allow-list (RESTART_NGINX only)" },
    { title: "Execute Ansible playbook 'recover_nginx.yml'" },
    { title: "Perform HTTP 200 OK health check on port 8080" },
    { title: "Commit remediation audit record into SQLite" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-charcoal-850 border border-charcoal-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Execute Approved Nginx Recovery</h3>
            <p className="text-xs text-slate-400 font-mono">Procedure: Ansible Playbook (Least Privilege Execution)</p>
          </div>
        </div>

        {isDemoMode && (
          <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs text-amber-300">
            <strong>Demonstration Mode Active:</strong> This will simulate the execution of the approved Ansible recovery procedure and record a simulated audit entry.
          </div>
        )}

        <div className="space-y-4 text-xs text-slate-300">
          <p>
            In accordance with security requirements, arbitrary shell commands are strictly forbidden. This action executes only the approved Ansible playbook:
          </p>
          <div className="bg-navy-950 border border-charcoal-700/80 p-2.5 rounded-lg font-mono text-[11px] text-cyan-300">
            /usr/bin/ansible-playbook /opt/driftrecover/playbooks/recover_nginx.yml
          </div>

          <div>
            <label className="block text-slate-400 font-mono mb-1 text-[11px]">
              API Authorization Token (Bearer Key):
            </label>
            <input
              type="password"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              disabled={isExecuting}
              className="w-full bg-navy-950 border border-charcoal-700 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
              placeholder="Enter recovery authorization secret"
            />
          </div>

          {/* Execution steps */}
          {(isExecuting || result) && (
            <div className="bg-navy-900/90 border border-charcoal-700/80 rounded-xl p-3 space-y-2">
              <p className="font-mono font-semibold text-slate-300 text-[11px] uppercase tracking-wider">
                Remediation Pipeline:
              </p>
              {steps.map((st, i) => {
                const stepNum = i + 1;
                const isPassed = currentStep > stepNum || (result?.success && currentStep >= stepNum);
                const isCurrent = currentStep === stepNum && isExecuting;

                return (
                  <div key={i} className="flex items-center gap-2 text-[11px]">
                    {isPassed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : isCurrent ? (
                      <Loader2 className="w-4 h-4 text-cyan-400 animate-spin shrink-0" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-slate-600 flex items-center justify-center text-[9px] text-slate-500 shrink-0">
                        {stepNum}
                      </div>
                    )}
                    <span className={isPassed ? 'text-slate-200' : isCurrent ? 'text-cyan-300 font-medium' : 'text-slate-500'}>
                      {st.title}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {result && (
            <div
              className={`p-3 rounded-lg border text-xs font-mono ${
                result.success
                  ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
                  : 'bg-rose-950/60 border-rose-700 text-rose-300'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                {result.success ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                {result.success ? 'RECOVERY & VERIFICATION PASSED' : 'RECOVERY EXECUTION FAILED'}
              </div>
              <p className="mt-1 text-[11px]">
                {result.success
                  ? result.data?.message || 'Nginx restarted successfully and verified via HTTP probe.'
                  : result.error}
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isExecuting}
            className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-charcoal-700 transition"
          >
            {result?.success ? 'Close' : 'Cancel'}
          </button>
          {!result?.success && (
            <button
              onClick={handleExecute}
              disabled={isExecuting || !tokenInput}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-glow-cyan disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {isExecuting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
              {isExecuting ? 'Remediating...' : 'Confirm & Execute'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
