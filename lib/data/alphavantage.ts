import type { MarketIndex, HistoricalDataPoint } from '@/types';

const BASE = 'https://www.alphavantage.co/query';
const KEY = process.env.ALPHA_VANTAGE_API_KEY ?? '';

const SYMBOL_MAP: Record<string, string> = {
  '000001.SS': 'SSE:000001',
  '399001.SZ': 'SZSE:399001',
  '^GSPC': 'SPY',
  '^IXIC': 'QQQ',
  '^DJI': 'DIA',
};

export async function fetchGlobalQuote(symbol: string): Promise<MarketIndex | null> {
  const mapped = SYMBOL_MAP[symbol] ?? symbol;
  const url = `${BASE}?function=GLOBAL_QUOTE&symbol=${mapped}&apikey=${KEY}`;
  const res = await fetch(url);
  const json = await res.json();
  const quote = json['Global Quote'];
  if (!quote || !quote['05. price']) return null;

  return {
    symbol,
    name: symbol,
    price: parseFloat(quote['05. price']),
    change: parseFloat(quote['09. change']),
    changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
    currency: 'USD',
    region: symbol.startsWith('^') ? 'us' : 'cn',
    updatedAt: new Date().toISOString(),
  };
}

export async function fetchHistoryAV(
  symbol: string
): Promise<HistoricalDataPoint[]> {
  const mapped = SYMBOL_MAP[symbol] ?? symbol;
  const url = `${BASE}?function=TIME_SERIES_DAILY&symbol=${mapped}&outputsize=compact&apikey=${KEY}`;
  const res = await fetch(url);
  const json = await res.json();
  const series = json['Time Series (Daily)'];
  if (!series) return [];

  return Object.entries(series)
    .map(([date, values]: [string, unknown]) => ({
      date,
      value: parseFloat((values as Record<string, string>)['4. close']),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
