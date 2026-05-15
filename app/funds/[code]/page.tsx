import { NavChart } from '@/components/charts/nav-chart';
import { FundMetrics } from '@/components/market/fund-metrics';
import { HoldingsTable } from '@/components/market/holdings-table';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import type { FundDetail } from '@/types';

async function getFund(code: string): Promise<FundDetail | null> {
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000';
  const res = await fetch(`${base}/api/funds/${code}`, { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
}

export default async function FundDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const fund = await getFund(code);

  if (!fund) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold">基金未找到</h1>
        <p className="text-muted-foreground mt-2">Code: {code}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">{fund.name}</h1>
          <Badge variant="outline">{fund.type}</Badge>
        </div>
        <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
          <span>代码: {fund.code}</span>
          <span>经理: {fund.fundManager}</span>
          <span>公司: {fund.company}</span>
          <span>成立: {fund.establishedDate}</span>
        </div>
        <div className="flex items-baseline gap-3 mt-4">
          <span className="text-3xl font-bold tabular-nums">{fund.nav.toFixed(4)}</span>
          <span className="text-muted-foreground">单位净值</span>
          <span className="text-muted-foreground">|</span>
          <span>规模: {(fund.totalAssets / 100000000).toFixed(1)}亿</span>
        </div>
      </div>

      <Separator />

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <NavChart data={fund.navHistory} />
        </div>
        <div>
          <FundMetrics fund={fund} />
        </div>
      </div>

      <HoldingsTable holdings={fund.topHoldings} />
    </div>
  );
}
