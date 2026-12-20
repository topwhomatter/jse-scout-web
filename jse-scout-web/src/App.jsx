import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Calendar,
  Check,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Newspaper,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Settings,
  Shield,
  Terminal,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';

const REPO = 'topwhomatter/jse-tracker';
const BRANCH = 'main';
const WORKFLOW_FILE = 'scout.yml';

const INITIAL_HOLDINGS = [
  { ticker: 'TJH', name: 'TransJamaican Highway', shares: 1500, avgCost: 3.12, price: 3.84, prevClose: 3.75, sector: 'Infrastructure' },
  { ticker: 'WOODCATS', name: 'Woodcats International', shares: 800, avgCost: 2.05, price: 2.41, prevClose: 2.44, sector: 'Manufacturing' },
  { ticker: 'ENERGY', name: 'Jamaican Teas / Energy', shares: 600, avgCost: 4.5, price: 4.92, prevClose: 4.88, sector: 'Energy' },
];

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
  'STAY ASIDE': { border: 'border-[#FF2A54]', text: 'text-[#FF2A54]', bg: 'bg-[#FF
