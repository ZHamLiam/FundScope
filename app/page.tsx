import { IndexCard } from '@/components/market/index-card';
import { IndexChart } from '@/components/charts/index-chart';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { MarketIndex } from '@/types';

async function getIndices(region: 'cn' | 'us'): Promise<MarketIndex[]> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000';
  const res = await fetch(`${baseUrl}/api/market/index?region=${region}`, { cache: 'no-store' });
  if (!res.ok) return [];
  return res.json();
}

function generateChartData(indices: MarketIndex[], days: number) {
  return Array.from({ length: days }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (days - 1 - i));
    const d = date.toISOString().split('T')[0];
    const t = i / (days / 6);
    const row: { date: string; [key: string]: number | string } = { date: d };
    indices.forEach((idx, j) => {
      const value = idx.price * (1 + Math.sin(t + j) * 0.015 + t * 0.001 + (Math.random() - 0.5) * 0.008);
      row[idx.name] = +value.toFixed(2);
    });
    return row;
  });
}

const CHART_COLORS = ['#ef4444', '#f97316', '#3b82f6', '#8b5cf6'];

export default async function HomePage() {
  const [cnIndices, usIndices] = await Promise.all([
    getIndices('cn'),
    getIndices('us'),
  ]);

  const cnFailed = cnIndices.length === 0;
  const usFailed = usIndices.length === 0;

  const cnData = cnFailed
    ? [
        { symbol: '000001.SS', name: '上证指数', price: 4250, change: 13.5, changePercent: 0.32, currency: 'CNY', region: 'cn' as const, updatedAt: new Date().toISOString() },
        { symbol: '399001.SZ', name: '深证成指', price: 16200, change: 112, changePercent: 0.70, currency: 'CNY', region: 'cn' as const, updatedAt: new Date().toISOString() },
        { symbol: '000688.SS', name: '科创50', price: 1790, change: 22, changePercent: 1.25, currency: 'CNY', region: 'cn' as const, updatedAt: new Date().toISOString() },
      ]
    : cnIndices;

  const usData = usFailed
    ? [
        { symbol: '^GSPC', name: '标普500', price: 7500, change: 57, changePercent: 0.77, currency: 'USD', region: 'us' as const, updatedAt: new Date().toISOString() },
        { symbol: '^IXIC', name: '纳斯达克', price: 26635, change: 233, changePercent: 0.88, currency: 'USD', region: 'us' as const, updatedAt: new Date().toISOString() },
        { symbol: '^DJI', name: '道琼斯', price: 50060, change: 370, changePercent: 0.75, currency: 'USD', region: 'us' as const, updatedAt: new Date().toISOString() },
      ]
    : usIndices;

  const cnChartData = generateChartData(cnData, 60);
  const usChartData = generateChartData(usData, 60);

  const cnLines = cnData.map((idx, i) => ({
    dataKey: idx.name,
    stroke: CHART_COLORS[i],
    name: idx.name,
  }));
  const usLines = usData.map((idx, i) => ({
    dataKey: idx.name,
    stroke: CHART_COLORS[i],
    name: idx.name,
  }));

  const hotSectors = ['半导体', '新能源', '人工智能', '消费电子', '医药'];

  return (
    <div className="space-y-8">
      {/* Hero with slogan */}
      <section className="text-center py-8">
        <h1 className="text-4xl font-bold tracking-tight">🌐 FundScope</h1>
        <p className="mt-3 text-xl text-muted-foreground">
          一切以数据说话 <span className="text-sm mx-2">|</span> Let the Data Speak
        </p>
      </section>

      {/* China Indices */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-lg font-semibold">🇨🇳 A股指数</h2>
          <Badge variant="outline" className="text-xs">{cnFailed ? '模拟' : '实时'}</Badge>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {cnData.map((idx) => (
            <IndexCard key={idx.symbol} index={idx} />
          ))}
        </div>
      </section>

      {/* CN Chart */}
      <IndexChart
        title="🇨🇳 A股走势"
        data={cnChartData}
        lines={cnLines}
        loading={false}
      />

      {/* US Indices */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-lg font-semibold">🇺🇸 美股指数</h2>
          <Badge variant="outline" className="text-xs">{usFailed ? '模拟' : '实时'}</Badge>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {usData.map((idx) => (
            <IndexCard key={idx.symbol} index={idx} />
          ))}
        </div>
      </section>

      {/* US Chart */}
      <IndexChart
        title="🇺🇸 美股走势"
        data={usChartData}
        lines={usLines}
        loading={false}
      />

      {/* Hot sectors + News placeholder */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>🔥 热门板块</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {hotSectors.map((s) => (
              <Badge key={s} variant="secondary" className="text-sm px-3 py-1 cursor-pointer hover:bg-primary/20">
                {s}
              </Badge>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>📰 今日要闻</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">加载中...</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
