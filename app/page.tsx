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

  const chartData: { date: string; [key: string]: number | string }[] = [];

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
          <Badge variant="outline" className="text-xs">实时</Badge>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {cnIndices.map((idx) => (
            <IndexCard key={idx.symbol} index={idx} />
          ))}
        </div>
      </section>

      {/* US Indices */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-lg font-semibold">🇺🇸 美股指数</h2>
          <Badge variant="outline" className="text-xs">实时</Badge>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {usIndices.map((idx) => (
            <IndexCard key={idx.symbol} index={idx} />
          ))}
        </div>
      </section>

      {/* Chart */}
      <IndexChart data={chartData} loading={chartData.length === 0} />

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
