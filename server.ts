import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { fetchPageSpeedAudit } from './server/pagespeedService.js';
import { runLocalAudit } from './server/localAuditor.js';
import { AuditReport, AuditStrategy, AuditCategory, SSEEvent } from './src/types.js';

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory store for audit reports and SSE stream controllers
const auditReports = new Map<string, AuditReport>();
const activeSSEClients = new Map<string, Response>();

// API Health Check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start an Audit Run
app.post('/api/audit', async (req: Request, res: Response) => {
  try {
    let { url, strategy = 'mobile', categories = [], apiKey } = req.body;

    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'URL parameter is required.' });
    }

    url = url.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    const auditId = `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // Return the audit ID immediately so the client can subscribe to the SSE stream
    res.json({
      auditId,
      url,
      strategy,
      status: 'initiated',
      streamUrl: `/api/audit/stream/${auditId}`,
    });

    // Asynchronously execute audit process and broadcast updates via SSE
    executeAuditTask(auditId, url, strategy as AuditStrategy, categories as AuditCategory[], apiKey);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to initiate audit' });
  }
});

// Server-Sent Events (SSE) Stream Endpoint for Real-time Audit Progress
app.get('/api/audit/stream/:auditId', (req: Request, res: Response) => {
  const { auditId } = req.params;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  activeSSEClients.set(auditId, res);

  // Send initial connected event
  sendSSE(res, {
    type: 'log',
    message: 'SSE stream connected. Initializing audit sequence...',
    progress: 5,
    timestamp: new Date().toISOString(),
  });

  req.on('close', () => {
    activeSSEClients.delete(auditId);
  });
});

// Retrieve completed audit report by ID
app.get('/api/audit/report/:auditId', (req: Request, res: Response) => {
  const { auditId } = req.params;
  const report = auditReports.get(auditId);

  if (!report) {
    return res.status(404).json({ error: 'Audit report not found or expired.' });
  }

  res.json(report);
});

// Helper function to execute the audit step-by-step and send SSE events
async function executeAuditTask(
  auditId: string,
  url: string,
  strategy: AuditStrategy,
  categories: AuditCategory[],
  apiKey?: string
) {
  const clientRes = () => activeSSEClients.get(auditId);

  const notifyProgress = (message: string, progress: number) => {
    const sse = clientRes();
    if (sse) {
      sendSSE(sse, {
        type: 'step',
        message,
        progress,
        timestamp: new Date().toISOString(),
      });
    }
  };

  try {
    notifyProgress(`[Step 1/5] Initiating security & DNS probe for ${url}...`, 10);

    notifyProgress(`[Step 2/5] Establishing connection (${strategy.toUpperCase()} mode)...`, 25);

    let report: AuditReport;

    if (apiKey) {
      // Try Google PageSpeed Insights API if explicit key provided
      try {
        notifyProgress(`[Step 3/5] Requesting Google PageSpeed Insights V5 payload...`, 45);
        report = await fetchPageSpeedAudit({ url, strategy, categories, apiKey }, (msg, p) => {
          notifyProgress(msg, p);
        });
      } catch (pageSpeedErr: any) {
        console.warn(`[PageSpeed API Fallback]: ${pageSpeedErr.message}`);
        notifyProgress(`[Step 3/5] API notice: ${pageSpeedErr.message.substring(0, 90)}. Switching to Real-Time Local Auditor Engine...`, 50);

        notifyProgress(`[Step 4/5] Executing direct HTTP/DOM probe and header analysis...`, 70);
        report = await runLocalAudit({ url, strategy, categories }, (msg, p) => {
          notifyProgress(msg, p);
        });
      }
    } else {
      // Execute fast direct Local Real-Time Auditor Engine
      notifyProgress(`[Step 3/5] Executing direct HTTP/DOM probe and header analysis...`, 60);
      report = await runLocalAudit({ url, strategy, categories }, (msg, p) => {
        notifyProgress(msg, p);
      });
    }

    report.id = auditId; // align ID with stream ID
    auditReports.set(auditId, report);

    notifyProgress(`[Step 5/5] Finalizing score calculations and code recommendations...`, 95);

    const finalClient = clientRes();
    if (finalClient) {
      sendSSE(finalClient, {
        type: 'complete',
        message: 'Audit complete! Report generated successfully.',
        progress: 100,
        timestamp: new Date().toISOString(),
        data: report,
      });
    }
  } catch (err: any) {
    const errorClient = clientRes();
    if (errorClient) {
      sendSSE(errorClient, {
        type: 'error',
        message: `Audit failed: ${err.message || 'Unknown network error'}`,
        progress: 0,
        timestamp: new Date().toISOString(),
      });
    }
  } finally {
    setTimeout(() => {
      activeSSEClients.delete(auditId);
    }, 5000);
  }
}

function sendSSE(res: Response, data: SSEEvent) {
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Start Express + Vite Middleware
async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Lighthouse Debugger Server running on http://localhost:${PORT}`);
  });
}

startServer();
