'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Loader2,
  Mail,
  Link2,
  Copy,
  Check,
  RefreshCw,
  Unplug,
} from 'lucide-react';
import { ConnectionStatus, generateShareId } from '../../lib/exportCloud';
import { Expense } from '../../lib/types';

interface ServiceConfig {
  id: keyof ServiceState;
  name: string;
  description: string;
  logo: string;
  color: string;
  badge: string;
}

interface ServiceState {
  googleSheets: ConnectionStatus;
  googleDrive: ConnectionStatus;
  dropbox: ConnectionStatus;
  onedrive: ConnectionStatus;
}

const SERVICES: ServiceConfig[] = [
  {
    id: 'googleSheets',
    name: 'Google Sheets',
    description: 'Auto-sync expenses to a live spreadsheet',
    logo: '📊',
    color: 'bg-green-50 border-green-100',
    badge: 'Recommended',
  },
  {
    id: 'googleDrive',
    name: 'Google Drive',
    description: 'Save export files directly to your Drive',
    logo: '📁',
    color: 'bg-yellow-50 border-yellow-100',
    badge: '',
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    description: 'Backup to your Dropbox automatically',
    logo: '📦',
    color: 'bg-blue-50 border-blue-100',
    badge: '',
  },
  {
    id: 'onedrive',
    name: 'OneDrive',
    description: 'Sync with Microsoft OneDrive & Office',
    logo: '☁️',
    color: 'bg-sky-50 border-sky-100',
    badge: '',
  },
];

interface CloudPanelProps {
  expenses: Expense[];
}

export function CloudPanel({ expenses: _e }: CloudPanelProps) {
  void _e; // passed for future cloud sync use
  const [services, setServices] = useState<ServiceState>({
    googleSheets: 'disconnected',
    googleDrive: 'disconnected',
    dropbox: 'disconnected',
    onedrive: 'disconnected',
  });
  const [syncing, setSyncing] = useState<keyof ServiceState | null>(null);
  const [lastSync, setLastSync] = useState<Partial<Record<keyof ServiceState, string>>>({});

  // Email
  const [email, setEmail] = useState('');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  // Share link
  const [shareLink, setShareLink] = useState('');
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleConnect(id: keyof ServiceState) {
    setServices((prev) => ({ ...prev, [id]: 'connecting' }));
    await new Promise((r) => setTimeout(r, 1800));
    setServices((prev) => ({ ...prev, [id]: 'connected' }));
    setLastSync((prev) => ({ ...prev, [id]: new Date().toLocaleTimeString() }));
  }

  function handleDisconnect(id: keyof ServiceState) {
    setServices((prev) => ({ ...prev, [id]: 'disconnected' }));
    setLastSync((prev) => { const n = { ...prev }; delete n[id]; return n; });
  }

  async function handleSync(id: keyof ServiceState) {
    setSyncing(id);
    await new Promise((r) => setTimeout(r, 1200));
    setSyncing(null);
    setLastSync((prev) => ({ ...prev, [id]: new Date().toLocaleTimeString() }));
  }

  async function handleSendEmail() {
    if (!email || !email.includes('@')) return;
    setEmailStatus('sending');
    await new Promise((r) => setTimeout(r, 1500));
    setEmailStatus('sent');
    setTimeout(() => { setEmailStatus('idle'); setEmail(''); }, 3000);
  }

  async function handleGenerateLink() {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 800));
    setShareLink(`https://exptrack.app/share/${generateShareId()}`);
    setGenerating(false);
  }

  function handleCopy() {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="p-5 space-y-6">
      {/* Connected Services */}
      <section>
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Cloud Integrations
        </h3>
        <div className="space-y-2.5">
          {SERVICES.map((svc) => {
            const status = services[svc.id];
            const isConnecting = status === 'connecting';
            const isConnected = status === 'connected';
            const isSyncing = syncing === svc.id;

            return (
              <div
                key={svc.id}
                className={`flex items-center gap-3 p-3.5 rounded-xl border ${svc.color}`}
              >
                <span className="text-2xl">{svc.logo}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-800">{svc.name}</span>
                    {svc.badge && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 bg-indigo-100 text-indigo-600 rounded-full">
                        {svc.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{svc.description}</p>
                  {isConnected && lastSync[svc.id] && (
                    <p className="text-[11px] text-emerald-600 mt-1">
                      Last synced at {lastSync[svc.id]}
                    </p>
                  )}
                </div>

                {/* Status + action */}
                <div className="flex items-center gap-2 shrink-0">
                  {isConnected ? (
                    <>
                      <CheckCircle2 size={15} className="text-emerald-500" />
                      <button
                        onClick={() => handleSync(svc.id)}
                        disabled={isSyncing}
                        className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-white rounded-lg transition"
                        title="Sync now"
                      >
                        <RefreshCw size={13} className={isSyncing ? 'animate-spin text-indigo-500' : ''} />
                      </button>
                      <button
                        onClick={() => handleDisconnect(svc.id)}
                        className="p-1.5 text-gray-300 hover:text-red-400 hover:bg-white rounded-lg transition"
                        title="Disconnect"
                      >
                        <Unplug size={13} />
                      </button>
                    </>
                  ) : (
                    <>
                      <Circle size={15} className="text-gray-300" />
                      <button
                        onClick={() => handleConnect(svc.id)}
                        disabled={isConnecting}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50 transition disabled:opacity-60"
                      >
                        {isConnecting ? (
                          <><Loader2 size={11} className="animate-spin" /> Connecting…</>
                        ) : (
                          'Connect'
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Email Export */}
      <section>
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Email Export
        </h3>
        <div className="bg-gray-50 rounded-xl p-4 space-y-3">
          <p className="text-xs text-gray-400">
            Send a full CSV export to any email address instantly.
          </p>
          {emailStatus === 'sent' ? (
            <div className="flex items-center gap-2 text-sm text-emerald-600 font-medium py-2">
              <CheckCircle2 size={16} />
              Export sent successfully!
            </div>
          ) : (
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  placeholder="recipient@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendEmail()}
                  className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                />
              </div>
              <button
                onClick={handleSendEmail}
                disabled={emailStatus === 'sending' || !email}
                className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {emailStatus === 'sending' ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Mail size={13} />
                )}
                Send
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Share Link */}
      <section>
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Shareable Link
        </h3>
        <div className="bg-gray-50 rounded-xl p-4 space-y-3">
          <p className="text-xs text-gray-400">
            Generate a read-only link to share your expense data with others.
          </p>
          {shareLink ? (
            <div className="space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Link2 size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={shareLink}
                    readOnly
                    className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-xs bg-white text-gray-600 font-mono focus:outline-none"
                  />
                </div>
                <button
                  onClick={handleCopy}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                    copied
                      ? 'bg-emerald-500 text-white'
                      : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-px flex-1 bg-gray-200" />
                <span className="text-[11px] text-gray-400">Link expires in 7 days</span>
                <div className="h-px flex-1 bg-gray-200" />
              </div>
              {/* QR Code placeholder */}
              <div className="flex justify-center pt-1">
                <QRPlaceholder value={shareLink} />
              </div>
            </div>
          ) : (
            <button
              onClick={handleGenerateLink}
              disabled={generating}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
            >
              {generating ? (
                <><Loader2 size={14} className="animate-spin" /> Generating…</>
              ) : (
                <><Link2 size={14} /> Generate Share Link</>
              )}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

// Deterministic QR-like SVG grid based on input string
function QRPlaceholder({ value }: { value: string }) {
  const SIZE = 21;
  const CELL = 6;

  // simple hash to seed the grid
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }

  function cell(row: number, col: number): boolean {
    // Fixed finder patterns at corners
    if ((row < 7 && col < 7) || (row < 7 && col >= SIZE - 7) || (row >= SIZE - 7 && col < 7)) {
      const r = row % 7;
      const c = col < 7 ? col % 7 : col - (SIZE - 7);
      const rr = row >= SIZE - 7 ? row - (SIZE - 7) : row;
      const cc = col >= SIZE - 7 ? col - (SIZE - 7) : col;
      const rFinal = row >= SIZE - 7 ? rr : r;
      const cFinal = col >= SIZE - 7 ? cc : c;
      if (rFinal === 0 || rFinal === 6 || cFinal === 0 || cFinal === 6) return true;
      if (rFinal >= 2 && rFinal <= 4 && cFinal >= 2 && cFinal <= 4) return true;
      return false;
    }
    // Data cells: pseudo-random from hash
    const seed = (hash ^ (row * 73 + col * 37)) >>> 0;
    return (seed % 3) < 2;
  }

  const cells: { x: number; y: number }[] = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (cell(r, c)) cells.push({ x: c * CELL, y: r * CELL });
    }
  }

  return (
    <div className="p-3 bg-white border border-gray-200 rounded-xl inline-block shadow-sm">
      <svg width={SIZE * CELL} height={SIZE * CELL} xmlns="http://www.w3.org/2000/svg">
        <rect width={SIZE * CELL} height={SIZE * CELL} fill="white" />
        {cells.map(({ x, y }, i) => (
          <rect key={i} x={x} y={y} width={CELL} height={CELL} fill="#111827" />
        ))}
      </svg>
      <p className="text-[10px] text-gray-400 text-center mt-1.5">Scan to view</p>
    </div>
  );
}
