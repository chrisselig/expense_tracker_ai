import { Expense, Category, CATEGORIES } from './types';
import { formatCurrency, formatDate } from './utils';

export interface ExportOptions {
  format: 'csv' | 'json' | 'pdf';
  filename: string;
  dateFrom: string;
  dateTo: string;
  categories: Category[];
}

export function filterExpensesForExport(
  expenses: Expense[],
  options: Pick<ExportOptions, 'dateFrom' | 'dateTo' | 'categories'>
): Expense[] {
  return expenses
    .filter((e) => {
      if (options.dateFrom && e.date < options.dateFrom) return false;
      if (options.dateTo && e.date > options.dateTo) return false;
      if (options.categories.length > 0 && !options.categories.includes(e.category)) return false;
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function exportCSV(expenses: Expense[], filename: string): void {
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

export function exportJSON(expenses: Expense[], filename: string): void {
  const data = {
    exported_at: new Date().toISOString(),
    total_records: expenses.length,
    total_amount: expenses.reduce((s, e) => s + e.amount, 0),
    expenses: expenses.map((e) => ({
      date: e.date,
      category: e.category,
      amount: e.amount,
      description: e.description,
    })),
  };
  triggerDownload(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    `${filename}.json`
  );
}

export function exportPDF(expenses: Expense[], filename: string): void {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const byCategory: Record<string, number> = {};
  for (const e of expenses) {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  }

  const categoryRows = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(
      ([cat, amt]) => `
      <tr>
        <td style="padding:6px 12px;border-bottom:1px solid #f0f0f0;">${cat}</td>
        <td style="padding:6px 12px;border-bottom:1px solid #f0f0f0;text-align:right;font-weight:600;">${formatCurrency(amt)}</td>
        <td style="padding:6px 12px;border-bottom:1px solid #f0f0f0;text-align:right;color:#6b7280;">${((amt / total) * 100).toFixed(1)}%</td>
      </tr>`
    )
    .join('');

  const expenseRows = expenses
    .map(
      (e) => `
      <tr>
        <td style="padding:6px 12px;border-bottom:1px solid #f0f0f0;color:#6b7280;">${formatDate(e.date)}</td>
        <td style="padding:6px 12px;border-bottom:1px solid #f0f0f0;">
          <span style="background:#ede9fe;color:#7c3aed;padding:2px 8px;border-radius:9999px;font-size:11px;">${e.category}</span>
        </td>
        <td style="padding:6px 12px;border-bottom:1px solid #f0f0f0;text-align:right;font-weight:600;">${formatCurrency(e.amount)}</td>
        <td style="padding:6px 12px;border-bottom:1px solid #f0f0f0;color:#374151;">${e.description}</td>
      </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${filename}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #111; background: #fff; padding: 40px; }
    h1 { font-size: 22px; font-weight: 700; color: #4f46e5; }
    .meta { color: #6b7280; font-size: 13px; margin-top: 4px; }
    .summary { display: flex; gap: 24px; margin: 28px 0; }
    .card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 10px; padding: 16px 24px; }
    .card-label { font-size: 11px; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.05em; }
    .card-value { font-size: 22px; font-weight: 700; color: #111; margin-top: 4px; }
    h2 { font-size: 14px; font-weight: 600; color: #374151; margin: 24px 0 10px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    thead tr { background: #f3f4f6; }
    thead th { padding: 8px 12px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; font-weight: 600; }
    thead th:last-child { text-align: right; }
    .footer { margin-top: 40px; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb; padding-top: 16px; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <h1>Expense Report</h1>
  <p class="meta">Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

  <div class="summary">
    <div class="card">
      <div class="card-label">Total Expenses</div>
      <div class="card-value">${expenses.length}</div>
    </div>
    <div class="card">
      <div class="card-label">Total Amount</div>
      <div class="card-value">${formatCurrency(total)}</div>
    </div>
    <div class="card">
      <div class="card-label">Categories</div>
      <div class="card-value">${Object.keys(byCategory).length}</div>
    </div>
  </div>

  <h2>Spending by Category</h2>
  <table>
    <thead><tr><th>Category</th><th style="text-align:right;">Amount</th><th style="text-align:right;">Share</th></tr></thead>
    <tbody>${categoryRows}</tbody>
  </table>

  <h2>All Expenses</h2>
  <table>
    <thead><tr><th>Date</th><th>Category</th><th style="text-align:right;">Amount</th><th>Description</th></tr></thead>
    <tbody>${expenseRows}</tbody>
    <tfoot>
      <tr style="background:#f3f4f6;">
        <td colspan="2" style="padding:8px 12px;font-weight:700;">Total</td>
        <td style="padding:8px 12px;text-align:right;font-weight:700;">${formatCurrency(total)}</td>
        <td></td>
      </tr>
    </tfoot>
  </table>

  <div class="footer">ExpenseTracker &mdash; ${filename}</div>
  <script>window.onload = () => { window.print(); }</script>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const ALL_CATEGORIES_SELECTED = CATEGORIES;
