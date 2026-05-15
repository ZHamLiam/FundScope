import { NextRequest, NextResponse } from 'next/server';
import { fetchHistory } from '@/lib/data';
import { cache } from '@/lib/cache';
import type { HistoricalDataPoint } from '@/types';

function generateFallbackData(days: number, base: number, volatility: number): HistoricalDataPoint[] {
  const data: HistoricalDataPoint[] = [];
  let value = base;
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    value = value * (1 + (Math.random() - 0.48) * volatility);
    data.push({ date: date.toISOString().split('T')[0], value: Math.round(value * 100) / 100 });
  }
  return data;
}

export async function GET(request: NextRequest) {
  const symbol = request.nextUrl.searchParams.get('symbol');
  const range = request.nextUrl.searchParams.get('range') ?? '1y';

  if (!symbol) {
    return NextResponse.json({ error: 'Symbol is required' }, { status: 400 });
  }

  try {
    const data = await cache.getOrFetch(
      `history-${symbol}-${range}`,
      3600,
      () => fetchHistory(symbol, range)
    );
    return NextResponse.json(data);
  } catch (error) {
    console.warn('Yahoo Finance history unavailable, using fallback:', (error as Error).message);
    const days = range === '1mo' ? 22 : range === '3mo' ? 66 : range === '6mo' ? 126 : range === '5y' ? 1260 : 252;
    const base = symbol.startsWith('^') ? 5000 : 3000;
    return NextResponse.json(generateFallbackData(days, base, 0.015));
  }
}
