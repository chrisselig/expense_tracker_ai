'use client';

import { useState, useEffect } from 'react';
import { Bell, Check, Clock } from 'lucide-react';
import {
  ScheduleConfig,
  ExportFormat,
  loadScheduleConfig,
  saveScheduleConfig,
  getNextRunLabel,
} from '../../lib/exportCloud';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function SchedulePanel() {
  const [config, setConfig] = useState<ScheduleConfig>(loadScheduleConfig());
  const [saved, setSaved] = useState(false);

  // Load from storage on mount
  useEffect(() => {
    setConfig(loadScheduleConfig());
  }, []);

  function update(partial: Partial<ScheduleConfig>) {
    setConfig((prev) => ({ ...prev, ...partial }));
    setSaved(false);
  }

  function handleSave() {
    saveScheduleConfig(config);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="p-5 space-y-6">
      {/* Enable toggle */}
      <div className="flex items-center justify-between p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
        <div>
          <p className="text-sm font-semibold text-indigo-900">Automatic Backups</p>
          <p className="text-xs text-indigo-500 mt-0.5">
            Automatically export your data on a schedule
          </p>
        </div>
        <button
          onClick={() => update({ enabled: !config.enabled })}
          className={`relative w-11 h-6 rounded-full transition-colors ${
            config.enabled ? 'bg-indigo-600' : 'bg-gray-200'
          }`}
        >
          <span
            className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
              config.enabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      <div className={`space-y-5 transition-opacity ${config.enabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
        {/* Frequency */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2.5">
            Frequency
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['daily', 'weekly', 'monthly'] as const).map((freq) => (
              <button
                key={freq}
                onClick={() => update({ frequency: freq })}
                className={`py-2.5 rounded-xl border-2 text-sm font-medium capitalize transition ${
                  config.frequency === freq
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {freq}
              </button>
            ))}
          </div>
        </div>

        {/* Day selector */}
        {config.frequency === 'weekly' && (
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2.5">
              Day of Week
            </label>
            <div className="flex gap-1.5 flex-wrap">
              {DAYS.map((day, i) => (
                <button
                  key={day}
                  onClick={() => update({ dayOfWeek: i })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    config.dayOfWeek === i
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>
        )}

        {config.frequency === 'monthly' && (
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2.5">
              Day of Month
            </label>
            <div className="flex gap-2 items-center">
              <input
                type="number"
                min={1}
                max={28}
                value={config.dayOfMonth}
                onChange={(e) => update({ dayOfMonth: Math.min(28, Math.max(1, Number(e.target.value))) })}
                className="w-20 px-3 py-2 border border-gray-200 rounded-lg text-sm text-center focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <span className="text-sm text-gray-400">of each month (max 28 for consistency)</span>
            </div>
          </div>
        )}

        {/* Format */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2.5">
            Export Format
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['csv', 'json', 'pdf'] as ExportFormat[]).map((fmt) => (
              <button
                key={fmt}
                onClick={() => update({ format: fmt })}
                className={`py-2.5 rounded-xl border-2 text-sm font-semibold uppercase tracking-wide transition ${
                  config.format === fmt
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 text-gray-500 hover:border-gray-300'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        {/* Destination */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2.5">
            Send To
          </label>
          <div className="grid grid-cols-2 gap-2">
            {([
              { id: 'download', label: 'Auto-download' },
              { id: 'email', label: 'Email' },
            ] as const).map(({ id, label }) => (
              <button
                key={id}
                onClick={() => update({ destination: id })}
                className={`py-2.5 rounded-xl border-2 text-sm font-medium transition ${
                  config.destination === id
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {config.destination === 'email' && (
            <input
              type="email"
              placeholder="your@email.com"
              value={config.email}
              onChange={(e) => update({ email: e.target.value })}
              className="mt-2 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          )}
        </div>

        {/* Next run preview */}
        <div className="flex items-center gap-2.5 p-3.5 bg-gray-50 rounded-xl border border-gray-100">
          <Clock size={15} className="text-indigo-400 shrink-0" />
          <div>
            <p className="text-xs font-medium text-gray-700">Next scheduled export</p>
            <p className="text-xs text-gray-400 mt-0.5">{getNextRunLabel(config)}</p>
          </div>
          {config.enabled && (
            <span className="ml-auto flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              Active
            </span>
          )}
        </div>
      </div>

      {/* Notification tip */}
      <div className="flex items-start gap-2.5 p-3.5 bg-amber-50 border border-amber-100 rounded-xl">
        <Bell size={14} className="text-amber-500 mt-0.5 shrink-0" />
        <p className="text-xs text-amber-700">
          Scheduled exports run in the browser when the app is open. For true background sync, connect a cloud integration above.
        </p>
      </div>

      {/* Save */}
      <button
        onClick={handleSave}
        className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition ${
          saved
            ? 'bg-emerald-500 text-white'
            : 'bg-gray-900 text-white hover:bg-gray-700'
        }`}
      >
        {saved ? <><Check size={15} /> Schedule Saved</> : 'Save Schedule'}
      </button>
    </div>
  );
}
