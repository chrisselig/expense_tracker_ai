'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  X,
  FileText,
  FileJson,
  FileSpreadsheet,
  Calendar,
  Tag,
  Eye,
  Download,
  CheckSquare,
  Square,
  Loader2,
} from 'lucide-react';
import { Expense, CATEGORIES, Category } from '../lib/types';
import { formatCurrency, formatDate, getTodayString } from '../lib/utils';
import { CategoryBadge } from './ui/Badge';
import {
  ExportOptions,
  filterExpensesForExport,
  exportCSV,
  exportJSON,
  exportPDF,
  ALL_CATEGORIES_SELECTED,
} from '../lib/exportFormats';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

type Format = ExportOptions['format'];
type Step = 'configure' | 'preview';

const FORMAT_OPTIONS: { id: Format; label: string; description: string; icon: React.ElementType }[] =
  [
    {
      id: 'csv',
      label: 'CSV',
      description: 'Spreadsheet-compatible, works with Excel & Google Sheets',
      icon: FileSpreadsheet,
    },
    {
      id: 'json',
      label: 'JSON',
      description: 'Structured data format, ideal for developers & APIs',
      icon: FileJson,
    },
    {
      id: 'pdf',
      label: 'PDF',
      description: 'Formatted report with summary & category breakdown',
      icon: FileText,
    },
  ];

export function ExportModal({ isOpen, onClose, expenses }: ExportModalProps) {
  const [step, setStep] = useState<Step>('configure');
  const [format, setFormat] = useState<Format>('csv');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState(getTodayString());
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([...ALL_CATEGORIES_SELECTED]);
  const [filename, setFilename] = useState('expenses-export');
  const [isExporting, setIsExporting] = useState(false);

  // Reset on open
  useEffect(() => {
    if (isOpen) {
      setStep('configure');
      setFormat('csv');
      setDateFrom('');
      setDateTo(getTodayString());
      setSelectedCategories([...ALL_CATEGORIES_SELECTED]);
      setFilename(`expenses-${getTodayString()}`);
      setIsExporting(false);
    }
  }, [isOpen]);

  // Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const filtered = useMemo(
    () => filterExpensesForExport(expenses, { dateFrom, dateTo, categories: selectedCategories }),
    [expenses, dateFrom, dateTo, selectedCategories]
  );

  const totalAmount = filtered.reduce((s, e) => s + e.amount, 0);

  function toggleCategory(cat: Category) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function toggleAllCategories() {
    setSelectedCategories((prev) =>
      prev.length === CATEGORIES.length ? [] : [...ALL_CATEGORIES_SELECTED]
    );
  }

  async function handleExport() {
    if (filtered.length === 0) return;
    setIsExporting(true);
    // Small delay for loading state UX
    await new Promise((r) => setTimeout(r, 600));
    const name = filename.trim() || 'expenses-export';
    if (format === 'csv') exportCSV(filtered, name);
    else if (format === 'json') exportJSON(filtered, name);
    else exportPDF(filtered, name);
    setIsExporting(false);
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Export Data</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {step === 'configure' ? 'Configure your export options' : 'Preview before downloading'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex px-6 pt-4 gap-2 shrink-0">
          {(['configure', 'preview'] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <button
                onClick={() => s === 'preview' && filtered.length > 0 && setStep(s)}
                className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition ${
                  step === s
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <span className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold ${
                  step === s ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  {i + 1}
                </span>
                {s === 'configure' ? 'Configure' : 'Preview'}
              </button>
              {i === 0 && <div className="w-6 h-px bg-gray-200" />}
            </div>
          ))}
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-6 py-4">
          {step === 'configure' ? (
            <div className="space-y-6">
              {/* Format */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                  Export Format
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {FORMAT_OPTIONS.map(({ id, label, description, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => setFormat(id)}
                      className={`flex flex-col items-start p-3.5 rounded-xl border-2 text-left transition ${
                        format === id
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Icon
                        size={20}
                        className={format === id ? 'text-indigo-600' : 'text-gray-400'}
                      />
                      <span className={`mt-2 text-sm font-semibold ${format === id ? 'text-indigo-700' : 'text-gray-700'}`}>
                        {label}
                      </span>
                      <span className="text-xs text-gray-400 mt-0.5 leading-tight">{description}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Date range */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                  <Calendar size={12} />
                  Date Range
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">From</label>
                    <input
                      type="date"
                      value={dateFrom}
                      max={dateTo || getTodayString()}
                      onChange={(e) => setDateFrom(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">To</label>
                    <input
                      type="date"
                      value={dateTo}
                      min={dateFrom}
                      max={getTodayString()}
                      onChange={(e) => setDateTo(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
                {!dateFrom && (
                  <p className="text-xs text-gray-400 mt-1.5">No start date = include all past expenses</p>
                )}
              </div>

              {/* Category filter */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    <Tag size={12} />
                    Categories
                  </label>
                  <button
                    onClick={toggleAllCategories}
                    className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700"
                  >
                    {selectedCategories.length === CATEGORIES.length ? (
                      <><CheckSquare size={12} /> Deselect all</>
                    ) : (
                      <><Square size={12} /> Select all</>
                    )}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => {
                    const active = selectedCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        onClick={() => toggleCategory(cat)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                          active
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Filename */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Filename
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={filename}
                    onChange={(e) => setFilename(e.target.value)}
                    placeholder="expenses-export"
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-gray-400 shrink-0">.{format}</span>
                </div>
              </div>
            </div>
          ) : (
            /* Preview step */
            <div className="space-y-4">
              {filtered.length === 0 ? (
                <div className="py-12 text-center text-gray-400 text-sm">
                  No expenses match your filters. Go back and adjust your settings.
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto rounded-xl border border-gray-100">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-100">
                          <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
                          <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Category</th>
                          <th className="px-4 py-2.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                          <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.slice(0, 8).map((e, i) => (
                          <tr key={e.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                            <td className="px-4 py-2.5 text-gray-500 whitespace-nowrap">{formatDate(e.date)}</td>
                            <td className="px-4 py-2.5"><CategoryBadge category={e.category} /></td>
                            <td className="px-4 py-2.5 text-right font-semibold text-gray-900">{formatCurrency(e.amount)}</td>
                            <td className="px-4 py-2.5 text-gray-700 max-w-[180px] truncate">{e.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {filtered.length > 8 && (
                      <div className="px-4 py-2 text-xs text-gray-400 bg-gray-50 border-t border-gray-100 text-center">
                        + {filtered.length - 8} more rows not shown in preview
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 shrink-0">
          {/* Export summary bar */}
          <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3 mb-4">
            <div className="flex gap-5">
              <div>
                <p className="text-xs text-gray-400">Records</p>
                <p className="text-sm font-bold text-gray-900">{filtered.length}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Total Amount</p>
                <p className="text-sm font-bold text-gray-900">{formatCurrency(totalAmount)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Format</p>
                <p className="text-sm font-bold text-gray-900 uppercase">{format}</p>
              </div>
            </div>
            {selectedCategories.length < CATEGORIES.length && (
              <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                {selectedCategories.length} of {CATEGORIES.length} categories
              </span>
            )}
          </div>

          <div className="flex gap-3">
            {step === 'configure' ? (
              <>
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setStep('preview')}
                  disabled={filtered.length === 0 || selectedCategories.length === 0}
                  className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Eye size={15} />
                  Preview ({filtered.length})
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setStep('configure')}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
                >
                  Back
                </button>
                <button
                  onClick={handleExport}
                  disabled={isExporting || filtered.length === 0}
                  className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition disabled:opacity-60"
                >
                  {isExporting ? (
                    <><Loader2 size={15} className="animate-spin" /> Exporting...</>
                  ) : (
                    <><Download size={15} /> Download .{format}</>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
