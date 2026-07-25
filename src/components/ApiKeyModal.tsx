import React, { useState } from 'react';
import { Key, X, Check, ExternalLink, ShieldCheck } from 'lucide-react';

interface ApiKeyModalProps {
  currentKey: string;
  onSaveKey: (key: string) => void;
  onClose: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ currentKey, onSaveKey, onClose }) => {
  const [apiKey, setApiKey] = useState(currentKey);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveKey(apiKey);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm font-mono">
      <div className="glass-panel w-full max-w-md rounded-xl border border-cyan-500/30 p-6 shadow-2xl bg-slate-900/95">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Key className="h-4 w-4 text-emerald-400" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Google PageSpeed API Key</h4>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="mt-4 space-y-4">
          <p className="text-xs font-sans text-slate-300 leading-relaxed">
            Integrating your own Google PageSpeed Insights API key unlocks higher audit quota limits and full Lighthouse v11 payload metric detail.
          </p>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              API Key String:
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white placeholder-slate-600 outline-none focus:border-emerald-500"
            />
          </div>

          <div className="rounded border border-emerald-500/20 bg-emerald-950/20 p-3 text-xs text-emerald-300 space-y-1 font-sans">
            <div className="flex items-center space-x-1.5 font-bold font-mono text-[10px] uppercase">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Free Google Cloud API Key</span>
            </div>
            <p className="text-slate-400 text-xs">
              No API key? The application automatically falls back to the high-performance Local Real-Time Auditor Engine!
            </p>
          </div>

          <div className="flex items-center justify-between pt-2">
            <a
              href="https://developers.google.com/speed/docs/insights/v5/get-started"
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1 text-xs font-semibold text-cyan-400 hover:underline"
            >
              <span>Get Free Key</span>
              <ExternalLink className="h-3 w-3" />
            </a>

            <div className="flex space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center space-x-1.5 rounded bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 uppercase tracking-wider"
              >
                {savedSuccess ? (
                  <>
                    <Check className="h-4 w-4 stroke-[3]" />
                    <span>Saved!</span>
                  </>
                ) : (
                  <span>Save Key</span>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
