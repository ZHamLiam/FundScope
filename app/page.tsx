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

export default async function HomePage() {
  const [cnIndices, usIndices] = await Promise.all([
    getIndices('cn'),
    getIndices('us'),
  ]);

  // Generate sample chart data for development
  const chartData = Array.from({ length: 60 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (60 - i));
    const d = date.toISOString().split('T')[0];
    const t = i / 10;
    return {
      date: d,
      上证指数: +(3450 + Math.sin(t) * 80 + t * 2 + (Math.random() - 0.5) * 30).toFixed(0),
      深证成指: +(11230 + Math.sin(t + 1) * 240 + t * 3 + (Math.random() - 0.5) * 90).toFixed(0),
      标普500: +(5234 + Math.sin(t + 2) * 60 + t * 1.5 + (Math.random() - 0.5) * 25).toFixed(0),
      纳斯达克: +(16742 + Math.sin(t + 0.5) * 180 + t * 4 + (Math.random() - 0.5) * 80).toFixed(0),
    };
  });

  // Mark indexes as mock data when API failed
  const cnFailed = cnIndices.length === 0;
  const usFailed = usIndices.length === 0;
  const cnData = cnFailed
    ? [
        { symbol: '000001.SS', name: '上证指数', price: 3450.28, change: 41.36, changePercent: 1.21, currency: 'CNY', region: 'cn' as const, updatedAt: new Date().toISOString() },
        { symbol: '399001.SZ', name: '深证成指', price: 11230.15, change: 89.72, changePercent: 0.81, currency: 'CNY', region: 'cn' as const, updatedAt: new Date().toISOString() },
        { symbol: '000688.SS', name: '科创50', price: 1024.50, change: 15.83, changePercent: 1.57, currency: 'CNY', region: 'cn' as const, updatedAt: new Date().toISOString() },
      ]
    : cnIndices;
  const usData = usFailed
    ? [
        { symbol: '^GSPC', name: '标普500', price: 5234.18, change: -15.70, changePercent: -0.30, currency: 'USD', region: 'us' as const, updatedAt: new Date().toISOString() },
        { symbol: '^IXIC', name: '纳斯达克', price: 16742.39, change: 83.71, changePercent: 0.50, currency: 'USD', region: 'us' as const, updatedAt: new Date().toISOString() },
        { symbol: '^DJI', name: '道琼斯', price: 39150.33, change: -120.55, changePercent: -0.31, currency: 'USD', region: 'us' as const, updatedAt: new Date().toISOString() },
      ]
    : usIndices;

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

      {/* Chart */}
      <IndexChart data={chartData} loading={false} />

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
