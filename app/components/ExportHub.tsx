'use client';

import { useState, useEffect } from 'react';
import { X, LayoutTemplate, Cloud, Clock, History } from 'lucide-react';
import { Expense } from '../lib/types';
import { ExportRecord, loadExportHistory } from '../lib/exportCloud';
import { TemplatesPanel } from './export/TemplatesPanel';
import { CloudPanel } from './export/CloudPanel';
import { SchedulePanel } from './export/SchedulePanel';
import { HistoryPanel } from './export/HistoryPanel';

type Tab = 'templates' | 'cloud' | 'schedule' | 'history';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'cloud', label: 'Cloud & Share', icon: Cloud },
  { id: 'schedule', label: 'Schedule', icon: Clock },
  { id: 'history', label: 'History', icon: History },
];

interface ExportHubProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

export function ExportHub({ isOpen, onClose, expenses }: ExportHubProps) {
  const [activeTab, setActiveTab] = useState<Tab>('templates');
  const [history, setHistory] = useState<ExportRecord[]>([]);

  function refreshHistory() {
    setHistory(loadExportHistory());
  }

  useEffect(() => {
    if (isOpen) {
      setActiveTab('templates');
      refreshHistory();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Slide-over drawer */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer header */}
        <div className="shrink-0 px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold">Export & Integrations</h2>
              <p className="text-xs text-indigo-200 mt-0.5">
                {expenses.length} expenses · export, sync, and share your data
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition"
            >
              <X size={17} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mt-4">
            {TABS.map(({ id, label, icon: Icon }) => {
              const historyCount = id === 'history' ? history.length : 0;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === id
                      ? 'bg-white text-indigo-700 shadow-sm'
                      : 'text-indigo-200 hover:bg-white/10'
                  }`}
                >
                  <Icon size={12} />
                  {label}
                  {id === 'history' && historyCount > 0 && (
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center ${
                      activeTab === id ? 'bg-indigo-100 text-indigo-700' : 'bg-white/20 text-white'
                    }`}>
                      {historyCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto bg-gray-50/50">
          {activeTab === 'templates' && (
            <TemplatesPanel
              expenses={expenses}
              onExported={() => { refreshHistory(); }}
            />
          )}
          {activeTab === 'cloud' && <CloudPanel expenses={expenses} />}
          {activeTab === 'schedule' && <SchedulePanel />}
          {activeTab === 'history' && (
            <HistoryPanel history={history} onHistoryChange={refreshHistory} />
          )}
        </div>
      </div>
    </>
  );
}
