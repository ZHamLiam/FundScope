import { NextResponse } from 'next/server';
import { cache } from '@/lib/cache';
import { fetchSectors } from '@/lib/data/sectors';

export const dynamic = 'force-dynamic';

export async function GET() {
  const sectors = await cache.getOrFetch('sectors', 300, async () => {
    return fetchSectors();
  });
  return NextResponse.json(sectors);
}
