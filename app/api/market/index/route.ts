import { NextRequest, NextResponse } from 'next/server';
import { getCachedIndices } from '@/lib/data';
import type { MarketIndex } from '@/types';

const FALLBACK_INDICES: Record<string, MarketIndex[]> = {
  cn: [
    { symbol: '000001.SS', name: '上证指数', price: 3470, change: 41.36, changePercent: 1.21, currency: 'CNY', region: 'cn', updatedAt: '' },
    { symbol: '399001.SZ', name: '深证成指', price: 11300, change: 89.72, changePercent: 0.81, currency: 'CNY', region: 'cn', updatedAt: '' },
    { symbol: '000688.SS', name: '科创50', price: 1050, change: 15.83, changePercent: 1.57, currency: 'CNY', region: 'cn', updatedAt: '' },
  ],
  us: [
    { symbol: '^GSPC', name: '标普500', price: 5250, change: -15.70, changePercent: -0.30, currency: 'USD', region: 'us', updatedAt: '' },
    { symbol: '^IXIC', name: '纳斯达克', price: 16800, change: 83.71, changePercent: 0.50, currency: 'USD', region: 'us', updatedAt: '' },
    { symbol: '^DJI', name: '道琼斯', price: 39200, change: -120.55, changePercent: -0.31, currency: 'USD', region: 'us', updatedAt: '' },
  ],
};

export async function GET(request: NextRequest) {
  const region = request.nextUrl.searchParams.get('region') as 'cn' | 'us';
  if (!region || !['cn', 'us'].includes(region)) {
    return NextResponse.json({ error: 'Invalid region. Use "cn" or "us".' }, { status: 400 });
  }

  try {
    const data = await getCachedIndices(region);
    return NextResponse.json(data);
  } catch (error) {
    console.warn('Market index unavailable, using fallback data:', (error as Error).message);
    const fallback = FALLBACK_INDICES[region].map((idx) => ({
      ...idx,
      updatedAt: new Date().toISOString(),
    }));
    return NextResponse.json(fallback);
  }
}
