import { NextRequest, NextResponse } from 'next/server';
import { fetchNews } from '@/lib/data';
import { cache } from '@/lib/cache';

export async function GET(request: NextRequest) {
  const sector = request.nextUrl.searchParams.get('sector');
  if (!sector) {
    return NextResponse.json({ error: 'Sector is required' }, { status: 400 });
  }

  try {
    const data = await cache.getOrFetch(`news-${sector}`, 600, () => fetchNews(sector));
    return NextResponse.json(data);
  } catch {
    return NextResponse.json([]);
  }
}
