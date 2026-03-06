'use client';

import { useState } from 'react';
import { FileSpreadsheet, FileJson, FileText, Trash2, Inbox } from 'lucide-react';
import { ExportRecord, ExportFormat, ExportDestination, clearExportHistory } from '../../lib/exportCloud';

interface HistoryPanelProps {
  history: ExportRecord[];
  onHistoryChange: () => void;
}

const FORMAT_ICON: Record<ExportFormat, React.ElementType> = {
  csv: FileSpreadsheet,
  json: FileJson,
  pdf: FileText,
};

const FORMAT_COLOR: Record<ExportFormat, string> = {
  csv: 'text-emerald-600 bg-emerald-50',
  json: 'text-blue-600 bg-blue-50',
  pdf: 'text-red-600 bg-red-50',
};

const DEST_LABEL: Record<ExportDestination, string> = {
  download: 'Downloaded',
  email: 'Emailed',
  googleSheets: 'Google Sheets',
  dropbox: 'Dropbox',
  onedrive: 'OneDrive',
};

function timeAgo(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function HistoryPanel({ history, onHistoryChange }: HistoryPanelProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  function handleClear() {
    clearExportHistory();
    onHistoryChange();
    setConfirmClear(false);
  }

  if (history.length === 0) {
    return (
      <div className="p-5">
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
            <Inbox size={24} className="text-gray-400" />
          </div>
          <p className="text-sm font-medium text-gray-500">No export history yet</p>
          <p className="text-xs text-gray-400 mt-1">
            Your exports will appear here after you run them.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 space-y-4">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-400">{history.length} export{history.length !== 1 ? 's' : ''}</p>
        {!confirmClear ? (
          <button
            onClick={() => setConfirmClear(true)}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition"
          >
            <Trash2 size={12} />
            Clear history
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Are you sure?</span>
            <button onClick={handleClear} className="text-xs font-semibold text-red-500 hover:text-red-700">
              Yes, clear
            </button>
            <button onClick={() => setConfirmClear(false)} className="text-xs text-gray-400 hover:text-gray-600">
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="relative">
        <div className="absolute left-[22px] top-0 bottom-0 w-px bg-gray-100" />
        <div className="space-y-3">
          {history.map((record) => {
            const Icon = FORMAT_ICON[record.format];
            const colorClass = FORMAT_COLOR[record.format];

            return (
              <div key={record.id} className="flex gap-3 relative">
                {/* Icon bubble on timeline */}
                <div className={`w-11 h-11 rounded-xl shrink-0 flex items-center justify-center ${colorClass} z-10`}>
                  <Icon size={16} />
                </div>

                {/* Content */}
                <div className="flex-1 bg-white border border-gray-100 rounded-xl p-3.5 hover:border-gray-200 transition">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{record.templateName}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${colorClass}`}>
                          {record.format}
                        </span>
                        <span className="text-xs text-gray-400">{DEST_LABEL[record.destination]}</span>
                        <span className="text-gray-200">·</span>
                        <span className="text-xs text-gray-400">{record.recordCount} records</span>
                        <span className="text-gray-200">·</span>
                        <span className="text-xs text-gray-400">~{record.sizeKB}KB</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          record.status === 'success'
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'bg-red-50 text-red-500'
                        }`}
                      >
                        {record.status === 'success' ? 'Success' : 'Failed'}
                      </span>
                      <p className="text-[11px] text-gray-400 mt-1">{timeAgo(record.timestamp)}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stats summary */}
      <div className="mt-2 p-4 bg-gray-50 rounded-xl border border-gray-100">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Summary</p>
        <div className="grid grid-cols-3 gap-4">
          {(['csv', 'json', 'pdf'] as ExportFormat[]).map((fmt) => {
            const Icon = FORMAT_ICON[fmt];
            const count = history.filter((r) => r.format === fmt).length;
            return (
              <div key={fmt} className="text-center">
                <div className={`w-8 h-8 rounded-lg ${FORMAT_COLOR[fmt]} flex items-center justify-center mx-auto mb-1`}>
                  <Icon size={14} />
                </div>
                <p className="text-base font-bold text-gray-800">{count}</p>
                <p className="text-[10px] text-gray-400 uppercase">{fmt}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
