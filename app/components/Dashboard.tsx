'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { Expense } from '../lib/types';
import { SummaryCards } from './SummaryCards';
import { Charts } from './Charts';
import { ExpenseList } from './ExpenseList';
import { ExportModal } from './ExportModal';
import type { ExpenseFormData } from '../lib/types';

interface DashboardProps {
  expenses: Expense[];
  isLoaded: boolean;
  onUpdate: (id: string, data: ExpenseFormData) => void;
  onDelete: (id: string) => void;
}

export function Dashboard({ expenses, isLoaded, onUpdate, onDelete }: DashboardProps) {
  const [exportOpen, setExportOpen] = useState(false);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-400">Loading your expenses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-400 mt-0.5">Track and manage your personal expenses</p>
        </div>
        <button
          onClick={() => setExportOpen(true)}
          disabled={expenses.length === 0}
          className="flex items-center gap-1.5 px-3.5 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Download size={15} />
          Export Data
        </button>
      </div>

      <SummaryCards expenses={expenses} />
      <Charts expenses={expenses} />

      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">All Expenses</h2>
        <ExpenseList expenses={expenses} onUpdate={onUpdate} onDelete={onDelete} />
      </div>

      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        expenses={expenses}
      />
    </div>
  );
}
