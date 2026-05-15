'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { SectorFund } from '@/types';

interface Props {
  funds: SectorFund[];
  loading: boolean;
  onSelect?: (code: string, name: string) => void;
}

export function SectorFundList({ funds, loading, onSelect }: Props) {
  if (loading) return <Skeleton className="h-[200px] w-full" />;

  if (funds.length === 0) {
    return <p className="text-muted-foreground text-sm">暂无相关基金数据</p>;
  }

  return (
    <div className="space-y-2">
      {funds.map((f) => (
        <Card
          key={f.code}
          className="hover:bg-muted/50 transition-colors cursor-pointer"
          onClick={() => onSelect?.(f.code, f.name)}
        >
          <CardContent className="p-4 flex justify-between items-center">
            <div>
              <div className="font-medium">{f.name}</div>
              <div className="text-xs text-muted-foreground">{f.code} · {f.type} · {(f.totalAssets / 100000000).toFixed(1)}亿</div>
            </div>
            <div className={`text-right font-mono font-semibold ${f.changePercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {f.changePercent >= 0 ? '+' : ''}{f.changePercent.toFixed(2)}%
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
