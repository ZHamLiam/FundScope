import { NextResponse } from 'next/server';
import { cache } from '@/lib/cache';
import type { Sector } from '@/types';

const SECTORS: Sector[] = [
  { id: 'tech', name: '科技', nameEn: 'Technology', changePercent: 0, fundCount: 0 },
  { id: 'finance', name: '金融', nameEn: 'Finance', changePercent: 0, fundCount: 0 },
  { id: 'healthcare', name: '医药', nameEn: 'Healthcare', changePercent: 0, fundCount: 0 },
  { id: 'energy', name: '新能源', nameEn: 'New Energy', changePercent: 0, fundCount: 0 },
  { id: 'consumer', name: '消费', nameEn: 'Consumer', changePercent: 0, fundCount: 0 },
  { id: 'semiconductor', name: '半导体', nameEn: 'Semiconductor', changePercent: 0, fundCount: 0 },
  { id: 'realestate', name: '地产', nameEn: 'Real Estate', changePercent: 0, fundCount: 0 },
  { id: 'auto', name: '汽车', nameEn: 'Automobile', changePercent: 0, fundCount: 0 },
];

export async function GET() {
  const sectors = await cache.getOrFetch('sectors', 600, async () => SECTORS);
  return NextResponse.json(sectors);
}
