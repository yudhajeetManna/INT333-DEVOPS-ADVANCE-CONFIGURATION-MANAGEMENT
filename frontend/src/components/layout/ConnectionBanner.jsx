import React, { useState } from 'react';
import { AlertTriangle, Settings, ArrowRight, X, ExternalLink } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ConnectionBanner = () => {
  const { connectionStatus, isDemoMode, setIsDemoMode, setActiveTab, backendUrl } = useApp();
  const [dismissed, setDismissed] = useState(false);

  // If connected, or if demo mode is intentionally on and user dismissed, hide banner
  if (connectionStatus === 'connected' || dismissed) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-navy-900 via-charcoal-850 to-navy-900 border-b border-amber-500/30 px-6 py-3 text-xs text-slate-300 shadow-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <span className="font-semibold text-amber-300">
              {isDemoMode ? "Demonstration Mode Active:" : "Live Ubuntu Backend Disconnected:"}
            </span>{' '}
            {isDemoMode
              ? "Displaying realistic simulated monitoring and incident recovery data for evaluation."
              : `Unable to reach Flask backend at ${backendUrl}. Ensure Ubuntu VM is running with port 5000 reachable.`}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isDemoMode ? (
            <button
              onClick={() => setIsDemoMode(true)}
              className="px-3 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-mono font-medium transition"
            >
              Enable Demo Mode
            </button>
          ) : (
            <button
              onClick={() => {
                setActiveTab('settings');
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded bg-charcoal-800 hover:bg-charcoal-700 text-cyan-300 border border-charcoal-700 text-xs font-mono transition"
            >
              <Settings className="w-3.5 h-3.5" />
              Configure VM IP
            </button>
          )}

          <button
            onClick={() => setDismissed(true)}
            className="p-1 text-slate-500 hover:text-slate-300 transition"
            title="Dismiss notice"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
