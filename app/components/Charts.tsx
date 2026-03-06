'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Expense, CATEGORY_COLORS, Category } from '../lib/types';
import { getLast6MonthsData, getSpendingByCategory, formatCurrency } from '../lib/utils';

interface ChartsProps {
  expenses: Expense[];
}

interface TooltipBarProps {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}

function CustomTooltipBar({ active, payload, label }: TooltipBarProps) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-lg text-sm">
        <p className="font-medium text-gray-700">{label}</p>
        <p className="text-indigo-600 font-semibold">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
}

interface PiePayloadItem {
  value: number;
  name: string;
  payload: { fill: string; percent: number };
}

interface TooltipPieProps {
  active?: boolean;
  payload?: PiePayloadItem[];
}

function CustomTooltipPie({ active, payload }: TooltipPieProps) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-lg text-sm">
        <p className="font-medium text-gray-700">{payload[0].name}</p>
        <p className="font-semibold" style={{ color: payload[0].payload.fill }}>
          {formatCurrency(payload[0].value)}
        </p>
        <p className="text-gray-400 text-xs">{payload[0].payload.percent.toFixed(1)}%</p>
      </div>
    );
  }
  return null;
}

export function Charts({ expenses }: ChartsProps) {
  const monthlyData = getLast6MonthsData(expenses);
  const byCategory = getSpendingByCategory(expenses);
  const total = Object.values(byCategory).reduce((s, v) => s + v, 0);

  const pieData = Object.entries(byCategory)
    .filter(([, v]) => v > 0)
    .map(([cat, value]) => ({
      name: cat,
      value,
      fill: CATEGORY_COLORS[cat as Category],
      percent: total > 0 ? (value / total) * 100 : 0,
    }))
    .sort((a, b) => b.value - a.value);

  const hasData = expenses.length > 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Monthly Spending Bar Chart */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Monthly Spending (Last 6 Months)</h3>
        {hasData ? (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip content={<CustomTooltipBar />} />
              <Bar dataKey="amount" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[220px] flex items-center justify-center text-gray-400 text-sm">
            Add expenses to see your spending trend
          </div>
        )}
      </div>

      {/* Category Pie Chart */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Spending by Category</h3>
        {pieData.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltipPie />} />
              <Legend
                formatter={(value) => (
                  <span className="text-xs text-gray-600">{value}</span>
                )}
                iconSize={10}
                iconType="circle"
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[220px] flex items-center justify-center text-gray-400 text-sm">
            Add expenses to see category breakdown
          </div>
        )}
      </div>
    </div>
  );
}
