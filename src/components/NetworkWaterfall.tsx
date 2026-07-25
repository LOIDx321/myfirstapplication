import React, { useState } from 'react';
import { WaterfallResource } from '../types.js';
import { formatBytes, formatMs } from '../utils/scoreUtils.js';
import { Network, FileCode, Image as ImageIcon, FileText, Type, Globe, Info, X } from 'lucide-react';

interface NetworkWaterfallProps {
  waterfall: WaterfallResource[];
}

type ResourceTypeFilter = 'all' | 'document' | 'script' | 'stylesheet' | 'image' | 'font' | 'fetch';

export const NetworkWaterfall: React.FC<NetworkWaterfallProps> = ({ waterfall }) => {
  const [typeFilter, setTypeFilter] = useState<ResourceTypeFilter>('all');
  const [selectedResource, setSelectedResource] = useState<WaterfallResource | null>(null);

  const filtered = typeFilter === 'all'
    ? waterfall
    : waterfall.filter((r) => r.type === typeFilter);

  // Calculate timeline max bounds
  const maxTimeMs = Math.max(
    1000,
    ...waterfall.map((r) => r.startTimeMs + r.durationMs)
  );

  const getResourceTypeBadge = (type: WaterfallResource['type']) => {
    switch (type) {
      case 'document':
        return { label: 'HTML', color: 'bg-blue-500/10 border-blue-500/30 text-blue-400', barBg: 'bg-blue-500' };
      case 'script':
        return { label: 'JS', color: 'bg-amber-500/10 border-amber-500/30 text-amber-400', barBg: 'bg-amber-500' };
      case 'stylesheet':
        return { label: 'CSS', color: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400', barBg: 'bg-cyan-500' };
      case 'image':
        return { label: 'IMG', color: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400', barBg: 'bg-emerald-500' };
      case 'font':
        return { label: 'FONT', color: 'bg-purple-500/10 border-purple-500/30 text-purple-400', barBg: 'bg-purple-500' };
      case 'fetch':
        return { label: 'XHR', color: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400', barBg: 'bg-indigo-500' };
      default:
        return { label: 'OTHER', color: 'bg-gray-500/10 border-gray-500/30 text-gray-400', barBg: 'bg-gray-500' };
    }
  };

  const totalTransferBytes = filtered.reduce((acc, r) => acc + r.transferSizeBytes, 0);

  return (
    <div className="glass-panel rounded-xl p-5 border border-slate-800 bg-slate-900/90 shadow-xl space-y-4 font-mono">
      {/* Header & Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-extrabold uppercase tracking-wider text-white flex items-center gap-2">
            Network Waterfall
            <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] text-cyan-400">
              {filtered.length} Requests ({formatBytes(totalTransferBytes)})
            </span>
          </h3>
          <p className="text-xs text-slate-400">Download timeline, asset sizing, and network concurrency</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto text-xs">
          {(['all', 'document', 'script', 'stylesheet', 'image', 'font', 'fetch'] as ResourceTypeFilter[]).map((ft) => (
            <button
              key={ft}
              onClick={() => setTypeFilter(ft)}
              className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase transition ${
                typeFilter === ft
                  ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300'
                  : 'border-slate-800 bg-slate-950/80 text-slate-400 hover:text-white'
              }`}
            >
              {ft}
            </button>
          ))}
        </div>
      </div>

      {/* Waterfall Table Timeline */}
      <div className="overflow-x-auto">
        <div className="min-w-[700px] space-y-1">
          {/* Timeline Header Scale */}
          <div className="flex items-center text-[10px] font-mono uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1.5 px-2">
            <div className="w-1/3">Resource Name</div>
            <div className="w-24 text-right">Transfer</div>
            <div className="w-20 text-right">Time</div>
            <div className="flex-1 pl-4 flex justify-between">
              <span>0ms</span>
              <span>{Math.round(maxTimeMs / 2)}ms</span>
              <span>{Math.round(maxTimeMs)}ms</span>
            </div>
          </div>

          {/* Waterfall Rows */}
          {filtered.map((res) => {
            const badge = getResourceTypeBadge(res.type);
            const startPct = Math.min(100, (res.startTimeMs / maxTimeMs) * 100);
            const widthPct = Math.max(1.5, Math.min(100 - startPct, (res.durationMs / maxTimeMs) * 100));

            return (
              <div
                key={res.id}
                onClick={() => setSelectedResource(res)}
                className="group flex items-center justify-between rounded border border-transparent px-2 py-1 text-xs font-mono transition hover:border-slate-700 hover:bg-slate-800/60 cursor-pointer"
              >
                {/* Resource Name & Badge */}
                <div className="flex w-1/3 items-center space-x-2 truncate pr-2">
                  <span className={`rounded border px-1.5 py-0.2 text-[9px] font-bold uppercase ${badge.color}`}>
                    {badge.label}
                  </span>
                  <span className="truncate text-slate-200 group-hover:text-cyan-300" title={res.url}>
                    {res.shortName}
                  </span>
                </div>

                {/* Size */}
                <div className="w-24 text-right text-slate-400">{formatBytes(res.transferSizeBytes)}</div>

                {/* Duration */}
                <div className="w-20 text-right text-cyan-400 font-bold">{formatMs(res.durationMs)}</div>

                {/* Visual Bar Timeline */}
                <div className="relative flex-1 pl-4 h-4 flex items-center">
                  <div
                    className={`h-2 rounded ${badge.barBg} opacity-80 group-hover:opacity-100 transition-all shadow-sm`}
                    style={{
                      marginLeft: `${startPct}%`,
                      width: `${widthPct}%`,
                    }}
                    title={`Start: ${res.startTimeMs}ms | Duration: ${res.durationMs}ms`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Resource Detail Modal */}
      {selectedResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-lg rounded-2xl border border-cyan-500/30 p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-gray-800">
              <div className="flex items-center space-x-2">
                <Network className="h-5 w-5 text-cyan-400" />
                <h4 className="text-base font-bold text-white">Resource Details</h4>
              </div>
              <button
                onClick={() => setSelectedResource(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 font-mono text-xs text-gray-300">
              <div className="rounded-xl border border-gray-800 bg-gray-950 p-3 break-all text-cyan-300">
                {selectedResource.url}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-gray-800 bg-gray-900/60 p-2.5">
                  <div className="text-gray-400 text-[10px]">MIME Type</div>
                  <div className="font-bold text-white">{selectedResource.mimeType}</div>
                </div>
                <div className="rounded-lg border border-gray-800 bg-gray-900/60 p-2.5">
                  <div className="text-gray-400 text-[10px]">HTTP Status</div>
                  <div className="font-bold text-emerald-400">{selectedResource.status} OK</div>
                </div>
                <div className="rounded-lg border border-gray-800 bg-gray-900/60 p-2.5">
                  <div className="text-gray-400 text-[10px]">Transfer Size</div>
                  <div className="font-bold text-white">{formatBytes(selectedResource.transferSizeBytes)}</div>
                </div>
                <div className="rounded-lg border border-gray-800 bg-gray-900/60 p-2.5">
                  <div className="text-gray-400 text-[10px]">Total Latency</div>
                  <div className="font-bold text-cyan-400">{formatMs(selectedResource.durationMs)}</div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setSelectedResource(null)}
                className="rounded-xl bg-gray-800 px-4 py-2 text-xs font-semibold text-white hover:bg-gray-700"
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
