import React, { useState } from 'react';
import { MetricItem } from '../types.js';
import { getCategoryBadge } from '../utils/scoreUtils.js';
import { Info, HelpCircle, X } from 'lucide-react';

interface MetricsGridProps {
  metrics: MetricItem[];
}

export const MetricsGrid: React.FC<MetricsGridProps> = ({ metrics }) => {
  const [selectedMetric, setSelectedMetric] = useState<MetricItem | null>(null);

  return (
    <div className="glass-panel rounded-xl p-5 border border-slate-800 bg-slate-900/90 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-extrabold uppercase tracking-wider text-white font-mono">
            Core Web Vitals & Metrics
          </h3>
          <p className="text-xs font-mono text-slate-400">Lab & field diagnostic measurements evaluated during audit</p>
        </div>
      </div>

      {/* Grid of Metric Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 font-mono">
        {metrics.map((metric) => {
          const badge = getCategoryBadge(metric.category);
          const borderLeftColor = 
            metric.category === 'good'
              ? 'border-l-emerald-500'
              : metric.category === 'needs-improvement'
              ? 'border-l-amber-500'
              : 'border-l-rose-500';

          return (
            <div
              key={metric.id}
              onClick={() => setSelectedMetric(metric)}
              className={`group relative cursor-pointer rounded-lg border border-slate-800 border-l-4 ${borderLeftColor} bg-slate-950/80 p-3.5 transition duration-150 hover:border-slate-700 hover:bg-slate-800/60`}
            >
              <div className="flex items-start justify-between">
                <span className="text-xs font-semibold text-slate-300 truncate pr-2">{metric.title}</span>
                <button
                  type="button"
                  className="text-slate-500 transition hover:text-cyan-400"
                  title="View metric details"
                >
                  <Info className="h-4 w-4" />
                </button>
              </div>

              {/* Value & Badge */}
              <div className="mt-2.5 flex items-baseline justify-between">
                <span className="text-xl font-black text-white font-mono">{metric.displayValue}</span>
                <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badge.colorClass}`}>
                  {badge.badgeText}
                </span>
              </div>

              {/* Score Bar */}
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded bg-slate-800">
                <div
                  className={`h-full transition-all duration-500 ${
                    metric.category === 'good'
                      ? 'bg-emerald-500'
                      : metric.category === 'needs-improvement'
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${Math.round(metric.score * 100)}%` }}
                />
              </div>

              <p className="mt-2 text-[11px] font-sans text-slate-400 line-clamp-2">{metric.description}</p>
            </div>
          );
        })}
      </div>

      {/* Metric Detail Dialog */}
      {selectedMetric && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md rounded-xl border border-cyan-500/30 p-6 shadow-2xl font-mono">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <HelpCircle className="h-5 w-5 text-cyan-400" />
                <h4 className="text-sm font-bold uppercase text-white">{selectedMetric.title}</h4>
              </div>
              <button
                onClick={() => setSelectedMetric(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Current Measured Value:</span>
                <div className="text-2xl font-black text-cyan-400">{selectedMetric.displayValue}</div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300 font-sans leading-relaxed">
                {selectedMetric.description}
              </div>

              <div className="space-y-1.5 pt-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">Google CWV Thresholds:</span>
                <div className="grid grid-cols-3 gap-2 text-[10px]">
                  <div className="rounded border border-emerald-500/30 bg-emerald-500/10 p-2 text-center text-emerald-400">
                    <div className="font-bold">Good</div>
                    <div>Score &gt; 90%</div>
                  </div>
                  <div className="rounded border border-amber-500/30 bg-amber-500/10 p-2 text-center text-amber-400">
                    <div className="font-bold">Needs Work</div>
                    <div>Score 50-89%</div>
                  </div>
                  <div className="rounded border border-rose-500/30 bg-rose-500/10 p-2 text-center text-rose-400">
                    <div className="font-bold">Poor</div>
                    <div>Score &lt; 50%</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setSelectedMetric(null)}
                className="rounded border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
