import React, { useState } from 'react';
import { Search, Smartphone, Monitor, Globe, ArrowRight, Check, Sparkles } from 'lucide-react';
import { AuditStrategy, AuditCategory, PresetUrl } from '../types.js';

interface AuditInputProps {
  onRunAudit: (url: string, strategy: AuditStrategy, categories: AuditCategory[]) => void;
  isLoading: boolean;
}

const PRESET_URLS: PresetUrl[] = [
  { label: 'Wikipedia', url: 'https://www.wikipedia.org', category: 'Knowledge' },
  { label: 'Tailwind CSS', url: 'https://tailwindcss.com', category: 'Dev Framework' },
  { label: 'Vercel', url: 'https://vercel.com', category: 'Hosting' },
  { label: 'GitHub', url: 'https://github.com', category: 'Dev Ops' },
  { label: 'Hacker News', url: 'https://news.ycombinator.com', category: 'News' },
];

const ALL_CATEGORIES: { id: AuditCategory; label: string }[] = [
  { id: 'performance', label: 'Performance' },
  { id: 'accessibility', label: 'Accessibility' },
  { id: 'best-practices', label: 'Best Practices' },
  { id: 'seo', label: 'SEO' },
  { id: 'pwa', label: 'PWA' },
];

export const AuditInput: React.FC<AuditInputProps> = ({ onRunAudit, isLoading }) => {
  const [url, setUrl] = useState('https://www.wikipedia.org');
  const [strategy, setStrategy] = useState<AuditStrategy>('mobile');
  const [selectedCategories, setSelectedCategories] = useState<AuditCategory[]>([
    'performance',
    'accessibility',
    'best-practices',
    'seo',
    'pwa',
  ]);

  const toggleCategory = (cat: AuditCategory) => {
    if (selectedCategories.includes(cat)) {
      if (selectedCategories.length === 1) return; // keep at least 1
      setSelectedCategories(selectedCategories.filter((c) => c !== cat));
    } else {
      setSelectedCategories([...selectedCategories, cat]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || isLoading) return;
    onRunAudit(url.trim(), strategy, selectedCategories);
  };

  const handleSelectPreset = (presetUrl: string) => {
    setUrl(presetUrl);
    onRunAudit(presetUrl, strategy, selectedCategories);
  };

  return (
    <div className="glass-panel relative rounded-xl p-5 border border-slate-800 bg-slate-900/90 shadow-xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Main Search Input Bar */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
              <Globe className="h-4 w-4 text-cyan-400" />
            </div>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Enter target web URL (e.g. https://example.com)..."
              disabled={isLoading}
              className="w-full rounded-md border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 font-mono text-xs text-slate-100 placeholder-slate-500 shadow-inner outline-none transition focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 disabled:opacity-50"
            />
          </div>

          {/* Device Strategy Selector */}
          <div className="flex rounded-md border border-slate-700 bg-slate-950 p-1 font-mono text-xs">
            <button
              type="button"
              onClick={() => setStrategy('mobile')}
              disabled={isLoading}
              className={`flex items-center space-x-1.5 rounded px-3 py-1.5 font-semibold transition ${
                strategy === 'mobile'
                  ? 'bg-cyan-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Mobile</span>
            </button>
            <button
              type="button"
              onClick={() => setStrategy('desktop')}
              disabled={isLoading}
              className={`flex items-center space-x-1.5 rounded px-3 py-1.5 font-semibold transition ${
                strategy === 'desktop'
                  ? 'bg-cyan-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>Desktop</span>
            </button>
          </div>

          {/* Submit Run Button */}
          <button
            type="submit"
            disabled={isLoading || !url.trim()}
            className="flex items-center justify-center space-x-2 rounded-md bg-cyan-500 hover:bg-cyan-400 px-5 py-3 font-mono text-xs font-extrabold uppercase tracking-wider text-slate-950 shadow transition active:scale-95 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
                <span>Auditing...</span>
              </>
            ) : (
              <>
                <span>Run Audit</span>
                <ArrowRight className="h-4 w-4 stroke-[2.5]" />
              </>
            )}
          </button>
        </div>

        {/* Categories Checkboxes & Presets */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 font-mono text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Categories:</span>
            {ALL_CATEGORIES.map((cat) => {
              const isSelected = selectedCategories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  disabled={isLoading}
                  className={`flex items-center space-x-1.5 rounded border px-2 py-0.5 text-xs transition ${
                    isSelected
                      ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300 font-semibold'
                      : 'border-slate-800 bg-slate-950/60 text-slate-500 hover:border-slate-700 hover:text-slate-300'
                  }`}
                >
                  <div
                    className={`flex h-3 w-3 items-center justify-center rounded-sm border ${
                      isSelected ? 'border-cyan-400 bg-cyan-400 text-slate-950' : 'border-slate-600'
                    }`}
                  >
                    {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </div>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Quick Presets */}
          <div className="flex items-center space-x-2 overflow-x-auto text-xs">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Presets:</span>
            <div className="flex items-center space-x-1.5">
              {PRESET_URLS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleSelectPreset(preset.url)}
                  disabled={isLoading}
                  className="rounded border border-slate-800 bg-slate-950/80 px-2 py-0.5 text-slate-300 transition hover:border-cyan-500/40 hover:bg-cyan-500/10 hover:text-cyan-300"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
