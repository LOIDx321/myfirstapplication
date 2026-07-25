import React from 'react';
import { Activity, Key, History, ShieldCheck, Zap } from 'lucide-react';

interface NavbarProps {
  onOpenApiKeyModal: () => void;
  onOpenHistoryDrawer: () => void;
  onOpenComparisonModal: () => void;
  hasApiKey: boolean;
  historyCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenApiKeyModal,
  onOpenHistoryDrawer,
  onOpenComparisonModal,
  hasApiKey,
  historyCount,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-[#0b0f19]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand Header */}
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 shadow-sm">
            <Zap className="h-5 w-5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center space-x-2.5">
              <span className="text-base font-extrabold tracking-wider text-white uppercase font-mono">
                Lighthouse <span className="text-cyan-400">Debugger</span>
              </span>
              {/* Status Pulse Indicator */}
              <div className="flex items-center space-x-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-400">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
                </span>
                <span>SSE LIVE</span>
              </div>
            </div>
            <p className="text-[11px] font-mono text-slate-400 hidden sm:block">
              Web Auditing & Core Web Vitals Inspector
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3 font-mono">
          {/* Compare Runs Button */}
          {historyCount >= 2 && (
            <button
              onClick={onOpenComparisonModal}
              className="flex items-center space-x-1.5 rounded-md border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/20"
              title="Compare previous audit runs"
            >
              <Activity className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Compare Runs</span>
            </button>
          )}

          {/* Audit History Button */}
          <button
            onClick={onOpenHistoryDrawer}
            className="relative flex items-center space-x-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
          >
            <History className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden sm:inline">History</span>
            {historyCount > 0 && (
              <span className="flex h-4 min-w-[16px] items-center justify-center rounded bg-cyan-500 px-1 text-[10px] font-bold text-slate-950">
                {historyCount}
              </span>
            )}
          </button>

          {/* API Key Settings Button */}
          <button
            onClick={onOpenApiKeyModal}
            className={`flex items-center space-x-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
              hasApiKey
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
            }`}
          >
            <Key className={`h-3.5 w-3.5 ${hasApiKey ? 'text-emerald-400' : 'text-slate-400'}`} />
            <span className="hidden sm:inline">{hasApiKey ? 'API Key Active' : 'API Key'}</span>
            {hasApiKey && <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />}
          </button>
        </div>
      </div>
    </header>
  );
};
