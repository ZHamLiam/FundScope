import { NextResponse } from 'next/server';
import { cache } from '@/lib/cache';
import { fetchSectorFunds } from '@/lib/data/funds';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const funds = await cache.getOrFetch(`sector-funds-${id}`, 300, () =>
    fetchSectorFunds(id)
  );
  return NextResponse.json(funds);
}
