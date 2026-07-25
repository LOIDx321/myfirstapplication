export type AuditStrategy = 'mobile' | 'desktop';

export type AuditCategory = 'performance' | 'accessibility' | 'best-practices' | 'seo' | 'pwa';

export type AuditStatus = 'idle' | 'running' | 'completed' | 'failed';

export type MetricCategory = 'good' | 'needs-improvement' | 'poor';

export interface ScoreMap {
  performance: number;
  accessibility: number;
  'best-practices': number;
  seo: number;
  pwa: number;
}

export interface MetricItem {
  id: string;
  title: string;
  value: number;
  displayValue: string;
  score: number; // 0 to 1
  unit: string;
  category: MetricCategory;
  description: string;
  explanation?: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  description: string;
  score: number;
  savingsMs?: number;
  savingsBytes?: number;
  category: AuditCategory;
  details?: {
    headers?: string[];
    items?: Array<{
      url?: string;
      totalBytes?: number;
      wastedBytes?: number;
      wastedMs?: number;
      selector?: string;
      snippet?: string;
      nodeLabel?: string;
      explanation?: string;
    }>;
    codeFixRecommendation?: string;
  };
}

export interface DiagnosticItem {
  id: string;
  title: string;
  description: string;
  score: number;
  displayValue?: string;
  details?: any;
}

export interface WaterfallResource {
  id: string;
  url: string;
  shortName: string;
  type: 'document' | 'script' | 'stylesheet' | 'image' | 'font' | 'fetch' | 'other';
  mimeType: string;
  startTimeMs: number;
  durationMs: number;
  transferSizeBytes: number;
  decodedSizeBytes: number;
  status: number;
  protocol: string;
  initiator: string;
}

export interface AuditReport {
  id: string;
  url: string;
  finalUrl: string;
  requestedAt: string;
  strategy: AuditStrategy;
  scores: ScoreMap;
  metrics: MetricItem[];
  opportunities: OpportunityItem[];
  diagnostics: DiagnosticItem[];
  waterfall: WaterfallResource[];
  screenshot?: string;
  source: 'pagespeed_api' | 'local_auditor';
  meta: {
    title?: string;
    description?: string;
    viewport?: string;
    encoding?: string;
    serverHeader?: string;
    sslValid?: boolean;
    httpVersion?: string;
    totalRequestCount?: number;
    totalByteWeight?: number;
  };
}

export interface SSEEvent {
  type: 'step' | 'complete' | 'error' | 'log';
  stepIndex?: number;
  totalSteps?: number;
  message: string;
  progress: number;
  timestamp: string;
  data?: AuditReport;
}

export interface PresetUrl {
  label: string;
  url: string;
  category: string;
  icon?: string;
}
