import { NextRequest, NextResponse } from 'next/server';
import { fetchIndices } from '@/lib/data';
import { cache } from '@/lib/cache';
import type { MarketIndex } from '@/types';

const FALLBACK_INDICES: Record<string, MarketIndex[]> = {
  cn: [
    { symbol: '000001.SS', name: '上证指数', price: 3450.28, change: 41.36, changePercent: 1.21, currency: 'CNY', region: 'cn', updatedAt: '' },
    { symbol: '399001.SZ', name: '深证成指', price: 11230.15, change: 89.72, changePercent: 0.81, currency: 'CNY', region: 'cn', updatedAt: '' },
    { symbol: '000688.SS', name: '科创50', price: 1024.50, change: 15.83, changePercent: 1.57, currency: 'CNY', region: 'cn', updatedAt: '' },
  ],
  us: [
    { symbol: '^GSPC', name: '标普500', price: 5234.18, change: -15.70, changePercent: -0.30, currency: 'USD', region: 'us', updatedAt: '' },
    { symbol: '^IXIC', name: '纳斯达克', price: 16742.39, change: 83.71, changePercent: 0.50, currency: 'USD', region: 'us', updatedAt: '' },
    { symbol: '^DJI', name: '道琼斯', price: 39150.33, change: -120.55, changePercent: -0.31, currency: 'USD', region: 'us', updatedAt: '' },
  ],
};

export async function GET(request: NextRequest) {
  const region = request.nextUrl.searchParams.get('region') as 'cn' | 'us';
  if (!region || !['cn', 'us'].includes(region)) {
    return NextResponse.json({ error: 'Invalid region. Use "cn" or "us".' }, { status: 400 });
  }

  try {
    const data = await cache.getOrFetch(
      `market-index-${region}`,
      300,
      () => fetchIndices(region)
    );
    return NextResponse.json(data);
  } catch (error) {
    console.warn('Yahoo Finance unavailable, using fallback data:', (error as Error).message);
    const fallback = FALLBACK_INDICES[region].map((idx) => ({
      ...idx,
      updatedAt: new Date().toISOString(),
    }));
    return NextResponse.json(fallback);
  }
}
