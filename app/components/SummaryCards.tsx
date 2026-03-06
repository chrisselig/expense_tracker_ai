'use client';

import { TrendingUp, Calendar, Tag, Receipt } from 'lucide-react';
import { Expense } from '../lib/types';
import {
  formatCurrency,
  getTotalSpending,
  getMonthlySpending,
  getTopCategory,
  getMonthString,
} from '../lib/utils';

interface SummaryCardsProps {
  expenses: Expense[];
}

export function SummaryCards({ expenses }: SummaryCardsProps) {
  const total = getTotalSpending(expenses);
  const monthly = getMonthlySpending(expenses);
  const topCat = getTopCategory(expenses);
  const thisMonthLabel = new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  // Month-over-month comparison
  const prevMonthDate = new Date();
  prevMonthDate.setMonth(prevMonthDate.getMonth() - 1);
  const prevMonthStr = getMonthString(prevMonthDate);
  const prevMonthly = getMonthlySpending(expenses, prevMonthStr);
  const monthChange =
    prevMonthly > 0 ? ((monthly - prevMonthly) / prevMonthly) * 100 : null;

  const cards = [
    {
      label: 'Total Spending',
      value: formatCurrency(total),
      sub: `${expenses.length} expense${expenses.length !== 1 ? 's' : ''} total`,
      icon: Receipt,
      color: 'bg-indigo-50 text-indigo-600',
      border: 'border-indigo-100',
    },
    {
      label: thisMonthLabel,
      value: formatCurrency(monthly),
      sub:
        monthChange !== null
          ? `${monthChange >= 0 ? '+' : ''}${monthChange.toFixed(1)}% vs last month`
          : 'No previous month data',
      subColor:
        monthChange !== null
          ? monthChange > 0
            ? 'text-red-500'
            : 'text-green-500'
          : 'text-gray-400',
      icon: Calendar,
      color: 'bg-blue-50 text-blue-600',
      border: 'border-blue-100',
    },
    {
      label: 'Top Category',
      value: topCat ? topCat.category : '—',
      sub: topCat ? formatCurrency(topCat.amount) + ' spent' : 'No expenses yet',
      icon: Tag,
      color: 'bg-purple-50 text-purple-600',
      border: 'border-purple-100',
    },
    {
      label: 'Avg per Expense',
      value: expenses.length > 0 ? formatCurrency(total / expenses.length) : '—',
      sub: 'across all time',
      icon: TrendingUp,
      color: 'bg-emerald-50 text-emerald-600',
      border: 'border-emerald-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`bg-white rounded-2xl border ${card.border} p-5 flex flex-col gap-3 shadow-sm`}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 truncate">{card.label}</p>
              <span className={`p-2 rounded-xl ${card.color}`}>
                <Icon size={16} />
              </span>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 tracking-tight">{card.value}</p>
              <p className={`text-xs mt-1 ${card.subColor || 'text-gray-400'}`}>{card.sub}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
