import React, { useState } from 'react';
import { OpportunityItem, AuditCategory } from '../types.js';
import { formatBytes, formatMs } from '../utils/scoreUtils.js';
import { ChevronDown, ChevronUp, Copy, Check, Code2, AlertTriangle, Sparkles } from 'lucide-react';

interface OpportunitiesProps {
  opportunities: OpportunityItem[];
  activeCategoryFilter: AuditCategory | 'all';
}

export const Opportunities: React.FC<OpportunitiesProps> = ({
  opportunities,
  activeCategoryFilter,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = activeCategoryFilter === 'all'
    ? opportunities
    : opportunities.filter((op) => op.category === activeCategoryFilter);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (filtered.length === 0) {
    return (
      <div className="glass-panel flex flex-col items-center justify-center rounded-2xl p-8 text-center">
        <Sparkles className="h-10 w-10 text-emerald-400 mb-2" />
        <h4 className="text-base font-bold text-white">No Critical Savings Identified</h4>
        <p className="text-xs text-gray-400 mt-1 max-w-md">
          Great job! The audited page passes major automated opportunity rules in this category.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-xl p-5 border border-slate-800 bg-slate-900/90 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-extrabold uppercase tracking-wider text-white font-mono flex items-center gap-2">
            Opportunities & Code Fixes
            <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-mono text-amber-400">
              {filtered.length} Recommendations
            </span>
          </h3>
          <p className="text-xs font-mono text-slate-400">Actionable code optimizations and estimated resource savings</p>
        </div>
      </div>

      <div className="space-y-2.5">
        {filtered.map((op) => {
          const isExpanded = expandedId === op.id;
          const hasCodeFix = !!op.details?.codeFixRecommendation;

          return (
            <div
              key={op.id}
              className="rounded-lg border border-slate-800 bg-slate-950/80 transition hover:border-slate-700 font-mono"
            >
              {/* Header Card Bar */}
              <div
                onClick={() => toggleExpand(op.id)}
                className="flex cursor-pointer items-center justify-between p-3.5"
              >
                <div className="flex items-start space-x-3">
                  <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded border border-amber-500/30 bg-amber-500/10 text-amber-400">
                    <AlertTriangle className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide">{op.title}</h4>
                    <p className="mt-0.5 text-xs font-sans text-slate-400 line-clamp-2">{op.description}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 pl-2">
                  {/* Savings Badges */}
                  {op.savingsMs && (
                    <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 whitespace-nowrap">
                      Save {formatMs(op.savingsMs)}
                    </span>
                  )}
                  {op.savingsBytes && (
                    <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold text-cyan-400 whitespace-nowrap">
                      Save {formatBytes(op.savingsBytes)}
                    </span>
                  )}

                  <button className="text-slate-400 hover:text-white">
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Expandable Code Fix & Details Body */}
              {isExpanded && (
                <div className="border-t border-slate-800 bg-slate-900/90 p-4 space-y-3 rounded-b-lg font-mono">
                  {/* Code Recommendation Box */}
                  {hasCodeFix && (
                    <div className="rounded-lg border border-cyan-500/30 bg-slate-950 p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center space-x-1.5 text-xs font-bold text-cyan-400 uppercase tracking-wide">
                          <Code2 className="h-3.5 w-3.5" />
                          <span>Recommended Code Fix</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            copyCode(op.details!.codeFixRecommendation!, op.id);
                          }}
                          className="flex items-center space-x-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-200 hover:bg-slate-700"
                        >
                          {copiedId === op.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy Fix</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="overflow-x-auto rounded bg-black p-3 font-mono text-xs text-emerald-400 leading-relaxed border border-slate-800">
                        {op.details!.codeFixRecommendation}
                      </pre>
                    </div>
                  )}

                  {/* Affected Resource Items */}
                  {op.details?.items && op.details.items.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Affected Resources:</span>
                      <div className="mt-1.5 space-y-1 max-h-48 overflow-y-auto pr-1">
                        {op.details.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between rounded border border-slate-800 bg-slate-950/90 px-2.5 py-1 text-xs text-slate-300"
                          >
                            <span className="truncate max-w-xs sm:max-w-md text-cyan-300">
                              {item.url || item.nodeLabel || item.snippet || `Item #${idx + 1}`}
                            </span>
                            <div className="flex items-center space-x-2 text-[10px] text-slate-400">
                              {item.totalBytes && <span>{formatBytes(item.totalBytes)}</span>}
                              {item.wastedMs && <span className="text-amber-400">+{formatMs(item.wastedMs)}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
