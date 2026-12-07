import React, { useState, useRef, useEffect } from 'react';
import { Terminal, Copy, Check, Trash2 } from 'lucide-react';

export const TerminalLog = ({ logs, title = "System Recovery Logs", maxHeight = "h-80" }) => {
  const [copied, setCopied] = useState(false);
  const logEndRef = useRef(null);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(logs || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = (logs || '').split('\n').filter(Boolean);

  const renderColoredLine = (line, idx) => {
    let textColor = 'text-slate-300';
    if (line.includes('[ERROR]') || line.includes('FAILED') || line.includes('fatal')) {
      textColor = 'text-rose-400 font-semibold';
    } else if (line.includes('[WARN]') || line.includes('WARNING')) {
      textColor = 'text-amber-400';
    } else if (line.includes('[SUCCESS]') || line.includes('HTTP 200 OK') || line.includes('ok=') || line.includes('PASSED')) {
      textColor = 'text-emerald-400 font-medium';
    } else if (line.includes('[INFO]') || line.includes('PLAY') || line.includes('TASK')) {
      textColor = 'text-cyan-300';
    }

    return (
      <div key={idx} className="leading-relaxed hover:bg-navy-900/60 px-2 py-0.5 rounded transition-colors font-mono text-xs">
        <span className="text-slate-600 select-none mr-3">{String(idx + 1).padStart(2, '0')}</span>
        <span className={textColor}>{line}</span>
      </div>
    );
  };

  return (
    <div className="bg-navy-950 border border-charcoal-700/80 rounded-xl overflow-hidden shadow-2xl">
      {/* Terminal Header */}
      <div className="bg-charcoal-900/90 px-4 py-2.5 border-b border-charcoal-700/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 mr-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block"></span>
          </div>
          <Terminal className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-mono font-medium text-slate-300">{title}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-1 text-[11px] font-mono px-2 py-1 rounded bg-charcoal-800 text-slate-300 hover:bg-charcoal-700 hover:text-white border border-charcoal-700 transition"
            title="Copy logs"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Terminal Body */}
      <div className={`p-4 overflow-y-auto ${maxHeight} font-mono text-xs space-y-0.5 bg-navy-950/95`}>
        {lines.length > 0 ? (
          lines.map((line, idx) => renderColoredLine(line, idx))
        ) : (
          <div className="text-slate-500 italic py-4 text-center">No logs recorded yet.</div>
        )}
        <div ref={logEndRef} />
      </div>
    </div>
  );
};
