import YahooFinance from 'yahoo-finance2';
import type { MarketIndex, HistoricalDataPoint } from '@/types';

const yahooFinance = new YahooFinance();

const CN_INDICES = ['000001.SS', '399001.SZ', '000688.SS'];
const US_INDICES = ['^GSPC', '^IXIC', '^DJI'];

export async function fetchIndices(region: 'cn' | 'us'): Promise<MarketIndex[]> {
  const symbols = region === 'cn' ? CN_INDICES : US_INDICES;
  const quotes = await yahooFinance.quote(symbols);

  return quotes.map((q) => ({
    symbol: q.symbol ?? '',
    name: q.shortName ?? q.symbol ?? '',
    price: q.regularMarketPrice ?? 0,
    change: q.regularMarketChange ?? 0,
    changePercent: q.regularMarketChangePercent ?? 0,
    currency: q.currency ?? (region === 'cn' ? 'CNY' : 'USD'),
    region,
    updatedAt: new Date().toISOString(),
  }));
}

export async function fetchHistory(
  symbol: string,
  range: string = '1y'
): Promise<HistoricalDataPoint[]> {
  const period1 = getPeriodStart(range);
  const result = await yahooFinance.chart(symbol, {
    period1,
    interval: getInterval(range),
  });

  return (result.quotes ?? [])
    .filter((q) => q.close !== null)
    .map((q) => ({
      date: q.date?.toISOString().split('T')[0] ?? '',
      value: q.close ?? 0,
    }));
}

function getPeriodStart(range: string): Date {
  const now = new Date();
  switch (range) {
    case '1mo': return new Date(now.setMonth(now.getMonth() - 1));
    case '3mo': return new Date(now.setMonth(now.getMonth() - 3));
    case '6mo': return new Date(now.setMonth(now.getMonth() - 6));
    case '1y': return new Date(now.setFullYear(now.getFullYear() - 1));
    case '5y': return new Date(now.setFullYear(now.getFullYear() - 5));
    default: return new Date(now.setFullYear(now.getFullYear() - 1));
  }
}

function getInterval(range: string): '1d' | '1wk' | '1mo' {
  if (range === '1mo') return '1d';
  if (range === '5y') return '1wk';
  return '1d';
}
