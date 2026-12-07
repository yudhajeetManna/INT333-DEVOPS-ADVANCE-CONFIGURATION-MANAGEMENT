import React, { useState } from 'react';
import {
  Settings,
  Server,
  Key,
  Globe,
  Clock,
  ToggleLeft,
  ToggleRight,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertTriangle,
  Save,
  HelpCircle,
  Radio,
  Sliders,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SettingsView = () => {
  const {
    backendUrl,
    setBackendUrl,
    apiKey,
    setApiKey,
    nagiosUrl,
    setNagiosUrl,
    pollInterval,
    setPollInterval,
    isDemoMode,
    setIsDemoMode,
    connectionStatus,
    refreshData,
    addToast,
  } = useApp();

  const [urlInput, setUrlInput] = useState(backendUrl);
  const [keyInput, setKeyInput] = useState(apiKey);
  const [nagiosInput, setNagiosInput] = useState(nagiosUrl);
  const [pollInput, setPollInput] = useState(pollInterval);
  const [testingConnection, setTestingConnection] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const handleSave = () => {
    setBackendUrl(urlInput);
    setApiKey(keyInput);
    setNagiosUrl(nagiosInput);
    setPollInterval(pollInput);
    addToast('Configuration settings saved successfully.', 'success');
  };

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setTestResult(null);

    const startTime = performance.now();
    try {
      const res = await fetch(`${urlInput.replace(/\/+$/, '')}/api/health`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${keyInput}`,
        },
      });

      const latency = Math.round(performance.now() - startTime);

      if (res.ok) {
        const data = await res.json();
        setTestResult({
          success: true,
          latency,
          message: `Connected successfully to Ubuntu Flask backend (HTTP 200 OK in ${latency}ms). Host status: ${data.status || 'UP'}.`,
        });
        addToast(`Connection ping passed (${latency}ms)`, 'success');
      } else {
        setTestResult({
          success: false,
          latency,
          message: `Backend returned HTTP status ${res.status}: ${res.statusText}`,
        });
      }
    } catch (err) {
      const latency = Math.round(performance.now() - startTime);
      setTestResult({
        success: false,
        latency,
        message: `Failed to connect to ${urlInput}: ${err.message}. Check that Ubuntu VM is running, Flask is started on port 5000, and VMware networking allows host-to-guest traffic.`,
      });
    } finally {
      setTestingConnection(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Top Banner */}
      <div className="rounded-2xl bg-gradient-to-b from-charcoal-850/90 to-charcoal-900/95 border border-charcoal-750/80 p-6 shadow-card">
        <h3 className="text-base font-bold font-mono text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-cyan-400" />
          Environment & Host Connection Settings
        </h3>
        <p className="text-xs text-slate-400 font-mono mt-0.5">
          Configure the integration parameters between your Windows development frontend and the Ubuntu VMware guest server
        </p>
      </div>

      {/* Main Settings Form */}
      <div className="rounded-2xl bg-gradient-to-b from-charcoal-850/90 to-charcoal-900/95 border border-charcoal-750/80 p-6 shadow-card space-y-6">
        {/* Demonstration Mode Switch */}
        <div className="p-4 rounded-xl bg-navy-950/90 border border-charcoal-700/80 flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold font-mono text-white">Demonstration Simulation Mode</span>
              {isDemoMode ? (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold">
                  ACTIVE
                </span>
              ) : (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold">
                  DISABLED (LIVE VM)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 font-mono">
              When enabled, the dashboard displays high-fidelity simulated monitoring data for evaluation. Turn OFF to stream live telemetry from the Ubuntu VMware guest.
            </p>
          </div>

          <button
            onClick={() => setIsDemoMode(!isDemoMode)}
            className="text-cyan-400 hover:text-cyan-300 transition"
          >
            {isDemoMode ? (
              <ToggleRight className="w-10 h-10 text-cyan-400" />
            ) : (
              <ToggleLeft className="w-10 h-10 text-slate-600" />
            )}
          </button>
        </div>

        {/* Ubuntu VM REST API Base URL */}
        <div className="space-y-1.5">
          <label className="block text-xs font-mono font-semibold text-slate-300 flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5 text-cyan-400" />
            Ubuntu VMware Backend API Base URL:
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="http://192.168.1.150:5000"
              className="flex-1 px-3 py-2 rounded-xl bg-navy-950 border border-charcoal-700 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
            />
            <button
              onClick={handleTestConnection}
              disabled={testingConnection}
              className="px-4 py-2 rounded-xl bg-charcoal-800 hover:bg-charcoal-750 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-medium flex items-center gap-1.5 transition disabled:opacity-50"
            >
              {testingConnection ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Radio className="w-3.5 h-3.5" />}
              {testingConnection ? 'Testing...' : 'Test Ping'}
            </button>
          </div>
          <p className="text-[11px] text-slate-500 font-mono">
            Do not use localhost unless VMware port forwarding is configured. Use your guest IP from <code>ip a</code> inside Ubuntu.
          </p>
        </div>

        {/* Test Result Message */}
        {testResult && (
          <div
            className={`p-3.5 rounded-xl border text-xs font-mono ${
              testResult.success
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 shadow-glow-green'
                : 'bg-rose-950/60 border-rose-500/50 text-rose-300 shadow-glow-red'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {testResult.success ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {testResult.success ? 'PING SUCCESSFUL' : 'CONNECTION FAILED'}
            </div>
            <p className="mt-1 text-[11px] leading-relaxed">{testResult.message}</p>
          </div>
        )}

        {/* API Authorization Secret Token */}
        <div className="space-y-1.5">
          <label className="block text-xs font-mono font-semibold text-slate-300 flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5 text-amber-400" />
            Privileged Remediation Authorization Token:
          </label>
          <input
            type="password"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-charcoal-700 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
          />
          <p className="text-[11px] text-slate-500 font-mono">
            Transmitted as Bearer token header to <code>POST /api/recovery/restart-nginx</code> for authorized remediation.
          </p>
        </div>

        {/* Nagios Core Web UI URL */}
        <div className="space-y-1.5">
          <label className="block text-xs font-mono font-semibold text-slate-300 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            Nagios Core 4.5.14 Web Interface URL:
          </label>
          <input
            type="text"
            value={nagiosInput}
            onChange={(e) => setNagiosInput(e.target.value)}
            placeholder="http://192.168.1.150/nagios"
            className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-charcoal-700 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
          />
        </div>

        {/* Polling Interval */}
        <div className="space-y-1.5">
          <label className="block text-xs font-mono font-semibold text-slate-300 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-blue-400" />
            Live Status Polling Interval:
          </label>
          <select
            value={pollInput}
            onChange={(e) => setPollInput(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-charcoal-700 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
          >
            <option value={3000}>3 seconds (Rapid Monitoring)</option>
            <option value={5000}>5 seconds (Recommended Default)</option>
            <option value={10000}>10 seconds (Low Overhead)</option>
            <option value={30000}>30 seconds (Passive)</option>
          </select>
        </div>

        {/* Save button */}
        <div className="pt-4 border-t border-charcoal-750/80 flex justify-end">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-mono font-bold shadow-glow-cyan transition"
          >
            <Save className="w-4 h-4" />
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
};
