import { NextRequest, NextResponse } from 'next/server';
import { fetchHistory } from '@/lib/data';
import { cache } from '@/lib/cache';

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
    console.error('Failed to fetch history:', error);
    return NextResponse.json({ error: 'Failed to fetch historical data' }, { status: 500 });
  }
}
