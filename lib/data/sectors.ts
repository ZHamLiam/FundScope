import * as iconv from 'iconv-lite';
import { sinaLimiter } from '@/lib/rate-limiter';
import type { Sector } from '@/types';

const SINA_BASE = 'https://hq.sinajs.cn/list=';

// ETF symbol → sector mapping
const ETF_MAP: Record<string, { id: string; name: string; nameEn: string }> = {
  // 原有板块
  sh512760: { id: 'semiconductor', name: '半导体', nameEn: 'Semiconductor' },
  sz159928: { id: 'consumer', name: '消费', nameEn: 'Consumer' },
  sh512010: { id: 'healthcare', name: '医药', nameEn: 'Healthcare' },
  sh516160: { id: 'energy', name: '新能源', nameEn: 'New Energy' },
  sh510230: { id: 'finance', name: '金融', nameEn: 'Finance' },
  sz159807: { id: 'tech', name: '科技', nameEn: 'Technology' },
  sh516110: { id: 'auto', name: '汽车', nameEn: 'Automobile' },
  sh512200: { id: 'realestate', name: '地产', nameEn: 'Real Estate' },
  // 新增板块
  sh512660: { id: 'military', name: '军工', nameEn: 'Military' },
  sh512880: { id: 'securities', name: '证券', nameEn: 'Securities' },
  sh512690: { id: 'liquor', name: '白酒', nameEn: 'Liquor' },
  sz159819: { id: 'ai', name: '人工智能', nameEn: 'AI' },
  sh512800: { id: 'bank', name: '银行', nameEn: 'Banking' },
  sh515790: { id: 'solar', name: '光伏', nameEn: 'Solar' },
  sh513050: { id: 'chinainternet', name: '中概互联', nameEn: 'China Internet' },
  sz159996: { id: 'homeappliance', name: '家电', nameEn: 'Home Appliance' },
  sh512980: { id: 'media', name: '传媒', nameEn: 'Media' },
  sz159825: { id: 'agriculture', name: '农业', nameEn: 'Agriculture' },
  sh515030: { id: 'nev', name: '新能源车', nameEn: 'NEV' },
  sh512720: { id: 'computer', name: '计算机', nameEn: 'Computer' },
};

interface ETFRaw {
  sectorId: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number; // 成交量(手)
}

function parseETFLine(line: string, sectorId: string): ETFRaw | null {
  const match = line.match(/"([^"]*)"/);
  if (!match) return null;
  const fields = match[1].split(',');
  // Sina stock/ETF format:
  //   0: name, 1: open, 2: prev_close, 3: current, 4: high, 5: low,
  //   6: bid, 7: ask, 8: volume(手), 9: amount(万), ...
  const price = parseFloat(fields[3]);
  const prevClose = parseFloat(fields[2]);
  if (isNaN(price) || isNaN(prevClose) || prevClose === 0) return null;

  const change = price - prevClose;
  const changePercent = (change / prevClose) * 100;
  const volume = parseFloat(fields[8]) || 0;

  return {
    sectorId,
    name: fields[0],
    price,
    change: Math.round(change * 10000) / 10000,
    changePercent: Math.round(changePercent * 100) / 100,
    volume,
  };
}

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;

export async function fetchSectors(): Promise<Sector[]> {
  const entries = Object.entries(ETF_MAP);
  const symbols = entries.map(([sym]) => sym);
  const url = SINA_BASE + symbols.join(',');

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
      const lines = text.split('\n').filter((l) => l.trim());

      return entries.map(([, v], i) => {
        const parsed = i < lines.length ? parseETFLine(lines[i], v.id) : null;
        return {
          id: v.id,
          name: v.name,
          nameEn: v.nameEn,
          changePercent: parsed?.changePercent ?? 0,
          volume: parsed?.volume ?? 0,
          fundCount: 0,
        };
      });
    } catch (err) {
      lastError = err as Error;
      if (attempt < MAX_RETRIES - 1) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
      }
    }
  }

  console.warn('Sina Finance sectors unavailable:', lastError?.message);
  return entries.map(([, v]) => ({
    id: v.id,
    name: v.name,
    nameEn: v.nameEn,
    changePercent: 0,
    volume: 0,
    fundCount: 0,
  }));
}

/**
 * Fetch current ETF price for a single sector.
 * Returns price and metadata for chart generation.
 */
export async function fetchSectorETF(sectorId: string): Promise<{
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
} | null> {
  const entry = Object.entries(ETF_MAP).find(([, v]) => v.id === sectorId);
  if (!entry) return null;

  const [sinaSymbol, sectorInfo] = entry;
  const url = SINA_BASE + sinaSymbol;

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
      const lines = text.split('\n').filter((l) => l.trim());
      if (lines.length === 0) throw new Error('Empty response');

      const parsed = parseETFLine(lines[0], sectorId);
      if (!parsed) throw new Error('Failed to parse ETF data');

      return {
        symbol: sinaSymbol,
        name: sectorInfo.name,
        price: parsed.price,
        changePercent: parsed.changePercent,
      };
    } catch (err) {
      lastError = err as Error;
      if (attempt < MAX_RETRIES - 1) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
      }
    }
  }

  console.warn(`Sina Finance ETF ${sectorId} unavailable:`, lastError?.message);
  return null;
}
