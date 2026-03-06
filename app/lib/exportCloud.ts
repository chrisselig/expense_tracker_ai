import { Expense, Category } from './types';
import { formatCurrency, formatDate } from './utils';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ExportFormat = 'csv' | 'json' | 'pdf';
export type ExportDestination = 'download' | 'email' | 'googleSheets' | 'dropbox' | 'onedrive';
export type ScheduleFrequency = 'daily' | 'weekly' | 'monthly';
export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected';

export interface ExportRecord {
  id: string;
  timestamp: string;
  templateName: string;
  format: ExportFormat;
  destination: ExportDestination;
  recordCount: number;
  sizeKB: number;
  status: 'success' | 'failed';
}

export interface ScheduleConfig {
  enabled: boolean;
  frequency: ScheduleFrequency;
  dayOfWeek: number;   // 0–6, used when frequency = 'weekly'
  dayOfMonth: number;  // 1–28, used when frequency = 'monthly'
  format: ExportFormat;
  destination: 'download' | 'email';
  email: string;
}

export interface ServiceState {
  googleSheets: ConnectionStatus;
  googleDrive: ConnectionStatus;
  dropbox: ConnectionStatus;
  onedrive: ConnectionStatus;
}

export interface ExportTemplate {
  id: string;
  name: string;
  description: string;
  useCase: string;
  format: ExportFormat;
  dateRange: 'currentMonth' | 'lastMonth' | 'currentYear' | 'lastYear' | 'all';
  categories: Category[] | 'all';
  accent: string;
  iconBg: string;
  emoji: string;
}

// ─── Templates ────────────────────────────────────────────────────────────────

export const EXPORT_TEMPLATES: ExportTemplate[] = [
  {
    id: 'tax-report',
    name: 'Tax Report',
    description: 'Full-year expense breakdown formatted for tax preparation',
    useCase: 'Tax season',
    format: 'pdf',
    dateRange: 'currentYear',
    categories: 'all',
    accent: 'text-emerald-700',
    iconBg: 'bg-emerald-100',
    emoji: '🧾',
  },
  {
    id: 'monthly-summary',
    name: 'Monthly Summary',
    description: 'Current month spending with category totals and trends',
    useCase: 'Monthly review',
    format: 'pdf',
    dateRange: 'currentMonth',
    categories: 'all',
    accent: 'text-blue-700',
    iconBg: 'bg-blue-100',
    emoji: '📅',
  },
  {
    id: 'category-analysis',
    name: 'Category Analysis',
    description: 'Spending patterns grouped by category, ready for spreadsheets',
    useCase: 'Budget planning',
    format: 'csv',
    dateRange: 'all',
    categories: 'all',
    accent: 'text-purple-700',
    iconBg: 'bg-purple-100',
    emoji: '📊',
  },
  {
    id: 'full-backup',
    name: 'Full Backup',
    description: 'Complete data export with all fields, ideal for migration',
    useCase: 'Data backup',
    format: 'json',
    dateRange: 'all',
    categories: 'all',
    accent: 'text-orange-700',
    iconBg: 'bg-orange-100',
    emoji: '💾',
  },
  {
    id: 'bills-only',
    name: 'Bills & Utilities',
    description: 'Only recurring bills — Bills category across all time',
    useCase: 'Bill tracking',
    format: 'csv',
    dateRange: 'all',
    categories: ['Bills'],
    accent: 'text-red-700',
    iconBg: 'bg-red-100',
    emoji: '⚡',
  },
  {
    id: 'last-month',
    name: 'Last Month',
    description: 'All spending from the previous calendar month',
    useCase: 'Month-end close',
    format: 'csv',
    dateRange: 'lastMonth',
    categories: 'all',
    accent: 'text-gray-700',
    iconBg: 'bg-gray-100',
    emoji: '📆',
  },
];

// ─── localStorage helpers ─────────────────────────────────────────────────────

const HISTORY_KEY = 'export-history';
const SCHEDULE_KEY = 'export-schedule';

export function loadExportHistory(): ExportRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
}

export function addExportRecord(record: Omit<ExportRecord, 'id'>): ExportRecord {
  const full: ExportRecord = { ...record, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` };
  const history = [full, ...loadExportHistory()].slice(0, 50);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  return full;
}

export function clearExportHistory(): void {
  localStorage.setItem(HISTORY_KEY, '[]');
}

export function loadScheduleConfig(): ScheduleConfig {
  if (typeof window === 'undefined') return defaultSchedule();
  try {
    return JSON.parse(localStorage.getItem(SCHEDULE_KEY) || 'null') || defaultSchedule();
  } catch {
    return defaultSchedule();
  }
}

export function saveScheduleConfig(config: ScheduleConfig): void {
  localStorage.setItem(SCHEDULE_KEY, JSON.stringify(config));
}

function defaultSchedule(): ScheduleConfig {
  return {
    enabled: false,
    frequency: 'monthly',
    dayOfWeek: 1,
    dayOfMonth: 1,
    format: 'csv',
    destination: 'download',
    email: '',
  };
}

// ─── Date range helpers ───────────────────────────────────────────────────────

export function resolveDateRange(range: ExportTemplate['dateRange']): { from: string; to: string } {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  switch (range) {
    case 'currentMonth': {
      const from = new Date(now.getFullYear(), now.getMonth(), 1);
      return { from: ymd(from), to: ymd(now) };
    }
    case 'lastMonth': {
      const from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const to = new Date(now.getFullYear(), now.getMonth(), 0);
      return { from: ymd(from), to: ymd(to) };
    }
    case 'currentYear': {
      return { from: `${now.getFullYear()}-01-01`, to: ymd(now) };
    }
    case 'lastYear': {
      const y = now.getFullYear() - 1;
      return { from: `${y}-01-01`, to: `${y}-12-31` };
    }
    case 'all':
    default:
      return { from: '', to: '' };
  }
}

export function filterExpenses(
  expenses: Expense[],
  range: ExportTemplate['dateRange'],
  categories: Category[] | 'all'
): Expense[] {
  const { from, to } = resolveDateRange(range);
  return expenses
    .filter((e) => {
      if (from && e.date < from) return false;
      if (to && e.date > to) return false;
      if (categories !== 'all' && !categories.includes(e.category)) return false;
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

// ─── Export runners ───────────────────────────────────────────────────────────

export function runCSVExport(expenses: Expense[], filename: string): void {
  const headers = ['Date', 'Category', 'Amount', 'Description'];
  const rows = expenses.map((e) => [
    e.date,
    e.category,
    e.amount.toFixed(2),
    `"${e.description.replace(/"/g, '""')}"`,
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), `${filename}.csv`);
}

export function runJSONExport(expenses: Expense[], filename: string): void {
  const data = {
    exported_at: new Date().toISOString(),
    source: 'ExpenseTracker',
    total_records: expenses.length,
    total_amount: expenses.reduce((s, e) => s + e.amount, 0),
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    expenses: expenses.map(({ id, createdAt, ...rest }) => rest),
  };
  triggerDownload(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    `${filename}.json`
  );
}

export function runPDFExport(expenses: Expense[], filename: string, title: string): void {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const byCategory: Record<string, number> = {};
  for (const e of expenses) byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;

  const catRows = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, amt]) => `
      <tr>
        <td style="padding:7px 14px;border-bottom:1px solid #f0f0f0">${cat}</td>
        <td style="padding:7px 14px;border-bottom:1px solid #f0f0f0;text-align:right;font-weight:600">${formatCurrency(amt)}</td>
        <td style="padding:7px 14px;border-bottom:1px solid #f0f0f0;text-align:right;color:#9ca3af">${total > 0 ? ((amt / total) * 100).toFixed(1) : 0}%</td>
      </tr>`).join('');

  const expRows = expenses.map((e) => `
    <tr>
      <td style="padding:6px 14px;border-bottom:1px solid #f9fafb;color:#6b7280">${formatDate(e.date)}</td>
      <td style="padding:6px 14px;border-bottom:1px solid #f9fafb"><span style="background:#ede9fe;color:#7c3aed;padding:2px 8px;border-radius:999px;font-size:11px">${e.category}</span></td>
      <td style="padding:6px 14px;border-bottom:1px solid #f9fafb;text-align:right;font-weight:600">${formatCurrency(e.amount)}</td>
      <td style="padding:6px 14px;border-bottom:1px solid #f9fafb;color:#374151;max-width:200px">${e.description}</td>
    </tr>`).join('');

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#111;padding:40px;background:#fff}
.header{border-bottom:3px solid #4f46e5;padding-bottom:20px;margin-bottom:28px}.badge{display:inline-block;background:#4f46e5;color:#fff;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:600;margin-bottom:8px}
h1{font-size:24px;font-weight:800;color:#111}p.sub{color:#6b7280;font-size:13px;margin-top:4px}
.cards{display:flex;gap:16px;margin-bottom:28px}.card{flex:1;background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:16px}
.card-label{font-size:11px;color:#9ca3af;text-transform:uppercase;letter-spacing:.05em}.card-value{font-size:22px;font-weight:800;margin-top:4px}
h2{font-size:13px;font-weight:700;color:#374151;text-transform:uppercase;letter-spacing:.05em;margin:24px 0 10px}
table{width:100%;border-collapse:collapse;font-size:13px}thead tr{background:#f3f4f6}
thead th{padding:8px 14px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:#6b7280;font-weight:600}
tfoot td{background:#f3f4f6;padding:8px 14px;font-weight:700}.footer{margin-top:40px;font-size:11px;color:#9ca3af;border-top:1px solid #e5e7eb;padding-top:14px;display:flex;justify-content:space-between}
@media print{body{padding:20px}}</style></head>
<body>
<div class="header"><div class="badge">EXPENSETRACKER</div><h1>${title}</h1><p class="sub">Generated ${new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})} &middot; ${expenses.length} records</p></div>
<div class="cards">
  <div class="card"><div class="card-label">Total Spending</div><div class="card-value">${formatCurrency(total)}</div></div>
  <div class="card"><div class="card-label">Transactions</div><div class="card-value">${expenses.length}</div></div>
  <div class="card"><div class="card-label">Avg per Transaction</div><div class="card-value">${expenses.length > 0 ? formatCurrency(total / expenses.length) : '—'}</div></div>
  <div class="card"><div class="card-label">Categories</div><div class="card-value">${Object.keys(byCategory).length}</div></div>
</div>
<h2>By Category</h2>
<table><thead><tr><th>Category</th><th style="text-align:right">Amount</th><th style="text-align:right">Share</th></tr></thead><tbody>${catRows}</tbody></table>
<h2>All Transactions</h2>
<table><thead><tr><th>Date</th><th>Category</th><th style="text-align:right">Amount</th><th>Description</th></tr></thead>
<tbody>${expRows}</tbody>
<tfoot><tr><td colspan="2">Total</td><td style="text-align:right">${formatCurrency(total)}</td><td></td></tr></tfoot></table>
<div class="footer"><span>ExpenseTracker &mdash; ${filename}</span><span>${new Date().toISOString()}</span></div>
<script>window.onload=()=>window.print()</script></body></html>`;

  const win = window.open('', '_blank');
  if (win) { win.document.write(html); win.document.close(); }
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export function estimateSizeKB(expenses: Expense[], format: ExportFormat): number {
  const base = expenses.length;
  if (format === 'csv') return Math.max(1, Math.round(base * 0.08));
  if (format === 'json') return Math.max(1, Math.round(base * 0.25));
  return Math.max(5, Math.round(base * 0.4));
}

export function generateShareId(): string {
  return Array.from({ length: 12 }, () =>
    'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]
  ).join('');
}

export function getNextRunLabel(config: ScheduleConfig): string {
  if (!config.enabled) return 'Not scheduled';
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (config.frequency === 'daily') return 'Every day at midnight';
  if (config.frequency === 'weekly') return `Every ${days[config.dayOfWeek]} at midnight`;
  return `Monthly on the ${config.dayOfMonth}${ordinal(config.dayOfMonth)}`;
}

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}
