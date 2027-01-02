import React, { useState } from 'react';
import {
  Activity,
  Bell,
  Calendar,
  ExternalLink,
  Newspaper,
  Terminal,
  Wallet,
} from 'lucide-react';
import MyPortfolio from './MyPortfolio';

const INITIAL_WATCHLIST = ['WISYNCO', 'SVL', 'SEP', 'JBG', 'HONBUN', 'DOLLA', 'KW'];

const INITIAL_SIGNALS = [
  {
    id: 'sig-1',
    ticker: 'TJH',
    signal: 'ACCUMULATE WATCH',
    confidence: 86,
    updatedAt: '2026-12-20 11:45 EST',
    why: 'Toll revenue growth remains resilient with steady traffic volume across East-West corridors; dividend yield supports downside floor.',
    risk: 'FX translation sensitivity on USD-denominated debt obligations.',
    history: ['HOLD (Nov 28)', 'ACCUMULATE WATCH (Dec 12)', 'ACCUMULATE WATCH (Dec 20)'],
  },
  {
    id: 'sig-2',
    ticker: 'SVL',
    signal: 'HOLD',
    confidence: 74,
    updatedAt: '2026-12-20 10:30 EST',
    why: 'Strong cash generation and market dominance offset slight margin compression from promotional payouts.',
    risk: 'Regulatory fee adjustments or slower discretionary gaming spend.',
    history: ['ACCUMULATE WATCH (Nov 15)', 'HOLD (Dec 08)', 'HOLD (Dec 20)'],
  },
  {
    id: 'sig-3',
    ticker: 'WOODCATS',
    signal: 'TRIM',
    confidence: 68,
    updatedAt: '2026-12-19 16:00 EST',
    why: 'Short-term rally pushed price above near-term moving average on lower-than-average volume.',
    risk: 'Thin order book liquidity may widen bid-ask spreads.',
    history: ['HOLD (Dec 01)', 'TRIM (Dec 19)'],
  },
  {
    id: 'sig-4',
    ticker: 'DOLLA',
    signal: 'STAY ASIDE',
    confidence: 61,
    updatedAt: '2026-12-19 14:15 EST',
    why: 'Awaiting clearer quarterly credit-loss provisions before taking a fresh entry.',
    risk: 'Elevated funding costs compressing net interest margin.',
    history: ['HOLD (Nov 22)', 'STAY ASIDE (Dec 19)'],
  },
];

const INITIAL_NEWS = [
  {
    id: 'n1',
    ticker: 'TJH',
    source: 'JSE',
    title: 'TransJamaican Highway reports Q4 traffic volume uptick ahead of holiday travel peak',
    time: '1h ago',
    url: 'https://www.jamstockex.com',
  },
  {
    id: 'n2',
    ticker: 'SVL',
    source: 'Gleaner',
    title: 'Supreme Ventures expands mobile gaming terminal footprint across St. Catherine',
    time: '3h ago',
    url: 'https://jamaica-gleaner.com',
  },
  {
    id: 'n3',
    ticker: 'SEP',
    source: 'Observer',
    title: 'Seprod Group outlines distribution efficiency targets for 2027 regional exports',
    time: '5h ago',
    url: 'https://www.jamaicaobserver.com',
  },
  {
    id: 'n4',
    ticker: 'ENERGY',
    source: 'JIS',
    title: 'Local renewable energy grid initiatives continue to attract institutional capital',
    time: 'Yesterday',
    url: 'https://jis.gov.jm',
  },
];

const INITIAL_ALERTS = [
  { id: 'a1', ticker: 'TJH', condition: 'BELOW', target: 3.55, active: true },
  { id: 'a2', ticker: 'SVL', condition: 'ABOVE', target: 25.0, active: true },
  { id: 'a3', ticker: 'WOODCATS', condition: 'ABOVE', target: 2.6, active: false },
];

const INITIAL_CALENDAR = [
  { id: 'c1', date: '2026-12-28', ticker: 'TJH', type: 'DIVIDEND', title: 'Ex-Dividend Date — Ordinary Shares' },
  { id: 'c2', date: '2027-01-14', ticker: 'JSE', type: 'IPO', title: 'Main Market Listing Window Opens' },
  { id: 'c3', date: '2027-01-22', ticker: 'SVL', type: 'RIGHTS', title: 'Shareholder Distribution Record Date' },
];

const SIGNAL_STYLES = {
  'ACCUMULATE WATCH': { border: 'border-[#B8FF00]', text: 'text-[#B8FF00]', bg: 'bg-[#B8FF00]/10' },
  HOLD: { border: 'border-[#00F0FF]', text: 'text-[#00F0FF]', bg: 'bg-[#00F0FF]/10' },
  TRIM: { border: 'border-[#FFB000]', text: 'text-[#FFB000]', bg: 'bg-[#FFB000]/10' },
  'STAY ASIDE': { border: 'border-[#FF2A54]', text: 'text-[#FF2A54]', bg: 'bg-[#FF2A54]/10' },
};

const TABS = [
  { id: 'portfolio', label: 'My Portfolio', icon: Wallet },
  { id: 'signals', label: 'Signals', icon: Activity },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('portfolio');
  const [selectedSignal, setSelectedSignal] = useState(null);

  return (
    <div className="min-h-screen bg-[#050806] text-emerald-50 font-mono">
      {/* Header */}
      <header className="border-b border-emerald-500/30 bg-black/80 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-[#B8FF00]" />
            <span className="font-bold tracking-wider text-sm sm:text-base text-[#B8FF00]">
              JSE SCOUT
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded border border-emerald-500/40 text-emerald-400">
              LIVE
            </span>
            <a
              href="/jse-scout-focus.html"
              className="ml-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#B8FF00]/60 bg-[#B8FF00]/10 text-[11px] font-bold text-[#B8FF00] hover:bg-[#B8FF00]/20 transition"
              title="Open JSE SCOUT Focus Studio"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Focus Studio
            </a>
          </div>
          <span className="text-[11px] text-emerald-500/70 hidden sm:block">
            topwhomatter/jse-tracker
          </span>
        </div>

        {/* Navigation Tabs */}
        <nav className="max-w-6xl mx-auto px-4 flex gap-1 overflow-x-auto pb-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs whitespace-nowrap transition border ${
                  active
                    ? 'bg-[#B8FF00]/15 border-[#B8FF00] text-[#B8FF00]'
                    : 'border-transparent text-zinc-400 hover:text-emerald-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* MY PORTFOLIO (Multi-User Login + Add/Edit/Remove + Clean Portfolio) */}
        {activeTab === 'portfolio' && (
          <div className="space-y-6">
            <MyPortfolio />

            <div className="bg-black/70 border border-emerald-500/25 rounded-lg p-4">
              <h3 className="text-xs text-emerald-400 mb-3 tracking-wider">
                // GLOBAL WATCHLIST
              </h3>
              <div className="flex flex-wrap gap-2">
                {INITIAL_WATCHLIST.map((ticker) => (
                  <span
                    key={ticker}
                    className="px-3 py-1 text-xs rounded bg-zinc-950 border border-emerald-500/30 text-emerald-200"
                  >
                    {ticker}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SIGNALS */}
        {activeTab === 'signals' && (
          <div className="grid gap-3">
            {INITIAL_SIGNALS.map((s) => {
              const st = SIGNAL_STYLES[s.signal] || SIGNAL_STYLES.HOLD;
              return (
                <div
                  key={s.id}
                  onClick={() => setSelectedSignal(s)}
                  className="bg-black/80 border border-emerald-500/25 hover:border-emerald-400/60 rounded-lg p-4 cursor-pointer transition"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-3">
                      <span className="text-base font-bold text-white">{s.ticker}</span>
                      <span className={`text-[11px] px-2 py-0.5 rounded border ${st.border} ${st.text} ${st.bg}`}>
                        {s.signal}
                      </span>
                    </div>
                    <span className="text-xs text-zinc-400">{s.confidence}% conf.</span>
                  </div>
                  <p className="text-xs text-zinc-300">{s.why}</p>
                  <p className="text-[11px] text-zinc-500 mt-2">Updated: {s.updatedAt}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* NEWS */}
        {activeTab === 'news' && (
          <div className="grid gap-3">
            {INITIAL_NEWS.map((n) => (
              <a
                key={n.id}
                href={n.url}
                target="_blank"
                rel="noreferrer"
                className="bg-black/80 border border-emerald-500/25 hover:border-[#B8FF00]/60 rounded-lg p-4 flex items-start justify-between gap-3 transition"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-[#B8FF00]">{n.ticker}</span>
                    <span className="text-[11px] text-zinc-500">{n.source} · {n.time}</span>
                  </div>
                  <p className="text-sm text-zinc-200">{n.title}</p>
                </div>
                <ExternalLink className="w-4 h-4 text-zinc-500 shrink-0 mt-1" />
              </a>
            ))}
          </div>
        )}

        {/* ALERTS */}
        {activeTab === 'alerts' && (
          <div className="grid gap-2">
            {INITIAL_ALERTS.map((a) => (
              <div
                key={a.id}
                className="bg-black/80 border border-emerald-500/25 rounded-lg px-4 py-3 flex items-center justify-between"
              >
                <div className="text-sm">
                  <span className="font-bold text-white">{a.ticker}</span>
                  <span className="mx-2 text-zinc-500">{a.condition}</span>
                  <span className="text-[#B8FF00]">J${a.target.toFixed(2)}</span>
                </div>
                <span className={`text-[11px] px-2 py-0.5 rounded border ${
                  a.active
                    ? 'border-[#B8FF00]/60 text-[#B8FF00]'
                    : 'border-zinc-700 text-zinc-500'
                }`}>
                  {a.active ? 'ACTIVE' : 'PAUSED'}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* CALENDAR */}
        {activeTab === 'calendar' && (
          <div className="grid gap-2">
            {INITIAL_CALENDAR.map((c) => (
              <div
                key={c.id}
                className="bg-black/80 border border-emerald-500/25 rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
              >
                <div>
                  <span className="text-xs text-[#00F0FF] mr-2">{c.date}</span>
                  <span className="text-xs font-bold text-white mr-2">{c.ticker}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    {c.type}
                  </span>
                </div>
                <span className="text-xs text-zinc-300">{c.title}</span>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Signal Detail Modal */}
      {selectedSignal && (
        <div
          className="fixed inset-0 bg-black/80 z-30 flex items-center justify-center p-4"
          onClick={() => setSelectedSignal(null)}
        >
          <div
            className="bg-zinc-950 border border-emerald-500/40 rounded-lg max-w-md w-full p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#B8FF00]">{selectedSignal.ticker}</h3>
              <button
                onClick={() => setSelectedSignal(null)}
                className="text-xs text-zinc-400 hover:text-white"
              >
                CLOSE
              </button>
            </div>
            <p className="text-xs text-zinc-300"><strong className="text-emerald-400">Thesis:</strong> {selectedSignal.why}</p>
            <p className="text-xs text-zinc-300"><strong className="text-[#FF2A54]">Risk:</strong> {selectedSignal.risk}</p>
            <div className="pt-2 border-t border-emerald-500/20">
              <p className="text-[11px] text-zinc-500 mb-1">History</p>
              <ul className="text-[11px] text-zinc-400 space-y-1">
                {selectedSignal.history.map((h, i) => <li key={i}>• {h}</li>)}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
