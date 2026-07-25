import React from 'react';
import { AuditReport } from '../types.js';
import { getScoreColorClass } from '../utils/scoreUtils.js';
import { History, X, Trash2, Smartphone, Monitor, ChevronRight } from 'lucide-react';

interface HistoryDrawerProps {
  history: AuditReport[];
  onSelectReport: (report: AuditReport) => void;
  onClearHistory: () => void;
  onClose: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  history,
  onSelectReport,
  onClearHistory,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm font-mono">
      <div className="glass-panel h-full w-full max-w-md border-l border-slate-800 p-6 shadow-2xl flex flex-col bg-slate-900/95">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <History className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Audit History</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto my-4 space-y-2 pr-1">
          {history.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              No previous audit runs found in history.
            </div>
          ) : (
            history.map((report) => {
              const perfScore = report.scores.performance ?? 0;
              const colorInfo = getScoreColorClass(perfScore);

              return (
                <div
                  key={report.id}
                  onClick={() => {
                    onSelectReport(report);
                    onClose();
                  }}
                  className="group flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-950/80 p-3 transition hover:border-slate-700 hover:bg-slate-800/60"
                >
                  <div className="flex items-start space-x-3 truncate">
                    <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded border border-slate-700 bg-slate-800 text-slate-300">
                      {report.strategy === 'mobile' ? (
                        <Smartphone className="h-3.5 w-3.5" />
                      ) : (
                        <Monitor className="h-3.5 w-3.5" />
                      )}
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-bold text-slate-200 truncate group-hover:text-cyan-300">
                        {report.url}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {new Date(report.requestedAt).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 pl-2">
                    <span
                      className={`flex h-6 w-8 items-center justify-center rounded border font-mono text-xs font-black ${colorInfo.bg} ${colorInfo.border} ${colorInfo.text}`}
                    >
                      {perfScore}
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-600 group-hover:text-white" />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {history.length > 0 && (
          <div className="pt-3 border-t border-slate-800 flex justify-between items-center text-xs">
            <button
              onClick={onClearHistory}
              className="flex items-center space-x-1.5 font-bold text-rose-400 hover:text-rose-300 uppercase tracking-wider"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear History</span>
            </button>
            <span className="text-[10px] text-slate-500">{history.length} saved runs</span>
          </div>
        )}
      </div>
    </div>
  );
};
