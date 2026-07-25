import React from 'react';
import { DiagnosticItem } from '../types.js';
import { Shield, FileCode, Layers, Server, Lock } from 'lucide-react';

interface DiagnosticsProps {
  diagnostics: DiagnosticItem[];
  meta: {
    title?: string;
    description?: string;
    viewport?: string;
    serverHeader?: string;
    sslValid?: boolean;
    httpVersion?: string;
    totalRequestCount?: number;
    totalByteWeight?: number;
  };
}

export const Diagnostics: React.FC<DiagnosticsProps> = ({ diagnostics, meta }) => {
  return (
    <div className="glass-panel rounded-xl p-5 border border-slate-800 bg-slate-900/90 shadow-xl space-y-4 font-mono">
      <div className="border-b border-slate-800 pb-3">
        <h3 className="text-base font-extrabold uppercase tracking-wider text-white flex items-center gap-2">
          Diagnostics & Environment
          <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] text-cyan-400">
            System Probes
          </span>
        </h3>
        <p className="text-xs text-slate-400">Server response, security headers, DOM weight, and HTTP metadata</p>
      </div>

      {/* Meta Highlights Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
          <div className="flex items-center space-x-1.5 text-[10px] uppercase font-bold text-slate-400">
            <Lock className={`h-3.5 w-3.5 ${meta.sslValid ? 'text-emerald-400' : 'text-amber-400'}`} />
            <span>SSL Security</span>
          </div>
          <div className="mt-1 text-xs font-bold text-white">
            {meta.sslValid ? 'Valid HTTPS' : 'Insecure HTTP'}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
          <div className="flex items-center space-x-1.5 text-[10px] uppercase font-bold text-slate-400">
            <Server className="h-3.5 w-3.5 text-cyan-400" />
            <span>Server / Protocol</span>
          </div>
          <div className="mt-1 text-xs font-bold text-white truncate">
            {meta.httpVersion || 'HTTP/2'}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
          <div className="flex items-center space-x-1.5 text-[10px] uppercase font-bold text-slate-400">
            <Layers className="h-3.5 w-3.5 text-indigo-400" />
            <span>Request Count</span>
          </div>
          <div className="mt-1 text-xs font-bold text-white">
            {meta.totalRequestCount || 1} Requests
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
          <div className="flex items-center space-x-1.5 text-[10px] uppercase font-bold text-slate-400">
            <FileCode className="h-3.5 w-3.5 text-amber-400" />
            <span>Viewport Config</span>
          </div>
          <div className="mt-1 text-xs font-bold text-white truncate">
            {meta.viewport || 'Configured'}
          </div>
        </div>
      </div>

      {/* Diagnostics Items List */}
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {diagnostics.map((diag) => (
          <div key={diag.id} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5">
            <div className="flex items-start justify-between">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wide">{diag.title}</span>
              {diag.displayValue && (
                <span className="rounded bg-slate-800 border border-slate-700 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                  {diag.displayValue}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs font-sans text-slate-400">{diag.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
