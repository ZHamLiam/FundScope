import { NextResponse } from 'next/server';
import { fetchSectorETF } from '@/lib/data/sectors';
import { fetchIndices } from '@/lib/data/yahoo';
import { cache } from '@/lib/cache';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const [etf, cnIndices] = await Promise.all([
    fetchSectorETF(id),
    cache.getOrFetch('indices-cn', 120, () => fetchIndices('cn')),
  ]);

  if (!etf) {
    return NextResponse.json({ error: 'Sector not found' }, { status: 404 });
  }

  const refIndex = cnIndices.find((i) => i.symbol === '000001.SS');
  // Fallback 沪深300
  const altIndex = cnIndices.find((i) => i.symbol === '399001.SZ');

  return NextResponse.json({
    sector: {
      name: etf.name,
      symbol: etf.symbol,
      price: etf.price,
      changePercent: etf.changePercent,
    },
    refIndex: refIndex
      ? { name: refIndex.name, price: refIndex.price }
      : altIndex
        ? { name: altIndex.name, price: altIndex.price }
        : { name: '上证指数', price: 3400 },
  });
}
