import { NextRequest, NextResponse } from 'next/server';
import { cache } from '@/lib/cache';
import type { SectorFund } from '@/types';

const MOCK_FUNDS: Record<string, SectorFund[]> = {
  tech: [
    { code: '002980', name: '华夏科技创新混合', type: '混合型', nav: 1.452, changePercent: 2.31, totalAssets: 8560000000 },
    { code: '007490', name: '易方达科技ETF联接', type: 'ETF联接', nav: 1.238, changePercent: 1.87, totalAssets: 4200000000 },
    { code: '005911', name: '广发科技动力', type: '股票型', nav: 1.105, changePercent: 2.95, totalAssets: 3200000000 },
    { code: 'ARKK', name: 'ARK Innovation ETF', type: 'ETF', nav: 45.82, changePercent: 1.53, totalAssets: 6800000000 },
  ],
  finance: [
    { code: '510230', name: '国泰金融ETF', type: 'ETF', nav: 1.892, changePercent: 0.45, totalAssets: 12000000000 },
    { code: '001553', name: '天弘中证银行指数', type: '指数型', nav: 1.341, changePercent: 0.32, totalAssets: 5600000000 },
  ],
  healthcare: [
    { code: '000913', name: '农银医疗保健', type: '股票型', nav: 1.876, changePercent: -0.82, totalAssets: 4100000000 },
    { code: '006002', name: '工银医药健康', type: '混合型', nav: 2.104, changePercent: -0.51, totalAssets: 2800000000 },
  ],
  energy: [
    { code: '516880', name: '华夏新能源车ETF', type: 'ETF', nav: 0.876, changePercent: 3.21, totalAssets: 15000000000 },
    { code: '001156', name: '申万菱信新能源', type: '混合型', nav: 1.523, changePercent: 2.87, totalAssets: 6400000000 },
  ],
  consumer: [
    { code: '110022', name: '易方达消费行业', type: '股票型', nav: 2.341, changePercent: 0.67, totalAssets: 18000000000 },
    { code: '000083', name: '汇添富消费行业', type: '混合型', nav: 3.102, changePercent: 0.89, totalAssets: 9500000000 },
  ],
  semiconductor: [
    { code: '512760', name: '国泰CES芯片ETF', type: 'ETF', nav: 1.234, changePercent: 4.12, totalAssets: 22000000000 },
    { code: '007301', name: '国联安半导体ETF联接', type: 'ETF联接', nav: 1.089, changePercent: 3.78, totalAssets: 3800000000 },
  ],
  realestate: [
    { code: '512200', name: '南方中证地产ETF', type: 'ETF', nav: 0.654, changePercent: -1.23, totalAssets: 3200000000 },
  ],
  auto: [
    { code: '516110', name: '国泰中证汽车ETF', type: 'ETF', nav: 1.102, changePercent: 1.45, totalAssets: 5100000000 },
  ],
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const funds = MOCK_FUNDS[id] ?? [];
  return NextResponse.json(funds);
}
