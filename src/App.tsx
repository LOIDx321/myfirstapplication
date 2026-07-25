import React, { useState, useEffect } from 'react';
import {
  AuditReport,
  AuditStrategy,
  AuditCategory,
  SSEEvent,
} from './types.js';
import {
  initiateAudit,
  subscribeToAuditStream,
  getStoredHistory,
  saveToHistory,
  clearHistory,
  getStoredApiKey,
  saveApiKey,
} from './utils/api.js';

import { Navbar } from './components/Navbar.tsx';
import { AuditInput } from './components/AuditInput.tsx';
import { LiveProgress } from './components/LiveProgress.tsx';
import { ScoreOverview } from './components/ScoreOverview.tsx';
import { MetricsGrid } from './components/MetricsGrid.tsx';
import { Opportunities } from './components/Opportunities.tsx';
import { Diagnostics } from './components/Diagnostics.tsx';
import { NetworkWaterfall } from './components/NetworkWaterfall.tsx';
import { AuditComparison } from './components/AuditComparison.tsx';
import { HistoryDrawer } from './components/HistoryDrawer.tsx';
import { ApiKeyModal } from './components/ApiKeyModal.tsx';

import { Download, RefreshCw, Layers, ShieldCheck, Sparkles, ExternalLink } from 'lucide-react';

export default function App() {
  // Application State
  const [report, setReport] = useState<AuditReport | null>(null);
  const [history, setHistory] = useState<AuditReport[]>([]);
  const [apiKey, setApiKey] = useState<string>('');

  // Audit Stream & Loading State
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentProgress, setCurrentProgress] = useState<number>(0);
  const [currentStepMessage, setCurrentStepMessage] = useState<string>('');
  const [sseLogs, setSseLogs] = useState<SSEEvent[]>([]);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [isError, setIsError] = useState<boolean>(false);

  // Filters & Modals
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<AuditCategory | 'all'>('all');
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false);
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState<boolean>(false);
  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState<boolean>(false);

  // Active Tab View (Report sections)
  const [activeTab, setActiveTab] = useState<'metrics' | 'opportunities' | 'diagnostics' | 'waterfall'>('metrics');

  // Load initial history & stored API key on mount
  useEffect(() => {
    const savedHistory = getStoredHistory();
    setHistory(savedHistory);
    if (savedHistory.length > 0) {
      setReport(savedHistory[0]);
    }

    const savedKey = getStoredApiKey();
    setApiKey(savedKey);
  }, []);

  // Run new audit action
  const handleRunAudit = async (url: string, strategy: AuditStrategy, categories: AuditCategory[]) => {
    setIsLoading(true);
    setIsCompleted(false);
    setIsError(false);
    setCurrentProgress(5);
    setCurrentStepMessage('Initiating audit session...');
    setSseLogs([]);

    try {
      const { auditId } = await initiateAudit({
        url,
        strategy,
        categories,
        apiKey,
      });

      // Subscribe to Server-Sent Events stream
      subscribeToAuditStream(
        auditId,
        (event) => {
          setSseLogs((prev) => [...prev, event]);
          if (event.progress !== undefined) {
            setCurrentProgress(event.progress);
          }
          if (event.message) {
            setCurrentStepMessage(event.message);
          }

          if (event.type === 'complete' && event.data) {
            setIsCompleted(true);
            setIsLoading(false);
            setReport(event.data);
            saveToHistory(event.data);
            setHistory(getStoredHistory());
          }

          if (event.type === 'error') {
            setIsError(true);
            setIsLoading(false);
          }
        },
        (err) => {
          console.error('SSE Error:', err);
          setIsError(true);
          setIsLoading(false);
        }
      );
    } catch (err: any) {
      console.error('Audit initiation failed:', err);
      setIsError(true);
      setIsLoading(false);
      setCurrentStepMessage(err.message || 'Failed to start audit session');
    }
  };

  const handleSaveApiKey = (newKey: string) => {
    saveApiKey(newKey);
    setApiKey(newKey);
  };

  const handleClearHistory = () => {
    clearHistory();
    setHistory([]);
  };

  const handleExportJson = () => {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lighthouse_report_${report.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Header Navigation */}
      <Navbar
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
        onOpenHistoryDrawer={() => setIsHistoryDrawerOpen(true)}
        onOpenComparisonModal={() => setIsComparisonModalOpen(true)}
        hasApiKey={!!apiKey}
        historyCount={history.length}
      />

      {/* Main Container */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 space-y-5">
        {/* URL Entry & Control Box */}
        <AuditInput onRunAudit={handleRunAudit} isLoading={isLoading} />

        {/* Live SSE Audit Progress Stream */}
        {isLoading && (
          <LiveProgress
            logs={sseLogs}
            currentProgress={currentProgress}
            currentStepMessage={currentStepMessage}
            isCompleted={isCompleted}
            isError={isError}
          />
        )}

        {/* Audit Report View */}
        {report && (
          <div className="space-y-5">
            {/* Top Scores Gauge Bar */}
            <ScoreOverview
              scores={report.scores}
              activeCategoryFilter={activeCategoryFilter}
              onSelectCategory={(cat) => setActiveCategoryFilter(cat)}
              strategy={report.strategy}
              url={report.url}
            />

            {/* Navigation Tabs Bar for Report Sections */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 font-mono">
              <div className="flex flex-wrap items-center gap-1">
                <button
                  onClick={() => setActiveTab('metrics')}
                  className={`rounded border px-3 py-1.5 text-xs font-bold uppercase transition ${
                    activeTab === 'metrics'
                      ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300 shadow'
                      : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  Core Web Vitals ({report.metrics.length})
                </button>
                <button
                  onClick={() => setActiveTab('opportunities')}
                  className={`rounded border px-3 py-1.5 text-xs font-bold uppercase transition ${
                    activeTab === 'opportunities'
                      ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300 shadow'
                      : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  Code Fixes & Opportunities ({report.opportunities.length})
                </button>
                <button
                  onClick={() => setActiveTab('waterfall')}
                  className={`rounded border px-3 py-1.5 text-xs font-bold uppercase transition ${
                    activeTab === 'waterfall'
                      ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300 shadow'
                      : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  Network Waterfall ({report.waterfall.length})
                </button>
                <button
                  onClick={() => setActiveTab('diagnostics')}
                  className={`rounded border px-3 py-1.5 text-xs font-bold uppercase transition ${
                    activeTab === 'diagnostics'
                      ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300 shadow'
                      : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  Diagnostics & Headers
                </button>
              </div>

              {/* Report Controls (Export / Re-run) */}
              <div className="flex items-center space-x-2">
                <a
                  href={report.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center space-x-1.5 rounded border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700"
                >
                  <span>Visit Site</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <button
                  onClick={handleExportJson}
                  className="flex items-center space-x-1.5 rounded border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700"
                >
                  <Download className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Export JSON</span>
                </button>
              </div>
            </div>

            {/* Render Selected Tab View */}
            {activeTab === 'metrics' && <MetricsGrid metrics={report.metrics} />}

            {activeTab === 'opportunities' && (
              <Opportunities
                opportunities={report.opportunities}
                activeCategoryFilter={activeCategoryFilter}
              />
            )}

            {activeTab === 'waterfall' && <NetworkWaterfall waterfall={report.waterfall} />}

            {activeTab === 'diagnostics' && (
              <Diagnostics diagnostics={report.diagnostics} meta={report.meta} />
            )}
          </div>
        )}

        {/* Empty State when no audit is loaded */}
        {!report && !isLoading && (
          <div className="glass-panel flex flex-col items-center justify-center rounded-xl p-12 text-center my-8 space-y-3 border border-slate-800 bg-slate-900/90 shadow-xl font-mono">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shadow-xl">
              <Sparkles className="h-6 w-6 stroke-[2]" />
            </div>
            <h3 className="text-base font-extrabold text-white uppercase tracking-wider">Ready for Web Auditing</h3>
            <p className="text-xs text-slate-400 max-w-md font-sans">
              Enter any web URL above to evaluate Core Web Vitals, accessibility, SEO, PWA metrics, network waterfalls, and actionable code fixes in real-time.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-3 text-center text-xs text-slate-500 font-mono">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>LIGHTHOUSE REAL-TIME AUDITOR • Node.js, Express & PageSpeed API v5</span>
          <span className="text-slate-600">Technical Dashboard / Data Grid UI</span>
        </div>
      </footer>

      {/* Modals & Drawers */}
      {isApiKeyModalOpen && (
        <ApiKeyModal
          currentKey={apiKey}
          onSaveKey={handleSaveApiKey}
          onClose={() => setIsApiKeyModalOpen(false)}
        />
      )}

      {isHistoryDrawerOpen && (
        <HistoryDrawer
          history={history}
          onSelectReport={(rep) => setReport(rep)}
          onClearHistory={handleClearHistory}
          onClose={() => setIsHistoryDrawerOpen(false)}
        />
      )}

      {isComparisonModalOpen && (
        <AuditComparison history={history} onClose={() => setIsComparisonModalOpen(false)} />
      )}
    </div>
  );
}
