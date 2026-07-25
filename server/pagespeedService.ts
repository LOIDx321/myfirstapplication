import { AuditReport, AuditStrategy, AuditCategory, MetricItem, OpportunityItem, DiagnosticItem, WaterfallResource, ScoreMap } from '../src/types.js';

interface PageSpeedParams {
  url: string;
  strategy: AuditStrategy;
  categories: AuditCategory[];
  apiKey?: string;
}

export async function fetchPageSpeedAudit(
  params: PageSpeedParams,
  onProgress?: (message: string, progress: number) => void
): Promise<AuditReport> {
  const { url, strategy, categories, apiKey } = params;
  
  if (onProgress) onProgress('Constructing PageSpeed v5 API request...', 15);

  const keyToUse = apiKey || process.env.PAGESPEED_API_KEY || '';
  
  // If no dedicated PageSpeed API key is provided, skip Google API call to avoid 401 wait time
  if (!keyToUse) {
    throw new Error('No PageSpeed API key provided. Using Real-Time Local Auditor.');
  }

  const searchParams = new URLSearchParams();
  searchParams.append('url', url);
  searchParams.append('strategy', strategy);

  // Request all needed categories
  const categoriesToFetch = categories.length > 0 ? categories : ['performance', 'accessibility', 'best-practices', 'seo', 'pwa'];
  categoriesToFetch.forEach((cat) => {
    searchParams.append('category', cat);
  });

  searchParams.append('key', keyToUse);

  const apiUrl = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${searchParams.toString()}`;

  if (onProgress) onProgress(`Connecting to Google PageSpeed Insights API (${strategy} mode)...`, 30);

  const response = await fetch(apiUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36',
    },
    signal: AbortSignal.timeout(6000), // 6s strict timeout
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`PageSpeed API HTTP ${response.status}: ${errorText.substring(0, 200)}`);
  }

  if (onProgress) onProgress('Receiving Lighthouse audit payload & Web Vitals metrics...', 60);

  const json = await response.json();
  const lh = json.lighthouseResult;

  if (!lh) {
    throw new Error('Invalid response structure from PageSpeed Insights API');
  }

  if (onProgress) onProgress('Processing audits, waterfall timeline, and diagnostic fixes...', 80);

  // Extract Scores
  const scores: ScoreMap = {
    performance: Math.round((lh.categories?.performance?.score ?? 0) * 100),
    accessibility: Math.round((lh.categories?.accessibility?.score ?? 0) * 100),
    'best-practices': Math.round((lh.categories?.['best-practices']?.score ?? 0) * 100),
    seo: Math.round((lh.categories?.seo?.score ?? 0) * 100),
    pwa: Math.round((lh.categories?.pwa?.score ?? 0) * 100),
  };

  const audits = lh.audits || {};

  // Extract Core Web Vitals & Metrics
  const metrics: MetricItem[] = [
    extractMetric('fcp', 'First Contentful Paint', audits['first-contentful-paint'], 's', 1.8, 3.0, 'Marks the time at which the first text or image is painted.'),
    extractMetric('lcp', 'Largest Contentful Paint', audits['largest-contentful-paint'], 's', 2.5, 4.0, 'Marks the time at which the largest text or image block is rendered.'),
    extractMetric('cls', 'Cumulative Layout Shift', audits['cumulative-layout-shift'], '', 0.1, 0.25, 'Measures visual stability and layout movement during page loading.'),
    extractMetric('tbt', 'Total Blocking Time', audits['total-blocking-time'], 'ms', 200, 600, 'Sum of all time periods between FCP and TTI when task length exceeded 50ms.'),
    extractMetric('speed_index', 'Speed Index', audits['speed-index'], 's', 3.4, 5.8, 'Shows how quickly the contents of a page are visibly populated.'),
    extractMetric('ttfb', 'Time to First Byte', audits['server-response-time'], 'ms', 800, 1800, 'Measures the time taken for the server to send the first byte of data.'),
    extractMetric('inp', 'Interaction to Next Paint', audits['interaction-to-next-paint'] || audits['max-potential-fid'], 'ms', 200, 500, 'Assesses overall page responsiveness to user interactions.'),
  ];

  // Extract Opportunities & Code Fixes
  const opportunities: OpportunityItem[] = [];
  const oppAuditsKeys = [
    'render-blocking-resources',
    'unused-css-rules',
    'unused-javascript',
    'offscreen-images',
    'unminified-css',
    'unminified-javascript',
    'efficient-animated-content',
    'uses-optimized-images',
    'uses-webp-images',
    'uses-text-compression',
    'uses-responsive-images',
    'uses-rel-preconnect',
  ];

  oppAuditsKeys.forEach((key) => {
    const audit = audits[key];
    if (audit && (audit.score === null || audit.score < 0.9)) {
      opportunities.push(formatOpportunity(key, audit));
    }
  });

  // Extract Diagnostics
  const diagnostics: DiagnosticItem[] = [];
  const diagKeys = [
    'dom-size',
    'mainthread-work-breakdown',
    'bootup-time',
    'network-rtt',
    'network-server-latency',
    'uses-long-cache-ttl',
    'total-byte-weight',
  ];

  diagKeys.forEach((key) => {
    const audit = audits[key];
    if (audit) {
      diagnostics.push({
        id: key,
        title: audit.title || key,
        description: audit.description || '',
        score: audit.score ?? 1,
        displayValue: audit.displayValue || '',
        details: audit.details,
      });
    }
  });

  // Extract Network Waterfall Resources
  const waterfall: WaterfallResource[] = [];
  const networkAudit = audits['network-requests'];
  if (networkAudit?.details?.items && Array.isArray(networkAudit.details.items)) {
    networkAudit.details.items.forEach((item: any, idx: number) => {
      const itemUrl = item.url || '';
      const shortName = itemUrl.split('/').pop()?.split('?')[0] || itemUrl || `resource_${idx}`;
      waterfall.push({
        id: `res_${idx}`,
        url: itemUrl,
        shortName: shortName.length > 30 ? shortName.substring(0, 27) + '...' : shortName,
        type: mapMimeToType(item.mimeType, item.resourceType || ''),
        mimeType: item.mimeType || 'unknown',
        startTimeMs: Math.round((item.startTime || 0) * 1000),
        durationMs: Math.round(((item.endTime || 0) - (item.startTime || 0)) * 1000),
        transferSizeBytes: item.transferSize || 0,
        decodedSizeBytes: item.resourceSize || 0,
        status: item.statusCode || 200,
        protocol: item.protocol || 'h2',
        initiator: item.rendererStartTime ? 'renderer' : 'parser',
      });
    });
  }

  // Extract screenshot
  const screenshot = audits['final-screenshot']?.details?.data || undefined;

  const totalByteWeight = audits['total-byte-weight']?.numericValue || 
    waterfall.reduce((acc, r) => acc + r.transferSizeBytes, 0);

  return {
    id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    url,
    finalUrl: lh.finalUrl || url,
    requestedAt: new Date().toISOString(),
    strategy,
    scores,
    metrics,
    opportunities,
    diagnostics,
    waterfall,
    screenshot,
    source: 'pagespeed_api',
    meta: {
      title: lh.categoryGroups?.title || 'Audited Web Page',
      description: lh.environment?.hostUserAgent || '',
      viewport: strategy === 'mobile' ? '360x640 (Mobile Emulation)' : '1366x768 (Desktop)',
      encoding: 'utf-8',
      serverHeader: audits['server-response-time']?.displayValue || 'Standard Web Server',
      sslValid: url.startsWith('https://'),
      httpVersion: waterfall[0]?.protocol || 'HTTP/2',
      totalRequestCount: waterfall.length || 1,
      totalByteWeight,
    },
  };
}

function extractMetric(
  id: string,
  title: string,
  audit: any,
  unit: string,
  goodThreshold: number,
  poorThreshold: number,
  description: string
): MetricItem {
  if (!audit) {
    return {
      id,
      title,
      value: 0,
      displayValue: 'N/A',
      score: 1,
      unit,
      category: 'good',
      description,
    };
  }

  const rawVal = audit.numericValue ?? 0;
  const numVal = unit === 's' ? Number((rawVal / 1000).toFixed(2)) : Math.round(rawVal);
  const displayVal = audit.displayValue || `${numVal}${unit}`;
  const score = audit.score ?? 1;

  let category: 'good' | 'needs-improvement' | 'poor' = 'good';
  if (numVal > poorThreshold) {
    category = 'poor';
  } else if (numVal > goodThreshold) {
    category = 'needs-improvement';
  }

  return {
    id,
    title,
    value: numVal,
    displayValue: displayVal,
    score,
    unit,
    category,
    description,
  };
}

function mapMimeToType(mimeType?: string, resourceType?: string): WaterfallResource['type'] {
  const mime = (mimeType || '').toLowerCase();
  const res = (resourceType || '').toLowerCase();

  if (mime.includes('html') || res.includes('document')) return 'document';
  if (mime.includes('javascript') || mime.includes('ecmascript') || res.includes('script')) return 'script';
  if (mime.includes('css') || res.includes('stylesheet')) return 'stylesheet';
  if (mime.includes('image') || mime.includes('svg') || res.includes('image')) return 'image';
  if (mime.includes('font') || mime.includes('woff') || res.includes('font')) return 'font';
  if (mime.includes('json') || res.includes('fetch') || res.includes('xhr')) return 'fetch';
  return 'other';
}

function formatOpportunity(key: string, audit: any): OpportunityItem {
  const savingsMs = audit.details?.overallSavingsMs ?? undefined;
  const savingsBytes = audit.details?.overallSavingsBytes ?? undefined;

  let codeFixRecommendation = '';
  switch (key) {
    case 'render-blocking-resources':
      codeFixRecommendation = `<!-- Add rel="preload" or defer non-critical scripts -->\n<link rel="preload" href="/style.css" as="style" />\n<script src="/app.js" defer></script>`;
      break;
    case 'unused-css-rules':
      codeFixRecommendation = `/* Split or purge unused CSS utilities */\n/* Tailwind purge example or dynamic import */\n@import url('critical.css');`;
      break;
    case 'unused-javascript':
      codeFixRecommendation = `// Use code splitting or dynamic imports\nconst LargeComponent = React.lazy(() => import('./LargeComponent'));`;
      break;
    case 'offscreen-images':
      codeFixRecommendation = `<!-- Enable native lazy loading -->\n<img src="hero.jpg" alt="Hero" loading="lazy" decoding="async" />`;
      break;
    case 'uses-text-compression':
      codeFixRecommendation = `# Express / Nginx Gzip enable\napp.use(compression());\n# Nginx config:\ngzip on; gzip_types text/plain text/css application/json application/javascript;`;
      break;
    case 'uses-optimized-images':
    case 'uses-webp-images':
      codeFixRecommendation = `<!-- Use modern WebP or AVIF picture tags -->\n<picture>\n  <source srcset="image.avif" type="image/avif" />\n  <source srcset="image.webp" type="image/webp" />\n  <img src="image.jpg" alt="Optimized" />\n</picture>`;
      break;
    default:
      codeFixRecommendation = `/* Optimize asset delivery and headers */`;
  }

  return {
    id: key,
    title: audit.title || key,
    description: audit.description || '',
    score: audit.score ?? 0,
    savingsMs,
    savingsBytes,
    category: 'performance',
    details: {
      headers: audit.details?.headings?.map((h: any) => h.label || h.key) || [],
      items: (audit.details?.items || []).slice(0, 10).map((it: any) => ({
        url: it.url,
        totalBytes: it.totalBytes,
        wastedBytes: it.wastedBytes,
        wastedMs: it.wastedMs,
        nodeLabel: it.node?.nodeLabel,
        snippet: it.node?.snippet,
      })),
      codeFixRecommendation,
    },
  };
}
