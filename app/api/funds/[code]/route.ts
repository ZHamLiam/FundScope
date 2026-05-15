import { NextResponse } from 'next/server';
import { cache } from '@/lib/cache';
import { fetchFundDetail } from '@/lib/data/funds';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const fund = await cache.getOrFetch(`fund-${code}`, 300, () =>
    fetchFundDetail(code)
  );
  if (!fund) {
    return NextResponse.json({ error: 'Fund not found' }, { status: 404 });
  }
  return NextResponse.json(fund);
}
