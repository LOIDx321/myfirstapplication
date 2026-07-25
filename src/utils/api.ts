import { AuditReport, AuditStrategy, AuditCategory, SSEEvent } from '../types.js';

const STORAGE_KEYS = {
  HISTORY: 'lighthouse_audit_history_v1',
  API_KEY: 'pagespeed_user_api_key',
};

export async function initiateAudit(params: {
  url: string;
  strategy: AuditStrategy;
  categories: AuditCategory[];
  apiKey?: string;
}): Promise<{ auditId: string; streamUrl: string }> {
  const apiKeyToUse = params.apiKey || getStoredApiKey() || undefined;

  const res = await fetch('/api/audit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...params,
      apiKey: apiKeyToUse,
    }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error ${res.status}`);
  }

  return await res.json();
}

export function subscribeToAuditStream(
  auditId: string,
  onEvent: (event: SSEEvent) => void,
  onError: (err: any) => void
): () => void {
  const eventSource = new EventSource(`/api/audit/stream/${auditId}`);

  eventSource.onmessage = (e) => {
    try {
      const data: SSEEvent = JSON.parse(e.data);
      onEvent(data);
      if (data.type === 'complete' || data.type === 'error') {
        eventSource.close();
      }
    } catch (err) {
      console.error('Failed to parse SSE event:', err);
    }
  };

  eventSource.onerror = (e) => {
    onError(e);
    eventSource.close();
  };

  return () => {
    eventSource.close();
  };
}

// Local Storage History Management
export function getStoredHistory(): AuditReport[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return saved ? JSON.parse(saved) : [];
  } catch (err) {
    console.error('Error reading audit history:', err);
    return [];
  }
}

export function saveToHistory(report: AuditReport): void {
  try {
    const history = getStoredHistory();
    // Prepend new report and remove duplicates by ID or identical URL + strategy
    const filtered = history.filter((r) => r.id !== report.id);
    const updated = [report, ...filtered].slice(0, 15); // limit to 15 entries
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
  } catch (err) {
    console.error('Error saving audit history:', err);
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
  } catch (err) {
    console.error('Error clearing history:', err);
  }
}

// Local Storage API Key Management
export function getStoredApiKey(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
  } catch (err) {
    return '';
  }
}

export function saveApiKey(key: string): void {
  try {
    if (key.trim()) {
      localStorage.setItem(STORAGE_KEYS.API_KEY, key.trim());
    } else {
      localStorage.removeItem(STORAGE_KEYS.API_KEY);
    }
  } catch (err) {
    console.error('Error saving API key:', err);
  }
}
