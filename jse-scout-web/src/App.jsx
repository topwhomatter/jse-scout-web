import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  GitBranch,
  KeyRound,
  Layers,
  LayoutDashboard,
  Newspaper,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Settings,
  ShieldAlert,
  Terminal,
  Trash2,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';

// --- Motion & Design System Keyframes ---
const APP_STYLES = `
  @keyframes fadeUp {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  @keyframes slideInRight {
    from {
      transform: translateX(100%);
    }
    to {
      transform: translateX(0);
    }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes toastIn {
    from {
      opacity: 0;
      transform: translateY(16px) scale(0.96);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
  @keyframes sweepBar {
    0% { transform: translateX(-100%); }
    50% { transform: translateX(40%); }
    100% { transform: translateX(260%); }
  }
  @keyframes pulseSoft {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.45; }
  }
  @keyframes fadeOutShrink {
    from {
      opacity: 1;
      transform: scale(1);
    }
    to {
      opacity: 0;
      transform: scale(0.94);
    }
  }

  .anim-fade-up {
    animation: fadeUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  .anim-drawer {
    animation: slideInRight 0.32s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  .anim-backdrop {
    animation: fadeIn 0.22s ease-out both;
  }
  .anim-toast {
    animation: toastIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  .anim-sweep {
    animation: sweepBar 1.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  }
  .anim-pulse-soft {
    animation: pulseSoft 2.4s ease-in-out infinite;
  }
  .anim-removing {
    animation: fadeOutShrink 0.22s ease-in forwards;
  }
  .accordion-grid {
    display: grid;
    grid-template-rows: 0fr;
    opacity: 0;
    transition: grid-template-rows 0.28s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.22s ease;
  }
  .accordion-grid[data-open="true"] {
    grid-template-rows: 1fr;
    opacity: 1;
  }
  .accordion-inner {
    overflow: hidden;
  }
  .tabular {
    font-variant-numeric: tabular-nums;
  }
  .bg-radial-glow {
    background-image: radial-gradient(ellipse 65% 40% at 50% -10%, rgba(59, 130, 246, 0.14), rgba(16, 185, 129, 0.04) 50%, transparent 80%);
  }
  .hairline {
    border-color: rgba(255, 255, 255, 0.08);
  }
`;

// --- Default Config & Realistic JSE Seed Data ---
const DEFAULT_SETTINGS = {
  repo: 'topwhomatter/jse-tracker',
  branch: 'main',
  workflowFile: 'scout.yml',
  token: '',
};

const DEFAULT_HOLDINGS = ['TJH', 'WOODCATS', 'ENERGY'];
const DEFAULT_WATCHLIST = ['WISYNCO', 'SVL', 'SEP', 'JBG', 'HONBUN', 'DOLLA', 'KW'];

const DEFAULT_SIGNALS = [
  {
    ticker: 'TJH',
    name: 'TransJamaican Highway',
    sector: 'Infrastructure',
    category: 'HOLDING',
    signal: 'HOLD',
    confidence: 'High',
    why: 'Toll revenue rose 25% in the first full quarter of the new corridor, strengthening cash flow coverage and dividend visibility.',
    risk: 'Delays in toll regulator compensation or softer commuter traffic volumes would weigh on near-term upside.',
    updatedAt: '09:40 EST',
    dateLabel: 'Today',
    read: false,
    headlines: [
      'TransJamaican Highway revenue jumps by one-quarter as new toll corridor delivers first full quarter — Jamaica Gleaner',
      'TransJamaican Highway wants compensation from toll regulator — Jamaica Gleaner',
      'Jamaicans will soon be able to own shares in Trans-Jamaica Highway — Jamaica Information Service',
    ],
  },
  {
    ticker: 'WOODCATS',
    name: 'Woodcats International',
    sector: 'Manufacturing',
    category: 'HOLDING',
    signal: 'ACCUMULATE WATCH',
    confidence: 'Medium',
    why: 'Post-listing $30M efficiency capex and a strong Junior Market debut point to margin expansion as pallet capacity scales.',
    risk: 'Execution slippage on the $750M expansion or raw timber price increases could compress near-term margins.',
    updatedAt: '09:40 EST',
    dateLabel: 'Today',
    read: false,
    headlines: [
      'Woodcats International makes strong debut on Junior Market — Radio Jamaica News Online',
      'Woodcats invests $30m to boost efficiency — Jamaica Observer',
      'Pallet maker Woodcats seeks $750 million — Jamaica Gleaner',
    ],
  },
  {
    ticker: 'ENERGY',
    name: 'Innovative Energy Group',
    sector: 'Energy',
    category: 'HOLDING',
    signal: 'TRIM',
    confidence: 'Medium',
    why: 'Fuel-sector momentum and a cited $900M pipeline have lifted valuations rapidly; trimming reduces concentration risk after the run.',
    risk: 'Further oil-driven repricing or signed pipeline contracts could extend upside beyond current levels.',
    updatedAt: '09:40 EST',
    dateLabel: 'Today',
    read: false,
    headlines: [
      'Innovative Energy Group cites $900m pipeline — PressReader',
      "Jamaica's fuel stocks surge amid oil war — Jamaica Gleaner",
      'Trading activity on the Jamaica Stock Exchange up sharply — Radio Jamaica News Online',
    ],
  },
  {
    ticker: 'DOLLA',
    name: 'Dolla Financial Services',
    sector: 'Microfinance',
    category: 'WATCHLIST',
    signal: 'STAY ASIDE',
    confidence: 'Medium',
    why: 'Board departure and a $1B equity stake sale create short-term supply overhang alongside the new $1.5B JSE bond listing.',
    risk: 'Faster-than-expected loan book expansion or improving credit quality could reverse sentiment quickly.',
    updatedAt: '09:39 EST',
    dateLabel: 'Today',
    read: false,
    headlines: [
      'Mairs exits Dolla board, from teller to nine figures — Jamaica Gleaner',
      'Dolla Financial lists $1.5 billion bond on JSE — Radio Jamaica News Online',
      'Dequity sells Dolla stake for $1 billion — Jamaica Observer',
    ],
  },
  {
    ticker: 'KW',
    name: 'Kingston Wharves',
    sector: 'Logistics',
    category: 'WATCHLIST',
    signal: 'ACCUMULATE WATCH',
    confidence: 'High',
    why: 'Acquiring a stake in Cargo Handlers deepens Kingston Wharves’ logistics moat and adds recurring port throughput synergies.',
    risk: 'Regional shipping softness or slower integration could defer expected earnings accretion.',
    updatedAt: '09:40 EST',
    dateLabel: 'Today',
    read: true,
    headlines: [
      'Kingston Wharves acquires stake in Cargo Handlers — PressReader',
      'Kingston Wharves (JMSE:KW) stock analysis — Simply Wall St',
    ],
  },
  {
    ticker: 'WISYNCO',
    name: 'Wisynco Group',
    sector: 'Consumer Staples',
    category: 'WATCHLIST',
    signal: 'HOLD',
    confidence: 'High',
    why: 'Defensive FMCG distribution and steady beverage volumes continue to anchor earnings resilience on the Main Market.',
    risk: 'Packaging input inflation or FX depreciation on imported materials could narrow gross margins.',
    updatedAt: '16:00 EST',
    dateLabel: 'Yesterday',
    read: true,
    headlines: [
      'Wisynco expands distribution footprint across central parishes — Jamaica Observer',
      'Consumer staples lead steady JSE Main Market turnover — Jamaica Gleaner',
    ],
  },
  {
    ticker: 'SVL',
    name: 'Supreme Ventures',
    sector: 'Gaming & Retail',
    category: 'WATCHLIST',
    signal: 'ACCUMULATE WATCH',
    confidence: 'Medium',
    why: 'Mobile gaming adoption and resilient retail demand support steady free cash flow and an attractive dividend profile.',
    risk: 'Higher gaming taxes or elevated prize payout ratios would compress net profitability.',
    updatedAt: '16:00 EST',
    dateLabel: 'Yesterday',
    read: true,
    headlines: [
      'Supreme Ventures reports continued growth in mobile gaming segment — Jamaica Gleaner',
      'JSE blue chips see renewed institutional interest ahead of quarter-end — Radio Jamaica News Online',
    ],
  },
  {
    ticker: 'SEP',
    name: 'Seprod Limited',
    sector: 'Consumer Goods',
    category: 'WATCHLIST',
    signal: 'HOLD',
    confidence: 'Medium',
    why: 'Regional distribution scale across the Caribbean supports top-line stability despite softer export margins.',
    risk: 'Higher logistics costs or commodity swings in dairy and grain inputs could pressure quarterly earnings.',
    updatedAt: 'Yesterday',
    dateLabel: 'Yesterday',
    read: true,
    headlines: [
      'Seprod broadens regional supply chain capacity across CARICOM — Jamaica Gleaner',
    ],
  },
  {
    ticker: 'JBG',
    name: 'Jamaica Broilers Group',
    sector: 'Agribusiness',
    category: 'WATCHLIST',
    signal: 'ACCUMULATE WATCH',
    confidence: 'High',
    why: 'Strong domestic poultry demand paired with US operations diversification provides durable cash generation.',
    risk: 'Feed grain price spikes or avian health disruptions remain the primary downside catalysts.',
    updatedAt: 'Yesterday',
    dateLabel: 'Yesterday',
    read: true,
    headlines: [
      'Jamaica Broilers reports steady volume growth in core poultry operations — Jamaica Observer',
    ],
  },
  {
    ticker: 'HONBUN',
    name: 'Honey Bun (1982)',
    sector: 'Manufacturing',
    category: 'WATCHLIST',
    signal: 'HOLD',
    confidence: 'Low',
    why: 'New factory capacity is ramping steadily, positioning the baker for improved operating leverage over coming quarters.',
    risk: 'Delayed equipment commissioning or rising flour and sugar costs could weigh on near-term margins.',
    updatedAt: 'Yesterday',
    dateLabel: 'Yesterday',
    read: true,
    headlines: [
      'Honey Bun advances expansion facility to boost regional export output — Radio Jamaica News Online',
    ],
  },
];

const TELEGRAM_COMMANDS = [
  { cmd: '/scan', desc: 'Dispatch an immediate JSE market scan via GitHub Actions' },
  { cmd: '/news', desc: 'Fetch latest cached headlines across all tracked symbols' },
  { cmd: '/news TJH', desc: 'Display cached news headlines for a single ticker' },
  { cmd: '/start', desc: 'Check bot connectivity and print available commands' },
];

const FILTER_PILLS = [
  { id: 'ALL', label: 'All Signals' },
  { id: 'ACCUMULATE WATCH', label: 'Accumulate Watch' },
  { id: 'HOLD', label: 'Hold' },
  { id: 'TRIM', label: 'Trim' },
  { id: 'STAY ASIDE', label: 'Stay Aside' },
];

// --- Storage & Base64 Helpers ---
const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota issues
  }
};

const decodeBase64 = (str) => {
  try {
    return decodeURIComponent(escape(atob(str.replace(/\n/g, ''))));
  } catch {
    return atob(str.replace(/\n/g, ''));
  }
};

const encodeBase64 = (str) => btoa(unescape(encodeURIComponent(str)));

// --- Signal Styling Helper ---
const getSignalStyle = (signal) => {
  switch (signal) {
    case 'ACCUMULATE WATCH':
      return {
        label: 'Accumulate Watch',
        text: 'text-[#10B981]',
        bg: 'bg-[#10B981]/[0.12]',
        border: 'border-[#10B981]/30',
        dot: 'bg-[#10B981]',
        bar: 'bg-[#10B981]',
      };
    case 'HOLD':
      return {
        label: 'Hold',
        text: 'text-[#3B82F6]',
        bg: 'bg-[#3B82F6]/[0.12]',
        border: 'border-[#3B82F6]/30',
        dot: 'bg-[#3B82F6]',
        bar: 'bg-[#3B82F6]',
      };
    case 'TRIM':
      return {
        label: 'Trim',
        text: 'text-[#F59E0B]',
        bg: 'bg-[#F59E0B]/[0.12]',
        border: 'border-[#F59E0B]/30',
        dot: 'bg-[#F59E0B]',
        bar: 'bg-[#F59E0B]',
      };
    case 'STAY ASIDE':
    default:
      return {
        label: 'Stay Aside',
        text: 'text-[#F43F5E]',
        bg: 'bg-[#F43F5E]/[0.12]',
        border: 'border-[#F43F5E]/30',
        dot: 'bg-[#F43F5E]',
        bar: 'bg-[#F43F5E]',
      };
  }
};

const getConfidencePct = (level) => {
  if (level === 'High') return 90;
  if (level === 'Medium') return 62;
  return 34;
};

// --- Geometric SVG Brand Logo ---
const ScoutLogo = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
    <rect x="0.75" y="0.75" width="26.5" height="26.5" rx="7" fill="#161D28" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
    <path
      d="M6.5 19L11.2 14L14.8 16.5L21.5 9.5"
      stroke="#10B981"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="21.5" cy="9.5" r="2.2" fill="#10B981" />
  </svg>
);

// --- Mini Sparkline SVG for KPI Cards ---
const Sparkline = ({ points, color = '#3B82F6', id }) => {
  const width = 92;
  const height = 28;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const coords = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * width;
      const y = height - 4 - ((p - min) / range) * (height - 8);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const area = `0,${height} ${coords} ${width},${height}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#spark-${id})`} />
      <polyline
        points={coords}
        fill="none"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

// --- Signal Pill Component ---
const SignalPill = ({ signal }) => {
  const s = getSignalStyle(signal);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${s.bg} ${s.text} ${s.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
};

// --- Confidence Bar Component ---
const ConfidenceBar = ({ level, signal }) => {
  const pct = getConfidencePct(level);
  const s = getSignalStyle(signal);
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/[0.08]">
        <div
          className={`h-full rounded-full transition-all duration-500 ${s.bar}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="tabular text-[11px] font-medium text-[#94A3B8] w-12">{level}</span>
    </div>
  );
};

// --- Main Application ---
export default function App() {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'signals' | 'watchlist' | 'settings'

  // Persisted State
  const [settings, setSettings] = useState(() => readStorage('jse_v3_settings', DEFAULT_SETTINGS));
  const [draftSettings, setDraftSettings] = useState(settings);
  const [holdings, setHoldings] = useState(() => readStorage('jse_v3_holdings', DEFAULT_HOLDINGS));
  const [watchlist, setWatchlist] = useState(() => readStorage('jse_v3_watchlist', DEFAULT_WATCHLIST));
  const [signals, setSignals] = useState(() => readStorage('jse_v3_signals', DEFAULT_SIGNALS));
  const [lastSynced, setLastSynced] = useState(() => readStorage('jse_v3_last_synced', 'Today · 09:40 EST'));

  // GitHub Sync Tracking
  const [watchlistSha, setWatchlistSha] = useState(null);
  const [unsavedChanges, setUnsavedChanges] = useState(false);

  // UI State
  const [searchQuery, setSearchQuery] = useState('');
  const [signalFilter, setSignalFilter] = useState('ALL');
  const [expandedCards, setExpandedCards] = useState({ TJH: true, WOODCATS: true });
  const [selectedTicker, setSelectedTicker] = useState(null);
  const [removingTicker, setRemovingTicker] = useState(null);
  const [showToken, setShowToken] = useState(false);

  // Watchlist Input
  const [newTicker, setNewTicker] = useState('');
  const [newGroup, setNewGroup] = useState('WATCHLIST');

  // Async Status
  const [isScanning, setIsScanning] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSavingFile, setIsSavingFile] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState('');
  const [toast, setToast] = useState(null);

  const isLive = Boolean(settings.token && settings.token.trim().length > 10);

  // Persist changes
  useEffect(() => writeStorage('jse_v3_settings', settings), [settings]);
  useEffect(() => writeStorage('jse_v3_holdings', holdings), [holdings]);
  useEffect(() => writeStorage('jse_v3_watchlist', watchlist), [watchlist]);
  useEffect(() => writeStorage('jse_v3_signals', signals), [signals]);
  useEffect(() => writeStorage('jse_v3_last_synced', lastSynced), [lastSynced]);

  // Escape closes drawer
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedTicker(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Toast helper
  const notify = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  // GitHub API headers
  const ghHeaders = useMemo(
    () => ({
      Authorization: `Bearer ${settings.token.trim()}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    }),
    [settings.token]
  );

  // Unified dataset for all tracked equities
  const allEquities = useMemo(() => {
    const list = [
      ...holdings.map((t) => ({ ticker: t, category: 'HOLDING' })),
      ...watchlist.map((t) => ({ ticker: t, category: 'WATCHLIST' })),
    ];
    return list.map(({ ticker, category }) => {
      const sig = signals.find((s) => s.ticker === ticker);
      return {
        ticker,
        category,
        name: sig?.name || `${ticker} Equity`,
        sector: sig?.sector || 'JSE Listed',
        signal: sig?.signal || 'HOLD',
        confidence: sig?.confidence || 'Low',
        why: sig?.why || 'Tracking headlines and disclosures. Run a scan to synthesize a fresh thesis.',
        risk: sig?.risk || 'Awaiting updated catalyst data from scout.py.',
        updatedAt: sig?.updatedAt || '—',
        dateLabel: sig?.dateLabel || 'Pending',
        read: sig?.read ?? true,
        headlines: sig?.headlines || [],
      };
    });
  }, [holdings, watchlist, signals]);

  // Global search filter
  const matchesSearch = useCallback(
    (item) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        item.ticker.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.sector.toLowerCase().includes(q) ||
        item.why.toLowerCase().includes(q) ||
        item.headlines.some((h) => h.toLowerCase().includes(q))
      );
    },
    [searchQuery]
  );

  const coreEquities = useMemo(
    () => allEquities.filter((e) => e.category === 'HOLDING' && matchesSearch(e)),
    [allEquities, matchesSearch]
  );

  const filteredSignals = useMemo(
    () =>
      allEquities.filter((e) => {
        const passPill = signalFilter === 'ALL' || e.signal === signalFilter;
        return passPill && matchesSearch(e);
      }),
    [allEquities, signalFilter, matchesSearch]
  );

  const activeSignalsCount = useMemo(
    () => allEquities.filter((e) => e.signal === 'ACCUMULATE WATCH' || e.signal === 'TRIM').length,
    [allEquities]
  );

  const drawerItem = useMemo(
    () => (selectedTicker ? allEquities.find((e) => e.ticker === selectedTicker) || null : null),
    [selectedTicker, allEquities]
  );

  const unreadCount = useMemo(() => signals.filter((s) => !s.read).length, [signals]);

  const navItems = useMemo(
    () => [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'signals', label: 'Signals', icon: Newspaper, badge: unreadCount || null },
      { id: 'watchlist', label: 'Watchlist', icon: Layers, dot: unsavedChanges },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
    [unreadCount, unsavedChanges]
  );

  const pageMeta = {
    overview: { title: 'Overview', subtitle: 'Jamaica Stock Exchange portfolio & active scout alerts' },
    signals: { title: 'Signals', subtitle: 'Actionable decision cards synthesized from JSE news' },
    watchlist: { title: 'Watchlist', subtitle: 'Manage core holdings and sync watchlist.json to GitHub' },
    settings: { title: 'Settings', subtitle: 'GitHub repository connection and Telegram backup commands' },
  };

  // --- Handlers: Run Scan ---
  const handleRunScan = async () => {
    if (isScanning) return;
    setIsScanning(true);

    if (!isLive) {
      setTimeout(() => {
        const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
        setLastSynced(`Today · ${t} EST`);
        setIsScanning(false);
        notify('Demo scan completed. Add a GitHub token in Settings for live dispatch.', 'info');
      }, 1600);
      return;
    }

    try {
      const url = `https://api.github.com/repos/${settings.repo}/actions/workflows/${settings.workflowFile}/dispatches`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { ...ghHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ref: settings.branch || 'main' }),
      });

      if (res.status === 204) {
        const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
        setLastSynced(`Today · ${t} EST`);
        notify(`Dispatched ${settings.workflowFile} on ${settings.repo}.`, 'success');
      } else {
        notify(`Scan dispatch failed (HTTP ${res.status}). Check token permissions.`, 'error');
      }
    } catch (err) {
      notify(`Network error: ${err.message}`, 'error');
    } finally {
      setIsScanning(false);
    }
  };

  // --- Handlers: Sync from GitHub ---
  const handleSync = async () => {
    if (!isLive) {
      notify('Add a fine-grained GitHub token in Settings to sync live files.', 'info');
      return;
    }
    setIsSyncing(true);
    try {
      const base = `https://api.github.com/repos/${settings.repo}/contents`;
      const refQ = `?ref=${encodeURIComponent(settings.branch || 'main')}`;

      const wlRes = await fetch(`${base}/watchlist.json${refQ}`, { headers: ghHeaders });
      if (wlRes.ok) {
        const wlData = await wlRes.json();
        setWatchlistSha(wlData.sha);
        const parsed = JSON.parse(decodeBase64(wlData.content));
        const list = Array.isArray(parsed)
          ? parsed.map((i) => (typeof i === 'string' ? i : i?.ticker)).filter(Boolean)
          : Array.isArray(parsed?.tickers)
            ? parsed.tickers.filter(Boolean)
            : [];
        const unique = [...new Set(list.map((s) => s.toUpperCase().trim()))];
        const nextWatch = unique.filter((s) => !holdings.includes(s));
        if (nextWatch.length > 0) {
          setWatchlist(nextWatch);
          setUnsavedChanges(false);
        }
      }

      const ncRes = await fetch(`${base}/news_cache.json${refQ}`, { headers: ghHeaders });
      if (ncRes.ok) {
        const ncData = await ncRes.json();
        const cache = JSON.parse(decodeBase64(ncData.content));
        if (cache && typeof cache === 'object') {
          setSignals((prev) => {
            const map = new Map(prev.map((s) => [s.ticker, { ...s }]));
            Object.entries(cache).forEach(([sym, items]) => {
              const ticker = sym.toUpperCase();
              const lines = Array.isArray(items)
                ? items.map((h) => (typeof h === 'string' ? h : h?.title || '')).filter(Boolean)
                : [];
              if (map.has(ticker) && lines.length) {
                map.get(ticker).headlines = lines;
              } else if (lines.length) {
                map.set(ticker, {
                  ticker,
                  name: `${ticker} Equity`,
                  sector: 'JSE Listed',
                  category: holdings.includes(ticker) ? 'HOLDING' : 'WATCHLIST',
                  signal: 'HOLD',
                  confidence: 'Low',
                  why: 'Headlines synced from news_cache.json. Run a scan for fresh synthesis.',
                  risk: 'Awaiting next scheduled scout.py analysis.',
                  updatedAt: 'Synced',
                  dateLabel: 'Today',
                  read: false,
                  headlines: lines,
                });
              }
            });
            return Array.from(map.values());
          });
        }
      }

      const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      setLastSynced(`Synced · ${t} EST`);
      notify('Synced watchlist.json and news_cache.json.', 'success');
    } catch (err) {
      notify(`Sync failed: ${err.message}`, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  // --- Handlers: Commit watchlist.json ---
  const handleSaveWatchlist = async () => {
    if (!isLive) {
      setUnsavedChanges(false);
      notify('Saved locally in Demo Mode. Connect a GitHub token to commit.', 'info');
      return;
    }

    setIsSavingFile(true);
    try {
      const url = `https://api.github.com/repos/${settings.repo}/contents/watchlist.json`;
      let sha = watchlistSha;
      if (!sha) {
        const meta = await fetch(`${url}?ref=${encodeURIComponent(settings.branch || 'main')}`, {
          headers: ghHeaders,
        });
        if (meta.ok) {
          const json = await meta.json();
          sha = json.sha;
        }
      }

      const payload = [...new Set([...watchlist, ...holdings])];
      const body = {
        message: 'chore: update watchlist.json via JSE Scout dashboard',
        content: encodeBase64(JSON.stringify(payload, null, 2) + '\n'),
        branch: settings.branch || 'main',
      };
      if (sha) body.sha = sha;

      const res = await fetch(url, {
        method: 'PUT',
        headers: { ...ghHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        const data = await res.json();
        setWatchlistSha(data?.content?.sha || null);
        setUnsavedChanges(false);
        notify('Committed watchlist.json to GitHub.', 'success');
      } else {
        notify(`Commit failed (HTTP ${res.status}). Check Contents: Read & write.`, 'error');
      }
    } catch (err) {
      notify(`Commit error: ${err.message}`, 'error');
    } finally {
      setIsSavingFile(false);
    }
  };

  // --- Handlers: Watchlist CRUD ---
  const handleAddTicker = (e) => {
    e.preventDefault();
    const sym = newTicker.toUpperCase().replace(/[^A-Z0-9.-]/g, '').trim();
    if (!sym) return;
    if (holdings.includes(sym) || watchlist.includes(sym)) {
      notify(`${sym} is already being tracked.`, 'info');
      return;
    }
    if (newGroup === 'HOLDING') {
      setHoldings((prev) => [...prev, sym]);
    } else {
      setWatchlist((prev) => [...prev, sym]);
    }
    setUnsavedChanges(true);
    setNewTicker('');
    notify(`Added ${sym} to ${newGroup === 'HOLDING' ? 'Core Holdings' : 'Watchlist'}.`, 'success');
  };

  const handleRemoveTicker = (sym, category) => {
    setRemovingTicker(sym);
    setTimeout(() => {
      if (category === 'HOLDING') {
        setHoldings((prev) => prev.filter((t) => t !== sym));
      } else {
        setWatchlist((prev) => prev.filter((t) => t !== sym));
      }
      setRemovingTicker(null);
      setUnsavedChanges(true);
      notify(`Removed ${sym}.`, 'info');
    }, 200);
  };

  const handleMoveTicker = (sym, fromCategory) => {
    if (fromCategory === 'HOLDING') {
      setHoldings((prev) => prev.filter((t) => t !== sym));
      setWatchlist((prev) => (prev.includes(sym) ? prev : [...prev, sym]));
      notify(`Moved ${sym} to Watchlist.`, 'info');
    } else {
      setWatchlist((prev) => prev.filter((t) => t !== sym));
      setHoldings((prev) => (prev.includes(sym) ? prev : [...prev, sym]));
      notify(`Promoted ${sym} to Core Holdings.`, 'info');
    }
    setUnsavedChanges(true);
  };

  // --- Handlers: Settings & Copy ---
  const handleSaveSettings = (e) => {
    e.preventDefault();
    const next = {
      repo: draftSettings.repo.trim() || DEFAULT_SETTINGS.repo,
      branch: draftSettings.branch.trim() || DEFAULT_SETTINGS.branch,
      workflowFile: draftSettings.workflowFile.trim() || DEFAULT_SETTINGS.workflowFile,
      token: draftSettings.token.trim(),
    };
    setSettings(next);
    notify(next.token ? 'Settings saved. Live GitHub mode active.' : 'Settings saved (Demo Mode).', 'success');
  };

  const handleClearToken = () => {
    const next = { ...draftSettings, token: '' };
    setDraftSettings(next);
    setSettings(next);
    setWatchlistSha(null);
    notify('Local GitHub token cleared.', 'info');
  };

  const handleCopy = (cmd) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(cmd).catch(() => {});
    }
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(''), 1800);
    notify(`Copied ${cmd}`, 'info');
  };

  const openTicker = (ticker) => {
    setSelectedTicker(ticker);
    setSignals((prev) => prev.map((s) => (s.ticker === ticker ? { ...s, read: true } : s)));
  };

  const toggleAccordion = (ticker) => {
    setExpandedCards((prev) => ({ ...prev, [ticker]: !prev[ticker] }));
  };

  return (
    <div className="min-h-screen bg-[#0A0D12] bg-radial-glow text-[#F8FAFC] antialiased selection:bg-[#3B82F6]/30 selection:text-white">
      <style>{APP_STYLES}</style>

      {/* --- Top-edge Scan Sweep Progress Bar --- */}
      {isScanning && (
        <div className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2px] overflow-hidden bg-white/[0.06]">
          <div className="anim-sweep h-full w-1/3 bg-gradient-to-r from-[#3B82F6] via-[#10B981] to-[#3B82F6]" />
        </div>
      )}

      <div className="flex min-h-screen">
        {/* --- Desktop Left Sidebar --- */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r hairline bg-[#0A0D12]/90 px-4 py-5 backdrop-blur-xl lg:flex">
          <div>
            {/* Brand */}
            <div className="flex items-center gap-3 px-2">
              <ScoutLogo />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[15px] font-semibold tracking-tight text-[#F8FAFC]">JSE Scout</span>
                  <span
                    className={`anim-pulse-soft h-2 w-2 rounded-full ${
                      isLive ? 'bg-[#10B981]' : 'bg-[#F59E0B]'
                    }`}
                    title={isLive ? 'Live GitHub Sync' : 'Demo Mode'}
                  />
                </div>
                <p className="text-[11px] font-medium text-[#64748B]">
                  {isLive ? 'Live GitHub Sync' : 'Demo Mode'}
                </p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="mt-8 space-y-1" aria-label="Sidebar Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all ${
                      active
                        ? 'bg-[#161D28] text-[#F8FAFC] shadow-sm ring-1 ring-white/[0.08]'
                        : 'text-[#94A3B8] hover:bg-white/[0.04] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`h-4 w-4 transition-colors ${
                          active ? 'text-[#3B82F6]' : 'text-[#64748B] group-hover:text-[#94A3B8]'
                        }`}
                      />
                      {item.label}
                    </span>
                    {item.badge ? (
                      <span className="tabular rounded-full bg-[#10B981]/[0.15] px-2 py-0.5 text-[10px] font-semibold text-[#10B981]">
                        {item.badge}
                      </span>
                    ) : item.dot ? (
                      <span className="h-2 w-2 rounded-full bg-[#F59E0B]" title="Unsaved changes" />
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Repo Status Card */}
          <div className="rounded-xl border hairline bg-[#11161F] p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-medium text-[#64748B]">
              <GitBranch className="h-3.5 w-3.5 text-[#3B82F6]" />
              <span className="truncate font-mono text-[#94A3B8]">{settings.repo}</span>
            </div>
            <button
              onClick={handleRunScan}
              disabled={isScanning}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2563EB] active:scale-[0.98] disabled:opacity-60"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  Running Scan...
                </>
              ) : (
                <>
                  <Zap className="h-3.5 w-3.5" />
                  Run Scan
                </>
              )}
            </button>
          </div>
        </aside>

        {/* --- Main Column --- */}
        <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
          {/* Top Header Bar */}
          <header className="sticky top-0 z-30 border-b hairline bg-[#0A0D12]/85 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <div className="lg:hidden">
                  <ScoutLogo />
                </div>
                <div className="min-w-0">
                  <h1 className="truncate text-[17px] font-semibold tracking-tight text-[#F8FAFC]">
                    {pageMeta[activeTab].title}
                  </h1>
                  <p className="hidden truncate text-[11px] text-[#64748B] sm:block">
                    {pageMeta[activeTab].subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {/* Global Search */}
                <div className="relative hidden w-48 sm:block md:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tickers or news..."
                    className="h-9 w-full rounded-lg border hairline bg-[#11161F] pl-9 pr-3 text-xs text-[#F8FAFC] placeholder-[#64748B] outline-none transition focus:border-[#3B82F6]/60 focus:bg-[#161D28]"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#F8FAFC]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {/* Synced Timestamp */}
                <span className="tabular hidden rounded-lg border hairline bg-[#11161F] px-2.5 py-1.5 text-[11px] font-medium text-[#94A3B8] xl:inline-flex">
                  {lastSynced}
                </span>

                {/* Run Scan Button */}
                <button
                  onClick={handleRunScan}
                  disabled={isScanning}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#F8FAFC] px-3.5 text-xs font-semibold text-[#0A0D12] transition hover:bg-white active:scale-[0.98] disabled:opacity-65"
                >
                  {isScanning ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      <span className="hidden sm:inline">Scanning</span>
                    </>
                  ) : (
                    <>
                      <Activity className="h-3.5 w-3.5" />
                      <span>Run Scan</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* --- Page Content --- */}
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
            {/* ==================== OVERVIEW VIEW ==================== */}
            {activeTab === 'overview' && (
              <div key="overview" className="space-y-8">
                {/* 4 KPI Cards with Mini Sparklines */}
                <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  {[
                    {
                      id: 'total',
                      label: 'Total Tracked',
                      value: allEquities.length,
                      sub: 'JSE Main & Junior',
                      color: '#3B82F6',
                      points: [7, 8, 8, 9, 9, 10, allEquities.length],
                    },
                    {
                      id: 'holdings',
                      label: 'Core Holdings',
                      value: holdings.length,
                      sub: 'Owned positions',
                      color: '#10B981',
                      points: [2, 2, 3, 3, 3, 3, holdings.length],
                    },
                    {
                      id: 'watch',
                      label: 'Watchlist',
                      value: watchlist.length,
                      sub: 'Under review',
                      color: '#8B5CF6',
                      points: [5, 6, 5, 6, 7, 7, watchlist.length],
                    },
                    {
                      id: 'signals',
                      label: 'Active Signals',
                      value: activeSignalsCount,
                      sub: 'Actionable calls',
                      color: '#F59E0B',
                      points: [2, 3, 2, 4, 3, 4, activeSignalsCount],
                    },
                  ].map((kpi, idx) => (
                    <div
                      key={kpi.id}
                      className="anim-fade-up group rounded-2xl border hairline bg-[#11161F] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.14] hover:bg-[#161D28]"
                      style={{ animationDelay: `${idx * 45}ms` }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                          {kpi.label}
                        </span>
                        <Sparkline id={kpi.id} points={kpi.points} color={kpi.color} />
                      </div>
                      <p className="tabular mt-3 text-3xl font-semibold tracking-tight text-[#F8FAFC]">
                        {kpi.value}
                      </p>
                      <p className="mt-1 text-xs text-[#94A3B8]">{kpi.sub}</p>
                    </div>
                  ))}
                </section>

                {/* Core Holdings Section */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-[15px] font-semibold tracking-tight text-[#F8FAFC]">
                        Core Holdings
                      </h2>
                      <p className="text-xs text-[#64748B]">
                        Primary owned positions with live AI signal coverage
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('watchlist')}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#3B82F6] transition hover:text-[#60A5FA]"
                    >
                      Manage
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    {coreEquities.map((item, idx) => (
                      <button
                        key={item.ticker}
                        onClick={() => openTicker(item.ticker)}
                        className="anim-fade-up group flex flex-col rounded-2xl border hairline bg-[#11161F] p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.16] hover:bg-[#161D28]"
                        style={{ animationDelay: `${140 + idx * 55}ms` }}
                      >
                        <div className="flex w-full items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="tabular text-base font-semibold text-[#F8FAFC]">
                                {item.ticker}
                              </span>
                              {!item.read && (
                                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-[#64748B]">{item.name}</p>
                          </div>
                          <SignalPill signal={item.signal} />
                        </div>

                        <p className="mt-4 line-clamp-2 text-[13px] leading-relaxed text-[#94A3B8]">
                          {item.why}
                        </p>

                        <div className="mt-5 flex w-full items-center justify-between border-t hairline pt-3.5">
                          <ConfidenceBar level={item.confidence} signal={item.signal} />
                          <ArrowUpRight className="h-4 w-4 text-[#64748B] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F8FAFC]" />
                        </div>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Recent Activity / Signals Preview Table */}
                <section
                  className="anim-fade-up overflow-hidden rounded-2xl border hairline bg-[#11161F]"
                  style={{ animationDelay: '260ms' }}
                >
                  <div className="flex items-center justify-between border-b hairline px-5 py-4">
                    <div>
                      <h2 className="text-[15px] font-semibold tracking-tight text-[#F8FAFC]">
                        Recent Activity &amp; Signals
                      </h2>
                      <p className="text-xs text-[#64748B]">
                        Click any row to open the full thesis and risk drawer
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('signals')}
                      className="inline-flex items-center gap-1 rounded-lg border hairline bg-[#161D28] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] transition hover:border-white/[0.16]"
                    >
                      All Signals
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] border-collapse text-left">
                      <thead>
                        <tr className="border-b hairline bg-white/[0.02] text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                          <th className="px-5 py-3">Ticker</th>
                          <th className="px-4 py-3">Group</th>
                          <th className="px-4 py-3">Signal</th>
                          <th className="px-4 py-3">Confidence</th>
                          <th className="px-4 py-3 text-right">Headlines</th>
                          <th className="px-5 py-3 text-right">Updated</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {allEquities.filter(matchesSearch).map((row) => (
                          <tr
                            key={row.ticker}
                            onClick={() => openTicker(row.ticker)}
                            className="group cursor-pointer transition-colors hover:bg-[#161D28]"
                          >
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-2.5">
                                <span className="tabular text-[13px] font-semibold text-[#F8FAFC]">
                                  {row.ticker}
                                </span>
                                <span className="hidden text-xs text-[#64748B] sm:inline">
                                  {row.name}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="text-[11px] font-medium text-[#94A3B8]">
                                {row.category === 'HOLDING' ? 'Holding' : 'Watchlist'}
                              </span>
                            </td>
                            <td className="px-4 py-3.5">
                              <SignalPill signal={row.signal} />
                            </td>
                            <td className="px-4 py-3.5">
                              <ConfidenceBar level={row.confidence} signal={row.signal} />
                            </td>
                            <td className="tabular px-4 py-3.5 text-right text-xs font-medium text-[#94A3B8]">
                              {row.headlines.length}
                            </td>
                            <td className="tabular px-5 py-3.5 text-right text-xs text-[#64748B]">
                              {row.dateLabel}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            )}

            {/* ==================== SIGNALS VIEW ==================== */}
            {activeTab === 'signals' && (
              <div key="signals" className="space-y-6">
                {/* Filter Pill Bar */}
                <div className="anim-fade-up flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {FILTER_PILLS.map((pill) => {
                      const active = signalFilter === pill.id;
                      return (
                        <button
                          key={pill.id}
                          onClick={() => setSignalFilter(pill.id)}
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                            active
                              ? 'border-[#3B82F6] bg-[#3B82F6]/[0.15] text-[#F8FAFC] shadow-sm'
                              : 'hairline bg-[#11161F] text-[#94A3B8] hover:border-white/[0.15] hover:bg-[#161D28] hover:text-[#F8FAFC]'
                          }`}
                        >
                          {pill.label}
                        </button>
                      );
                    })}
                  </div>
                  <span className="tabular text-xs text-[#64748B]">
                    {filteredSignals.length} result{filteredSignals.length === 1 ? '' : 's'}
                  </span>
                </div>

                {/* 2-Column Decision Card Grid */}
                <div className="grid gap-5 md:grid-cols-2">
                  {filteredSignals.map((item, idx) => {
                    const isOpen = Boolean(expandedCards[item.ticker]);
                    return (
                      <article
                        key={item.ticker}
                        className="anim-fade-up flex flex-col rounded-2xl border hairline bg-[#11161F] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.14] hover:bg-[#161D28]"
                        style={{ animationDelay: `${idx * 45}ms` }}
                      >
                        {/* Header */}
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openTicker(item.ticker)}
                                className="tabular text-base font-semibold text-[#F8FAFC] transition hover:text-[#3B82F6]"
                              >
                                {item.ticker}
                              </button>
                              <span className="rounded-md border hairline bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#94A3B8]">
                                {item.category}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-[#64748B]">
                              {item.name} · {item.updatedAt}
                            </p>
                          </div>
                          <SignalPill signal={item.signal} />
                        </div>

                        {/* Confidence */}
                        <div className="mt-4 flex items-center justify-between border-y hairline py-2.5">
                          <span className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                            Confidence
                          </span>
                          <ConfidenceBar level={item.confidence} signal={item.signal} />
                        </div>

                        {/* Why & Risk */}
                        <div className="mt-4 space-y-3 text-[13px] leading-relaxed">
                          <div>
                            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                              Why
                            </p>
                            <p className="text-[#F8FAFC]/90">{item.why}</p>
                          </div>
                          <div className="rounded-xl border border-[#F59E0B]/20 bg-[#F59E0B]/[0.06] p-3">
                            <p className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#F59E0B]">
                              <ShieldAlert className="h-3 w-3" />
                              Risk
                            </p>
                            <p className="text-xs leading-relaxed text-[#94A3B8]">{item.risk}</p>
                          </div>
                        </div>

                        {/* Expandable Headlines Accordion */}
                        <div className="mt-4 border-t hairline pt-3">
                          <div className="flex items-center justify-between">
                            <button
                              onClick={() => toggleAccordion(item.ticker)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3B82F6] transition hover:text-[#60A5FA]"
                            >
                              <ChevronDown
                                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                                  isOpen ? 'rotate-180' : ''
                                }`}
                              />
                              Latest Headlines ({item.headlines.length})
                            </button>
                            <button
                              onClick={() => openTicker(item.ticker)}
                              className="text-xs font-medium text-[#64748B] transition hover:text-[#F8FAFC]"
                            >
                              Details
                            </button>
                          </div>

                          <div className="accordion-grid" data-open={isOpen ? 'true' : 'false'}>
                            <div className="accordion-inner">
                              <ul className="mt-3 space-y-2 rounded-xl border hairline bg-[#0A0D12]/80 p-3.5 text-xs leading-relaxed text-[#94A3B8]">
                                {item.headlines.length > 0 ? (
                                  item.headlines.map((h, i) => (
                                    <li key={i} className="flex items-start gap-2.5">
                                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]/60" />
                                      <span>{h}</span>
                                    </li>
                                  ))
                                ) : (
                                  <li className="text-[#64748B]">No cached headlines yet.</li>
                                )}
                              </ul>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ==================== WATCHLIST VIEW ==================== */}
            {activeTab === 'watchlist' && (
              <div key="watchlist" className="space-y-6 pb-20">
                {/* Add Ticker Bar */}
                <form
                  onSubmit={handleAddTicker}
                  className="anim-fade-up flex flex-col gap-3 rounded-2xl border hairline bg-[#11161F] p-5 sm:flex-row sm:items-center"
                >
                  <input
                    type="text"
                    value={newTicker}
                    onChange={(e) => setNewTicker(e.target.value.toUpperCase())}
                    placeholder="Add JSE ticker (e.g. NCBFG, PJAM)"
                    className="tabular h-10 flex-1 rounded-xl border hairline bg-[#0A0D12] px-3.5 text-xs text-[#F8FAFC] placeholder-[#64748B] outline-none transition focus:border-[#3B82F6]/60"
                  />
                  <div className="inline-flex rounded-xl border hairline bg-[#0A0D12] p-1">
                    {['WATCHLIST', 'HOLDING'].map((grp) => (
                      <button
                        key={grp}
                        type="button"
                        onClick={() => setNewGroup(grp)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          newGroup === grp
                            ? 'bg-[#161D28] text-[#F8FAFC]'
                            : 'text-[#64748B] hover:text-[#94A3B8]'
                        }`}
                      >
                        {grp === 'HOLDING' ? 'Core Holding' : 'Watchlist'}
                      </button>
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#3B82F6] px-4 text-xs font-semibold text-white transition hover:bg-[#2563EB] active:scale-[0.98]"
                  >
                    <Plus className="h-4 w-4" />
                    Add Ticker
                  </button>
                </form>

                {/* Split Layout */}
                <div className="grid gap-6 lg:grid-cols-2">
                  {[
                    { key: 'HOLDING', title: 'Core Holdings', items: holdings, desc: 'Currently owned positions' },
                    { key: 'WATCHLIST', title: 'Watchlist', items: watchlist, desc: 'Monitored opportunities' },
                  ].map((section, sIdx) => (
                    <section
                      key={section.key}
                      className="anim-fade-up rounded-2xl border hairline bg-[#11161F] p-5"
                      style={{ animationDelay: `${80 + sIdx * 60}ms` }}
                    >
                      <div className="mb-4 flex items-center justify-between border-b hairline pb-3.5">
                        <div>
                          <h2 className="text-[15px] font-semibold text-[#F8FAFC]">{section.title}</h2>
                          <p className="text-xs text-[#64748B]">{section.desc}</p>
                        </div>
                        <span className="tabular rounded-full border hairline bg-[#0A0D12] px-2.5 py-0.5 text-xs font-medium text-[#94A3B8]">
                          {section.items.length}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {section.items.length === 0 ? (
                          <p className="py-8 text-center text-xs text-[#64748B]">
                            No symbols in {section.title.toLowerCase()}.
                          </p>
                        ) : (
                          section.items.map((sym) => {
                            const sig = signals.find((s) => s.ticker === sym);
                            const isRemoving = removingTicker === sym;
                            return (
                              <div
                                key={sym}
                                className={`flex items-center justify-between rounded-xl border hairline bg-[#0A0D12]/60 px-3.5 py-3 transition hover:border-white/[0.14] hover:bg-[#161D28] ${
                                  isRemoving ? 'anim-removing' : ''
                                }`}
                              >
                                <button
                                  onClick={() => openTicker(sym)}
                                  className="flex min-w-0 items-center gap-3 text-left"
                                >
                                  <span className="tabular text-[13px] font-semibold text-[#F8FAFC]">
                                    {sym}
                                  </span>
                                  {sig && <SignalPill signal={sig.signal} />}
                                </button>

                                <div className="flex items-center gap-1.5">
                                  <button
                                    onClick={() => handleMoveTicker(sym, section.key)}
                                    title={section.key === 'HOLDING' ? 'Move to Watchlist' : 'Promote to Holding'}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border hairline bg-[#11161F] text-[#94A3B8] transition hover:text-[#F8FAFC]"
                                  >
                                    <ArrowLeftRight className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleRemoveTicker(sym, section.key)}
                                    aria-label={`Remove ${sym}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border hairline bg-[#11161F] text-[#64748B] transition hover:border-[#F43F5E]/30 hover:bg-[#F43F5E]/[0.12] hover:text-[#F43F5E]"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </section>
                  ))}
                </div>

                {/* Sticky Save Bar when Unsaved */}
                {unsavedChanges && (
                  <div className="anim-toast fixed bottom-20 left-4 right-4 z-40 mx-auto flex max-w-2xl items-center justify-between gap-4 rounded-2xl border border-[#F59E0B]/30 bg-[#11161F]/95 px-5 py-3.5 shadow-2xl backdrop-blur-xl lg:bottom-6">
                    <div className="flex items-center gap-2.5 text-xs font-medium text-[#F8FAFC]">
                      <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
                      You have unsaved watchlist changes
                    </div>
                    <button
                      onClick={handleSaveWatchlist}
                      disabled={isSavingFile}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-semibold text-[#0A0D12] transition hover:bg-[#34D399] disabled:opacity-60"
                    >
                      <Save className={`h-3.5 w-3.5 ${isSavingFile ? 'animate-pulse' : ''}`} />
                      {isSavingFile ? 'Saving...' : 'Save watchlist.json to GitHub'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ==================== SETTINGS VIEW ==================== */}
            {activeTab === 'settings' && (
              <div key="settings" className="grid gap-6 lg:grid-cols-5">
                {/* GitHub Connection Card */}
                <section className="anim-fade-up rounded-2xl border hairline bg-[#11161F] p-6 lg:col-span-3">
                  <div className="mb-5 border-b hairline pb-4">
                    <h2 className="text-[15px] font-semibold text-[#F8FAFC]">GitHub Connection</h2>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Your fine-grained PAT is stored only in this browser&apos;s localStorage.
                    </p>
                  </div>

                  <form onSubmit={handleSaveSettings} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                          Repository
                        </label>
                        <input
                          type="text"
                          value={draftSettings.repo}
                          onChange={(e) => setDraftSettings((d) => ({ ...d, repo: e.target.value }))}
                          className="h-10 w-full rounded-xl border hairline bg-[#0A0D12] px-3.5 font-mono text-xs text-[#F8FAFC] outline-none transition focus:border-[#3B82F6]/60"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                          Branch
                        </label>
                        <input
                          type="text"
                          value={draftSettings.branch}
                          onChange={(e) => setDraftSettings((d) => ({ ...d, branch: e.target.value }))}
                          className="h-10 w-full rounded-xl border hairline bg-[#0A0D12] px-3.5 font-mono text-xs text-[#F8FAFC] outline-none transition focus:border-[#3B82F6]/60"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                        <KeyRound className="h-3.5 w-3.5" />
                        Fine-Grained Personal Access Token
                      </label>
                      <div className="relative">
                        <input
                          type={showToken ? 'text' : 'password'}
                          value={draftSettings.token}
                          onChange={(e) => setDraftSettings((d) => ({ ...d, token: e.target.value }))}
                          placeholder="github_pat_..."
                          className="h-10 w-full rounded-xl border hairline bg-[#0A0D12] pl-3.5 pr-10 font-mono text-xs text-[#F8FAFC] placeholder-[#64748B] outline-none transition focus:border-[#3B82F6]/60"
                        />
                        <button
                          type="button"
                          onClick={() => setShowToken((v) => !v)}
                          aria-label={showToken ? 'Hide token' : 'Show token'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#F8FAFC]"
                        >
                          {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      <p className="mt-1.5 text-[11px] text-[#64748B]">
                        Permissions needed: Contents (Read &amp; write) and Actions (Read &amp; write).
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-2">
                      <button
                        type="submit"
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#F8FAFC] px-4 text-xs font-semibold text-[#0A0D12] transition hover:bg-white"
                      >
                        <Save className="h-3.5 w-3.5" />
                        Save Settings
                      </button>
                      <button
                        type="button"
                        onClick={handleSync}
                        disabled={isSyncing}
                        className="inline-flex h-10 items-center gap-2 rounded-xl border hairline bg-[#161D28] px-4 text-xs font-medium text-[#F8FAFC] transition hover:border-white/[0.16] disabled:opacity-50"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin text-[#3B82F6]' : ''}`} />
                        Sync from GitHub
                      </button>
                      <button
                        type="button"
                        onClick={handleClearToken}
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl border hairline bg-[#0A0D12] px-4 text-xs font-medium text-[#F43F5E] transition hover:border-[#F43F5E]/30 hover:bg-[#F43F5E]/[0.1]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Clear Local Token
                      </button>
                    </div>
                  </form>
                </section>

                {/* Telegram Backup Commands */}
                <section
                  className="anim-fade-up rounded-2xl border hairline bg-[#11161F] p-6 lg:col-span-2"
                  style={{ animationDelay: '70ms' }}
                >
                  <div className="mb-5 flex items-center gap-2.5 border-b hairline pb-4">
                    <Terminal className="h-4 w-4 text-[#3B82F6]" />
                    <div>
                      <h2 className="text-[15px] font-semibold text-[#F8FAFC]">Telegram Commands</h2>
                      <p className="text-xs text-[#64748B]">Quick backup for @Jse_tracker_bot</p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {TELEGRAM_COMMANDS.map((item) => {
                      const copied = copiedCmd === item.cmd;
                      return (
                        <div
                          key={item.cmd}
                          className="flex items-center justify-between gap-3 rounded-xl border hairline bg-[#0A0D12]/80 p-3.5"
                        >
                          <div className="min-w-0">
                            <code className="font-mono text-xs font-semibold text-[#10B981]">
                              {item.cmd}
                            </code>
                            <p className="mt-0.5 text-[11px] leading-snug text-[#94A3B8]">
                              {item.desc}
                            </p>
                          </div>
                          <button
                            onClick={() => handleCopy(item.cmd)}
                            aria-label={`Copy ${item.cmd}`}
                            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all ${
                              copied
                                ? 'border-[#10B981]/40 bg-[#10B981]/[0.15] text-[#10B981] scale-105'
                                : 'hairline bg-[#11161F] text-[#94A3B8] hover:text-[#F8FAFC]'
                            }`}
                          >
                            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* --- Mobile Bottom Navigation --- */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t hairline bg-[#0A0D12]/95 px-2 py-2 backdrop-blur-xl lg:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center gap-1 rounded-xl px-4 py-1.5 text-[10px] font-medium transition ${
                active ? 'text-[#F8FAFC]' : 'text-[#64748B]'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-[#3B82F6]' : ''}`} />
              <span>{item.label}</span>
              {item.badge ? (
                <span className="absolute right-2.5 top-1 h-2 w-2 rounded-full bg-[#10B981]" />
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* --- Slide-Over Ticker Detail Drawer --- */}
      {drawerItem && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="anim-backdrop fixed inset-0 bg-[#0A0D12]/70 backdrop-blur-sm"
            onClick={() => setSelectedTicker(null)}
          />
          <aside className="anim-drawer relative z-10 flex h-full w-full max-w-md flex-col border-l hairline bg-[#11161F] shadow-2xl">
            <div className="flex items-center justify-between border-b hairline px-6 py-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="tabular text-lg font-semibold text-[#F8FAFC]">{drawerItem.ticker}</h2>
                  <span className="rounded-md border hairline bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#94A3B8]">
                    {drawerItem.category}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  {drawerItem.name} · {drawerItem.sector}
                </p>
              </div>
              <button
                onClick={() => setSelectedTicker(null)}
                aria-label="Close drawer"
                className="rounded-lg p-1.5 text-[#94A3B8] transition hover:bg-[#161D28] hover:text-[#F8FAFC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              {/* Signal Summary Box */}
              <div className="flex items-center justify-between rounded-2xl border hairline bg-[#0A0D12] p-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Signal
                  </p>
                  <div className="mt-1.5">
                    <SignalPill signal={drawerItem.signal} />
                  </div>
                </div>
                <div className="text-right">
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Confidence
                  </p>
                  <ConfidenceBar level={drawerItem.confidence} signal={drawerItem.signal} />
                </div>
              </div>

              {/* Thesis */}
              <div>
                <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <TrendingUp className="h-3.5 w-3.5 text-[#3B82F6]" />
                  Investment Thesis
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#F8FAFC]/90">{drawerItem.why}</p>
              </div>

              {/* Risk */}
              <div className="rounded-2xl border border-[#F59E0B]/20 bg-[#F59E0B]/[0.06] p-4">
                <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#F59E0B]">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Key Risk &amp; Invalidation
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{drawerItem.risk}</p>
              </div>

              {/* Headlines */}
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Latest Headlines ({drawerItem.headlines.length})
                </h3>
                <ul className="mt-3 divide-y divide-white/[0.06] rounded-2xl border hairline bg-[#0A0D12]">
                  {drawerItem.headlines.length > 0 ? (
                    drawerItem.headlines.map((h, i) => (
                      <li key={i} className="px-4 py-3 text-xs leading-relaxed text-[#94A3B8]">
                        {h}
                      </li>
                    ))
                  ) : (
                    <li className="px-4 py-4 text-xs text-[#64748B]">No cached headlines yet.</li>
                  )}
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-between border-t hairline px-6 py-4">
              <span className="tabular text-[11px] text-[#64748B]">
                {drawerItem.dateLabel} · {drawerItem.updatedAt}
              </span>
              <button
                onClick={() => handleMoveTicker(drawerItem.ticker, drawerItem.category)}
                className="inline-flex items-center gap-1.5 rounded-xl border hairline bg-[#161D28] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] transition hover:border-white/[0.16]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                {drawerItem.category === 'HOLDING' ? 'Move to Watchlist' : 'Move to Holding'}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* --- Toast Notifications --- */}
      {toast && (
        <div
          key={toast.id}
          className="anim-toast fixed bottom-20 right-5 z-50 flex items-center gap-2.5 rounded-xl border hairline bg-[#161D28] px-4 py-3 text-xs font-medium text-[#F8FAFC] shadow-2xl lg:bottom-5"
        >
          {toast.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />}
          {toast.type === 'error' && <AlertCircle className="h-4 w-4 shrink-0 text-[#F43F5E]" />}
          {toast.type === 'info' && <Send className="h-4 w-4 shrink-0 text-[#3B82F6]" />}
          <span>{toast.message}</span>
          <button
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 rounded p-0.5 text-[#94A3B8] hover:bg-white/[0.08] hover:text-[#F8FAFC]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
