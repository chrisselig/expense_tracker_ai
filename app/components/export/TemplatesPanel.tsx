'use client';

import { useState } from 'react';
import { ArrowRight, Loader2, Check } from 'lucide-react';
import { Expense } from '../../lib/types';
import {
  EXPORT_TEMPLATES,
  ExportTemplate,
  filterExpenses,
  runCSVExport,
  runJSONExport,
  runPDFExport,
  estimateSizeKB,
  addExportRecord,
} from '../../lib/exportCloud';
import { formatCurrency } from '../../lib/utils';

interface TemplatesPanelProps {
  expenses: Expense[];
  onExported: () => void;
}

function resolveDateLabel(range: ExportTemplate['dateRange']): string {
  const map: Record<ExportTemplate['dateRange'], string> = {
    currentMonth: 'This month',
    lastMonth: 'Last month',
    currentYear: 'This year',
    lastYear: 'Last year',
    all: 'All time',
  };
  return map[range];
}

export function TemplatesPanel({ expenses, onExported }: TemplatesPanelProps) {
  const [running, setRunning] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function handleExport(tpl: ExportTemplate) {
    setRunning(tpl.id);
    const filtered = filterExpenses(
      expenses,
      tpl.dateRange,
      tpl.categories === 'all' ? 'all' : tpl.categories
    );

    await new Promise((r) => setTimeout(r, 700));

    const filename = `${tpl.id}-${new Date().toISOString().slice(0, 10)}`;
    if (tpl.format === 'csv') runCSVExport(filtered, filename);
    else if (tpl.format === 'json') runJSONExport(filtered, filename);
    else runPDFExport(filtered, filename, tpl.name);

    addExportRecord({
      timestamp: new Date().toISOString(),
      templateName: tpl.name,
      format: tpl.format,
      destination: 'download',
      recordCount: filtered.length,
      sizeKB: estimateSizeKB(filtered, tpl.format),
      status: 'success',
    });

    setRunning(null);
    setDone(tpl.id);
    setTimeout(() => { setDone(null); onExported(); }, 1500);
  }

  return (
    <div className="p-5 space-y-3">
      <div className="mb-1">
        <p className="text-xs text-gray-400">
          Pre-configured exports for common use cases. One click to download.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {EXPORT_TEMPLATES.map((tpl) => {
          const filtered = filterExpenses(
            expenses,
            tpl.dateRange,
            tpl.categories === 'all' ? 'all' : tpl.categories
          );
          const total = filtered.reduce((s, e) => s + e.amount, 0);
          const isRunning = running === tpl.id;
          const isDone = done === tpl.id;

          return (
            <div
              key={tpl.id}
              className="flex items-center gap-4 p-4 bg-white border border-gray-100 rounded-xl hover:border-gray-200 hover:shadow-sm transition-all group"
            >
              {/* Icon */}
              <div className={`w-11 h-11 rounded-xl ${tpl.iconBg} flex items-center justify-center text-xl shrink-0`}>
                {tpl.emoji}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-sm font-semibold text-gray-900">{tpl.name}</span>
                  <span className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">
                    {tpl.format}
                  </span>
                </div>
                <p className="text-xs text-gray-400 truncate">{tpl.description}</p>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-[11px] text-gray-400">{resolveDateLabel(tpl.dateRange)}</span>
                  <span className="text-gray-200">·</span>
                  <span className="text-[11px] text-gray-400">{filtered.length} records</span>
                  {total > 0 && (
                    <>
                      <span className="text-gray-200">·</span>
                      <span className={`text-[11px] font-semibold ${tpl.accent}`}>{formatCurrency(total)}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Action */}
              <button
                onClick={() => handleExport(tpl)}
                disabled={!!running || filtered.length === 0}
                className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isDone
                    ? 'bg-emerald-500 text-white'
                    : filtered.length === 0
                    ? 'bg-gray-50 text-gray-300 cursor-not-allowed'
                    : 'bg-gray-900 text-white hover:bg-gray-700 group-hover:scale-105'
                }`}
              >
                {isRunning ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : isDone ? (
                  <Check size={13} />
                ) : (
                  <ArrowRight size={13} />
                )}
                {isRunning ? 'Exporting…' : isDone ? 'Done!' : 'Export'}
              </button>
            </div>
          );
        })}
      </div>

      {expenses.length === 0 && (
        <div className="mt-4 p-4 bg-amber-50 border border-amber-100 rounded-xl text-xs text-amber-700 text-center">
          Add some expenses first to enable template exports.
        </div>
      )}
    </div>
  );
}
