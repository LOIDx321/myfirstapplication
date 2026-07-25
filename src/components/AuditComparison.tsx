import React, { useState } from 'react';
import { AuditReport } from '../types.js';
import { CATEGORY_LABELS, getScoreColorClass } from '../utils/scoreUtils.js';
import { X, ArrowRight, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface AuditComparisonProps {
  history: AuditReport[];
  onClose: () => void;
}

export const AuditComparison: React.FC<AuditComparisonProps> = ({ history, onClose }) => {
  const [reportAId, setReportAId] = useState<string>(history[1]?.id || history[0]?.id || '');
  const [reportBId, setReportBId] = useState<string>(history[0]?.id || '');

  const reportA = history.find((r) => r.id === reportAId) || history[1] || history[0];
  const reportB = history.find((r) => r.id === reportBId) || history[0];

  if (!reportA || !reportB) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md overflow-y-auto font-mono">
      <div className="glass-panel w-full max-w-4xl rounded-xl border border-cyan-500/30 p-6 my-8 shadow-2xl bg-slate-900/95">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-base font-extrabold uppercase tracking-wider text-white flex items-center gap-2">
              Run Comparison
              <span className="rounded border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] text-indigo-400">
                Audit Delta
              </span>
            </h3>
            <p className="text-xs text-slate-400">Compare score improvements and metric shifts across test runs</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Selector Header Grid */}
        <div className="grid grid-cols-2 gap-4 my-5">
          {/* Run A Selection */}
          <div className="rounded-lg border border-slate-800 bg-slate-950 p-3.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Baseline Run (A)</label>
            <select
              value={reportA.id}
              onChange={(e) => setReportAId(e.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-900 p-2 text-xs font-semibold text-white outline-none"
            >
              {history.map((r) => (
                <option key={r.id} value={r.id}>
                  [{r.strategy.toUpperCase()}] {r.url.substring(0, 30)} - {new Date(r.requestedAt).toLocaleTimeString()}
                </option>
              ))}
            </select>
            <div className="mt-2 text-[10px] text-slate-400 truncate">{reportA.url}</div>
          </div>

          {/* Run B Selection */}
          <div className="rounded-lg border border-slate-800 bg-slate-950 p-3.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 block mb-1">Comparison Run (B)</label>
            <select
              value={reportB.id}
              onChange={(e) => setReportBId(e.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-900 p-2 text-xs font-semibold text-white outline-none"
            >
              {history.map((r) => (
                <option key={r.id} value={r.id}>
                  [{r.strategy.toUpperCase()}] {r.url.substring(0, 30)} - {new Date(r.requestedAt).toLocaleTimeString()}
                </option>
              ))}
            </select>
            <div className="mt-2 text-[10px] text-cyan-400 truncate">{reportB.url}</div>
          </div>
        </div>

        {/* Category Scores Comparison */}
        <div className="space-y-2.5 mb-6">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Category Score Comparison</h4>
          <div className="grid grid-cols-1 gap-2">
            {(['performance', 'accessibility', 'best-practices', 'seo', 'pwa'] as const).map((cat) => {
              const scoreA = reportA.scores[cat] ?? 0;
              const scoreB = reportB.scores[cat] ?? 0;
              const diff = scoreB - scoreA;

              return (
                <div
                  key={cat}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs"
                >
                  <span className="font-bold text-slate-200 uppercase tracking-wide w-36">{CATEGORY_LABELS[cat]}</span>

                  <div className="flex items-center space-x-6">
                    {/* Score A */}
                    <div className="w-16 text-center">
                      <span className={`font-black text-sm ${getScoreColorClass(scoreA).text}`}>{scoreA}</span>
                    </div>

                    <ArrowRight className="h-4 w-4 text-slate-600" />

                    {/* Score B */}
                    <div className="w-16 text-center">
                      <span className={`font-black text-sm ${getScoreColorClass(scoreB).text}`}>{scoreB}</span>
                    </div>

                    {/* Delta Badge */}
                    <div className="w-24 flex justify-end">
                      {diff > 0 ? (
                        <span className="flex items-center space-x-1 rounded bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 font-bold text-emerald-400">
                          <TrendingUp className="h-3.5 w-3.5" />
                          <span>+{diff}</span>
                        </span>
                      ) : diff < 0 ? (
                        <span className="flex items-center space-x-1 rounded bg-rose-500/10 border border-rose-500/30 px-2 py-0.5 font-bold text-rose-400">
                          <TrendingDown className="h-3.5 w-3.5" />
                          <span>{diff}</span>
                        </span>
                      ) : (
                        <span className="flex items-center space-x-1 rounded bg-slate-800 px-2 py-0.5 font-bold text-slate-400">
                          <Minus className="h-3.5 w-3.5" />
                          <span>0</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Close Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="rounded border border-slate-700 bg-slate-800 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-700"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
