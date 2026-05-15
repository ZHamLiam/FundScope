import Link from 'next/link';
import { IndexCard } from '@/components/market/index-card';
import { IndexChart } from '@/components/charts/index-chart';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { fetchSectors } from '@/lib/data/sectors';
import { getCachedIndices } from '@/lib/data';
import type { MarketIndex, Sector } from '@/types';

const CHART_COLORS = ['#ef4444', '#f97316', '#3b82f6', '#8b5cf6'];

export default async function HomePage() {
  // All data fetches share the same cache layer — no duplicate Sina calls
  const [cnIndices, usIndices, sectors] = await Promise.all([
    getCachedIndices('cn').catch(() => [] as MarketIndex[]),
    getCachedIndices('us').catch(() => [] as MarketIndex[]),
    fetchSectors().catch(() => [] as Sector[]),
  ]);

  // Top 10 sectors by trading volume for hot section
  const hotSectors = [...sectors]
    .sort((a, b) => b.volume - a.volume)
    .slice(0, 10);

  const cnFailed = cnIndices.length === 0;
  const usFailed = usIndices.length === 0;

  const cnData = cnFailed
    ? [
        { symbol: '000001.SS', name: '上证指数', price: 3470, change: 0, changePercent: 0, currency: 'CNY', region: 'cn' as const, updatedAt: new Date().toISOString() },
        { symbol: '399001.SZ', name: '深证成指', price: 11300, change: 0, changePercent: 0, currency: 'CNY', region: 'cn' as const, updatedAt: new Date().toISOString() },
        { symbol: '000688.SS', name: '科创50', price: 1050, change: 0, changePercent: 0, currency: 'CNY', region: 'cn' as const, updatedAt: new Date().toISOString() },
      ]
    : cnIndices;

  const usData = usFailed
    ? [
        { symbol: '^GSPC', name: '标普500', price: 5250, change: 0, changePercent: 0, currency: 'USD', region: 'us' as const, updatedAt: new Date().toISOString() },
        { symbol: '^IXIC', name: '纳斯达克', price: 16800, change: 0, changePercent: 0, currency: 'USD', region: 'us' as const, updatedAt: new Date().toISOString() },
        { symbol: '^DJI', name: '道琼斯', price: 39200, change: 0, changePercent: 0, currency: 'USD', region: 'us' as const, updatedAt: new Date().toISOString() },
      ]
    : usIndices;

  const cnLines = cnData.map((idx, i) => ({
    dataKey: idx.name,
    stroke: CHART_COLORS[i],
    name: idx.name,
    price: idx.price,
  }));
  const usLines = usData.map((idx, i) => ({
    dataKey: idx.name,
    stroke: CHART_COLORS[i],
    name: idx.name,
    price: idx.price,
  }));

  // Determine market status from data
  const cnStatus = cnData[0]?.change === 0 && cnData[0]?.changePercent === 0
    ? '未开盘' : cnFailed ? '模拟' : '实时';
  const usStatus = usData[0]?.change === 0 && usData[0]?.changePercent === 0
    ? '已收盘' : usFailed ? '模拟' : '实时';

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
          <Badge variant="outline" className="text-xs">{cnStatus}</Badge>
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
        lines={cnLines}
        loading={false}
      />
      {cnFailed && (
        <p className="text-xs text-muted-foreground text-center -mt-6">⚠ 实时数据暂不可用，显示模拟走势</p>
      )}

      {/* US Indices */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-lg font-semibold">🇺🇸 美股指数</h2>
          <Badge variant="outline" className="text-xs">{usStatus}</Badge>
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
        lines={usLines}
        loading={false}
      />
      {usFailed && (
        <p className="text-xs text-muted-foreground text-center -mt-6">⚠ 实时数据暂不可用，显示模拟走势</p>
      )}

      {/* Hot sectors + News placeholder */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>🔥 热门板块</span>
              <Link href="/sectors" className="text-xs font-normal text-muted-foreground hover:text-primary">
                查看全部 &rarr;
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {hotSectors.map((s) => (
              <Link key={s.id} href={`/sectors?selected=${s.id}`}>
                <Badge
                  variant="secondary"
                  className="text-sm px-3 py-1 cursor-pointer hover:bg-primary/20"
                >
                  {s.name}
                  <span className={`ml-1 ${s.changePercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {s.changePercent >= 0 ? '+' : ''}{s.changePercent.toFixed(2)}%
                  </span>
                </Badge>
              </Link>
            ))}
            {hotSectors.length === 0 && (
              <p className="text-sm text-muted-foreground">板块数据加载中...</p>
            )}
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
