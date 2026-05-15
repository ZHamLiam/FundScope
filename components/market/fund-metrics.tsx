import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { FundDetail } from '@/types';

export function FundMetrics({ fund }: { fund: FundDetail }) {
  const m = fund.metrics;
  const metrics = [
    { label: '夏普比率', value: m.sharpeRatio.toFixed(2), hint: '越高越好' },
    { label: '最大回撤', value: `${m.maxDrawdown.toFixed(1)}%`, hint: '越小越好', warn: m.maxDrawdown < -30 },
    { label: '年化波动率', value: `${m.volatility.toFixed(1)}%` },
    { label: '年化收益', value: `${m.annualReturn >= 0 ? '+' : ''}${m.annualReturn.toFixed(1)}%` },
  ];

  return (
    <Card>
      <CardHeader><CardTitle>核心指标</CardTitle></CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {metrics.map((m) => (
            <div key={m.label} className="text-center p-3 rounded-lg bg-muted/50">
              <div className="text-xs text-muted-foreground">{m.label}</div>
              <div className={`text-xl font-bold ${m.warn ? 'text-red-500' : ''}`}>{m.value}</div>
              {m.hint && <div className="text-xs text-muted-foreground">{m.hint}</div>}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
