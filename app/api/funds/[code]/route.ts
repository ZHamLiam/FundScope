import { NextRequest, NextResponse } from 'next/server';
import type { FundDetail } from '@/types';

const MOCK_DETAILS: Record<string, FundDetail> = {
  '002980': {
    code: '002980',
    name: '华夏科技创新混合',
    type: '混合型',
    nav: 1.452,
    accNav: 1.452,
    totalAssets: 8560000000,
    establishedDate: '2016-05-30',
    fundManager: '张帆',
    company: '华夏基金',
    sharpeRatio: 0.85,
    maxDrawdown: -22.3,
    volatility: 18.5,
    totalReturn: 45.2,
    topHoldings: [
      { stockName: '腾讯控股', stockCode: '00700', percentage: 8.2 },
      { stockName: '中芯国际', stockCode: '688981', percentage: 6.5 },
      { stockName: '北方华创', stockCode: '002371', percentage: 5.8 },
      { stockName: '中微公司', stockCode: '688012', percentage: 4.9 },
      { stockName: '韦尔股份', stockCode: '603501', percentage: 4.3 },
      { stockName: '圣邦股份', stockCode: '300661', percentage: 3.8 },
      { stockName: '兆易创新', stockCode: '603986', percentage: 3.5 },
      { stockName: '卓胜微', stockCode: '300782', percentage: 3.2 },
      { stockName: '华润微', stockCode: '688396', percentage: 2.9 },
      { stockName: '长电科技', stockCode: '600584', percentage: 2.7 },
    ],
    navHistory: Array.from({ length: 365 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (365 - i));
      return {
        date: date.toISOString().split('T')[0],
        value: 1.3 + Math.sin(i / 30) * 0.15 + i * 0.0004 + (Math.random() - 0.5) * 0.05,
      };
    }),
  },
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const detail = MOCK_DETAILS[code];
  if (!detail) {
    return NextResponse.json({ error: 'Fund not found' }, { status: 404 });
  }
  return NextResponse.json(detail);
}
