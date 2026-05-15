import * as iconv from 'iconv-lite';
import type { MarketIndex, HistoricalDataPoint } from '@/types';
import { sinaLimiter } from '@/lib/rate-limiter';
import { cache } from '@/lib/cache';

const SINA_BASE = 'https://hq.sinajs.cn/list=';
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;

const CN_SYMBOLS: Record<string, string> = {
  '000001.SS': 'sh000001',
  '399001.SZ': 'sz399001',
  '000688.SS': 'sh000688',
};

const US_SYMBOLS: Record<string, string> = {
  '^GSPC': 'gb_inx',
  '^IXIC': 'gb_ixic',
  '^DJI': 'gb_dji',
};

async function fetchSina(sinaSymbols: string[]): Promise<string[]> {
  const url = SINA_BASE + sinaSymbols.join(',');

  let lastError: Error | null = null;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      await sinaLimiter.acquire();
      const res = await fetch(url, {
        headers: { Referer: 'https://finance.sina.com.cn' },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      const buf = await res.arrayBuffer();
      const text = iconv.decode(Buffer.from(buf), 'gb2312');
      return text.split('\n').filter((line) => line.trim());
    } catch (err) {
      lastError = err as Error;
      if (attempt < MAX_RETRIES - 1) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
      }
    }
  }
  throw lastError ?? new Error('Failed to fetch from Sina Finance');
}

function parseCNIndex(line: string, symbol: string): MarketIndex {
  const match = line.match(/"([^"]*)"/);
  if (!match) throw new Error(`Failed to parse CN index: ${line.slice(0, 60)}`);
  const fields = match[1].split(',');
  // fields: name, current, prev_close, open, high, low, ...
  let price = parseFloat(fields[1]);
  const prevClose = parseFloat(fields[2]);

  // Pre-market: Sina returns 0 for current price before market opens (9:30 CST)
  const isPreMarket = price === 0;
  if (isPreMarket) {
    price = prevClose;
  }

  const change = isPreMarket ? 0 : price - prevClose;
  const changePercent = prevClose > 0 ? (change / prevClose) * 100 : 0;

  return {
    symbol,
    name: fields[0],
    price,
    change: Math.round(change * 100) / 100,
    changePercent: Math.round(changePercent * 100) / 100,
    currency: 'CNY',
    region: 'cn',
    updatedAt: new Date().toISOString(),
  };
}

function parseUSIndex(line: string, symbol: string): MarketIndex {
  const match = line.match(/"([^"]*)"/);
  if (!match) throw new Error(`Failed to parse US index: ${line.slice(0, 60)}`);
  const fields = match[1].split(',');
  // fields: name, current, changePercent, datetime, change, open, high, low, ...
  const price = parseFloat(fields[1]);

  return {
    symbol,
    name: fields[0],
    price,
    change: parseFloat(fields[4]) || 0,
    changePercent: parseFloat(fields[2]) || 0,
    currency: 'USD',
    region: 'us',
    updatedAt: new Date().toISOString(),
  };
}

export async function fetchIndices(region: 'cn' | 'us'): Promise<MarketIndex[]> {
  if (region === 'cn') {
    const entries = Object.entries(CN_SYMBOLS);
    const sinaSymbols = entries.map(([, v]) => v);
    const lines = await fetchSina(sinaSymbols);

    return entries.map(([symbol], i) => {
      try {
        return parseCNIndex(lines[i], symbol);
      } catch {
        throw new Error(`Failed to parse data for ${symbol}`);
      }
    });
  }

  const entries = Object.entries(US_SYMBOLS);
  const sinaSymbols = entries.map(([, v]) => v);
  const lines = await fetchSina(sinaSymbols);

  return entries.map(([symbol], i) => {
    try {
      return parseUSIndex(lines[i], symbol);
    } catch {
      throw new Error(`Failed to parse data for ${symbol}`);
    }
  });
}

const INDICES_CACHE_TTL = 60; // 60s — same as API route cache

/**
 * Cached fetch for market indices — all consumers (homepage, API routes, sector chart)
 * share the same cache key, avoiding redundant Sina API calls and stale data.
 */
export async function getCachedIndices(region: 'cn' | 'us'): Promise<MarketIndex[]> {
  return cache.getOrFetch(`market-index-${region}`, INDICES_CACHE_TTL, () =>
    fetchIndices(region)
  );
}

// Deterministic pseudo-random (mulberry32)
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export async function fetchHistory(
  symbol: string,
  range: string = '1y'
): Promise<HistoricalDataPoint[]> {
  const days =
    range === '1mo' ? 22 : range === '3mo' ? 66 : range === '6mo' ? 126 : range === '3y' ? 756 : range === '5y' ? 1260 : 252;

  const baseMap: Record<string, number> = {
    '000001.SS': 3400,
    '399001.SZ': 11000,
    '000688.SS': 1000,
    '^GSPC': 5200,
    '^IXIC': 16500,
    '^DJI': 39000,
  };
  const base = baseMap[symbol] ?? 1000;
  const volatility = symbol.startsWith('^') ? 0.012 : 0.018;

  // Deterministic seed from symbol + today's date so data is stable within a day
  const today = new Date().toISOString().split('T')[0];
  const seed = symbol.split('').reduce((s, c) => s + c.charCodeAt(0), 0) + parseInt(today.replace(/-/g, ''), 10);
  const rand = mulberry32(seed);

  const data: HistoricalDataPoint[] = [];
  let value = base;
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    value = value * (1 + (rand() - 0.48) * volatility);
    data.push({
      date: date.toISOString().split('T')[0],
      value: Math.round(value * 100) / 100,
    });
  }
  return data;
}
