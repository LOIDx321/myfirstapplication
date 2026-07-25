import React, { useEffect, useRef } from 'react';
import { SSEEvent } from '../types.js';
import { Terminal, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

interface LiveProgressProps {
  logs: SSEEvent[];
  currentProgress: number;
  currentStepMessage: string;
  isCompleted: boolean;
  isError: boolean;
}

export const LiveProgress: React.FC<LiveProgressProps> = ({
  logs,
  currentProgress,
  currentStepMessage,
  isCompleted,
  isError,
}) => {
  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="glass-panel overflow-hidden rounded-xl border border-cyan-500/30 p-5 bg-slate-900/90 shadow-xl font-mono">
      {/* Header bar */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Terminal className="h-4 w-4 text-cyan-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200">Real-Time SSE Stream</span>
        </div>
        <div className="flex items-center space-x-2 text-xs">
          {isCompleted ? (
            <span className="flex items-center space-x-1 font-bold text-emerald-400 uppercase">
              <CheckCircle2 className="h-4 w-4" />
              <span>Complete</span>
            </span>
          ) : isError ? (
            <span className="flex items-center space-x-1 font-bold text-rose-400 uppercase">
              <AlertCircle className="h-4 w-4" />
              <span>Error</span>
            </span>
          ) : (
            <span className="flex items-center space-x-1.5 font-bold text-cyan-400 uppercase">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Streaming ({currentProgress}%)</span>
            </span>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="relative mb-3 h-1.5 w-full overflow-hidden rounded bg-slate-950">
        <div
          className="h-full bg-cyan-400 transition-all duration-300 ease-out"
          style={{ width: `${currentProgress}%` }}
        />
      </div>

      {/* Current Step Status Banner */}
      <div className="mb-3 rounded border border-slate-800 bg-slate-950 px-3 py-1.5 font-mono text-xs text-cyan-300">
        <span className="font-bold text-cyan-400 uppercase">STATUS:</span> {currentStepMessage || 'Initializing real-time stream...'}
      </div>

      {/* Terminal Log Console */}
      <div
        ref={logContainerRef}
        className="h-32 overflow-y-auto rounded border border-slate-800 bg-black/90 p-3 font-mono text-xs text-slate-300 space-y-1"
      >
        {logs.map((log, index) => (
          <div key={index} className="flex items-start space-x-2">
            <span className="text-slate-500 text-[10px] select-none">
              [{new Date(log.timestamp).toLocaleTimeString()}]
            </span>
            <span
              className={
                log.type === 'error'
                  ? 'text-rose-400 font-bold'
                  : log.type === 'complete'
                  ? 'text-emerald-400 font-bold'
                  : 'text-slate-300'
              }
            >
              {log.message}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
