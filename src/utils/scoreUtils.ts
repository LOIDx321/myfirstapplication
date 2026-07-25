import { MetricCategory, AuditCategory } from '../types.js';

export function getScoreColorClass(score: number): {
  text: string;
  bg: string;
  border: string;
  stroke: string;
  label: string;
} {
  if (score >= 90) {
    return {
      text: 'text-[#0cce6b]',
      bg: 'bg-[#0cce6b]/10',
      border: 'border-[#0cce6b]/30',
      stroke: '#0cce6b',
      label: 'Good',
    };
  }
  if (score >= 50) {
    return {
      text: 'text-[#ffa400]',
      bg: 'bg-[#ffa400]/10',
      border: 'border-[#ffa400]/30',
      stroke: '#ffa400',
      label: 'Needs Improvement',
    };
  }
  return {
    text: 'text-[#ff4e42]',
    bg: 'bg-[#ff4e42]/10',
    border: 'border-[#ff4e42]/30',
    stroke: '#ff4e42',
    label: 'Poor',
  };
}

export function getCategoryBadge(category: MetricCategory): {
  colorClass: string;
  badgeText: string;
} {
  switch (category) {
    case 'good':
      return { colorClass: 'bg-[#0cce6b]/15 text-[#0cce6b] border-[#0cce6b]/30', badgeText: 'Good' };
    case 'needs-improvement':
      return { colorClass: 'bg-[#ffa400]/15 text-[#ffa400] border-[#ffa400]/30', badgeText: 'Needs Work' };
    case 'poor':
      return { colorClass: 'bg-[#ff4e42]/15 text-[#ff4e42] border-[#ff4e42]/30', badgeText: 'Poor' };
  }
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export function formatMs(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

export const CATEGORY_LABELS: Record<AuditCategory, string> = {
  performance: 'Performance',
  accessibility: 'Accessibility',
  'best-practices': 'Best Practices',
  seo: 'SEO',
  pwa: 'PWA',
};
