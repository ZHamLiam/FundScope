import { NextRequest, NextResponse } from 'next/server';
import { fetchIndices } from '@/lib/data';
import { cache } from '@/lib/cache';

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
    console.error('Failed to fetch indices:', error);
    return NextResponse.json({ error: 'Failed to fetch market data' }, { status: 500 });
  }
}
