'use client';

import { useState, useMemo } from 'react';
import { Search, Filter, Trash2, Pencil, Download, X, ChevronDown } from 'lucide-react';
import { Expense, CATEGORIES, Category, FilterState } from '../lib/types';
import { formatCurrency, formatDate, exportToCSV } from '../lib/utils';
import { CategoryBadge } from './ui/Badge';
import { Modal } from './ui/Modal';
import { ExpenseForm } from './ExpenseForm';
import type { ExpenseFormData } from '../lib/types';

interface ExpenseListProps {
  expenses: Expense[];
  onUpdate: (id: string, data: ExpenseFormData) => void;
  onDelete: (id: string) => void;
}

export function ExpenseList({ expenses, onUpdate, onDelete }: ExpenseListProps) {
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    category: 'All',
    dateFrom: '',
    dateTo: '',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');

  const filtered = useMemo(() => {
    let result = [...expenses];

    if (filters.search.trim()) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (e) =>
          e.description.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
      );
    }

    if (filters.category !== 'All') {
      result = result.filter((e) => e.category === filters.category);
    }

    if (filters.dateFrom) {
      result = result.filter((e) => e.date >= filters.dateFrom);
    }

    if (filters.dateTo) {
      result = result.filter((e) => e.date <= filters.dateTo);
    }

    result.sort((a, b) => {
      const mul = sortDir === 'desc' ? -1 : 1;
      if (sortBy === 'date') return mul * a.date.localeCompare(b.date);
      return mul * (a.amount - b.amount);
    });

    return result;
  }, [expenses, filters, sortBy, sortDir]);

  const filteredTotal = filtered.reduce((s, e) => s + e.amount, 0);

  const activeFilterCount = [
    filters.category !== 'All',
    !!filters.dateFrom,
    !!filters.dateTo,
  ].filter(Boolean).length;

  function clearFilters() {
    setFilters({ search: '', category: 'All', dateFrom: '', dateTo: '' });
  }

  function toggleSort(field: 'date' | 'amount') {
    if (sortBy === field) {
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortBy(field);
      setSortDir('desc');
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
      {/* Header */}
      <div className="p-5 border-b border-gray-100">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="relative flex-1 w-full">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search expenses..."
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border transition ${
                showFilters || activeFilterCount > 0
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Filter size={14} />
              Filters
              {activeFilterCount > 0 && (
                <span className="bg-indigo-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
            {expenses.length > 0 && (
              <button
                onClick={() => exportToCSV(filtered)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition"
                title="Export to CSV"
              >
                <Download size={14} />
                <span className="hidden sm:inline">Export</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
              <select
                value={filters.category}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, category: e.target.value as Category | 'All' }))
                }
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">From</label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => setFilters((f) => ({ ...f, dateFrom: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">To</label>
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => setFilters((f) => ({ ...f, dateTo: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            {activeFilterCount > 0 && (
              <div className="sm:col-span-3 flex justify-end">
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
                >
                  <X size={12} />
                  Clear filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Table Header (desktop) */}
      {filtered.length > 0 && (
        <div className="hidden sm:grid grid-cols-[1fr_120px_130px_100px_80px] gap-4 px-5 py-2.5 text-xs font-medium text-gray-400 border-b border-gray-50">
          <button className="text-left" onClick={() => toggleSort('date')}>
            <span className="flex items-center gap-1">
              DATE
              <ChevronDown
                size={12}
                className={`transition-transform ${
                  sortBy === 'date' && sortDir === 'asc' ? 'rotate-180' : ''
                } ${sortBy === 'date' ? 'text-indigo-500' : ''}`}
              />
            </span>
          </button>
          <span>CATEGORY</span>
          <span>DESCRIPTION</span>
          <button className="text-right" onClick={() => toggleSort('amount')}>
            <span className="flex items-center gap-1 justify-end">
              AMOUNT
              <ChevronDown
                size={12}
                className={`transition-transform ${
                  sortBy === 'amount' && sortDir === 'asc' ? 'rotate-180' : ''
                } ${sortBy === 'amount' ? 'text-indigo-500' : ''}`}
              />
            </span>
          </button>
          <span />
        </div>
      )}

      {/* Expense rows */}
      <div>
        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-gray-400 text-sm">
              {expenses.length === 0
                ? 'No expenses yet. Add your first expense!'
                : 'No expenses match your filters.'}
            </p>
            {expenses.length > 0 && activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                className="mt-2 text-indigo-500 text-sm hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          filtered.map((expense, idx) => (
            <div
              key={expense.id}
              className={`group px-5 py-3.5 ${
                idx !== filtered.length - 1 ? 'border-b border-gray-50' : ''
              } hover:bg-gray-50 transition-colors`}
            >
              {/* Desktop layout */}
              <div className="hidden sm:grid grid-cols-[1fr_120px_130px_100px_80px] gap-4 items-center">
                <span className="text-sm text-gray-600">{formatDate(expense.date)}</span>
                <CategoryBadge category={expense.category} />
                <span className="text-sm text-gray-800 truncate" title={expense.description}>
                  {expense.description}
                </span>
                <span className="text-sm font-semibold text-gray-900 text-right">
                  {formatCurrency(expense.amount)}
                </span>
                <div className="flex gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setEditingExpense(expense)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                    title="Edit"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setDeleteId(expense.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Mobile layout */}
              <div className="sm:hidden flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <CategoryBadge category={expense.category} />
                    <span className="text-xs text-gray-400">{formatDate(expense.date)}</span>
                  </div>
                  <p className="text-sm text-gray-800 truncate">{expense.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-semibold text-gray-900">
                    {formatCurrency(expense.amount)}
                  </span>
                  <button
                    onClick={() => setEditingExpense(expense)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setDeleteId(expense.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer total */}
      {filtered.length > 0 && (
        <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between">
          <span className="text-xs text-gray-400">
            {filtered.length} expense{filtered.length !== 1 ? 's' : ''}
            {activeFilterCount > 0 || filters.search ? ' (filtered)' : ''}
          </span>
          <span className="text-sm font-semibold text-gray-900">
            Total: {formatCurrency(filteredTotal)}
          </span>
        </div>
      )}

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingExpense}
        onClose={() => setEditingExpense(null)}
        title="Edit Expense"
      >
        {editingExpense && (
          <ExpenseForm
            initialData={editingExpense}
            onSubmit={(data) => {
              onUpdate(editingExpense.id, data);
              setEditingExpense(null);
            }}
            onCancel={() => setEditingExpense(null)}
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete Expense"
      >
        <p className="text-sm text-gray-600 mb-5">
          Are you sure you want to delete this expense? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setDeleteId(null)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (deleteId) {
                onDelete(deleteId);
                setDeleteId(null);
              }
            }}
            className="flex-1 px-4 py-2 bg-red-600 rounded-lg text-sm font-medium text-white hover:bg-red-700 transition"
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
