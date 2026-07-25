import React from 'react';
import { ScoreMap, AuditCategory } from '../types.js';
import { getScoreColorClass, CATEGORY_LABELS } from '../utils/scoreUtils.js';

interface ScoreOverviewProps {
  scores: ScoreMap;
  activeCategoryFilter: AuditCategory | 'all';
  onSelectCategory: (category: AuditCategory | 'all') => void;
  strategy: 'mobile' | 'desktop';
  url: string;
}

const CATEGORIES: AuditCategory[] = ['performance', 'accessibility', 'best-practices', 'seo', 'pwa'];

export const ScoreOverview: React.FC<ScoreOverviewProps> = ({
  scores,
  activeCategoryFilter,
  onSelectCategory,
  strategy,
  url,
}) => {
  return (
    <div className="glass-panel rounded-xl p-5 border border-slate-800 bg-slate-900/90 shadow-xl">
      {/* Overview Top Info */}
      <div className="mb-5 flex flex-col justify-between gap-2 border-b border-slate-800 pb-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-extrabold uppercase tracking-wider text-white font-mono flex items-center gap-2">
            Audit Overview
            <span className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-300 uppercase">
              {strategy}
            </span>
          </h2>
          <p className="text-xs font-mono text-slate-400 truncate max-w-lg mt-0.5">{url}</p>
        </div>

        {/* Legend */}
        <div className="flex items-center space-x-4 text-xs font-mono">
          <div className="flex items-center space-x-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-slate-300">90-100 (Good)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <span className="text-slate-300">50-89 (Needs Work)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            <span className="text-slate-300">0-49 (Poor)</span>
          </div>
        </div>
      </div>

      {/* Radial Gauges Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 font-mono">
        {CATEGORIES.map((cat) => {
          const score = scores[cat] ?? 0;
          const colorInfo = getScoreColorClass(score);
          const isSelected = activeCategoryFilter === cat;

          return (
            <button
              key={cat}
              onClick={() => onSelectCategory(isSelected ? 'all' : cat)}
              className={`flex flex-col items-center justify-center rounded-lg border p-4 transition-all duration-150 ${
                isSelected
                  ? 'border-cyan-500 bg-cyan-500/10 shadow-lg shadow-cyan-500/10'
                  : 'border-slate-800 bg-slate-950/80 hover:border-slate-700 hover:bg-slate-800/50'
              }`}
            >
              {/* SVG Gauge */}
              <div className="relative flex h-20 w-20 items-center justify-center">
                <svg className="h-full w-full transform -rotate-90" viewBox="0 0 36 36">
                  {/* Background Circle */}
                  <path
                    className="text-slate-800"
                    strokeWidth="3.2"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  {/* Foreground Animated Gauge Path */}
                  <path
                    strokeWidth="3.2"
                    strokeDasharray={`${score}, 100`}
                    strokeLinecap="round"
                    stroke={colorInfo.stroke}
                    fill="none"
                    className="transition-all duration-1000 ease-out"
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                {/* Score Number inside Gauge */}
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className={`text-2xl font-black font-mono tracking-tight ${colorInfo.text}`}>
                    {score}
                  </span>
                </div>
              </div>

              {/* Category Label */}
              <span className="mt-2 text-xs font-bold text-slate-200 uppercase tracking-wider">
                {CATEGORY_LABELS[cat]}
              </span>
              <span className={`mt-0.5 text-[10px] font-semibold uppercase tracking-wider ${colorInfo.text}`}>
                {colorInfo.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
