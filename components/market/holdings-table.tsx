import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Holding } from '@/types';

export function HoldingsTable({ holdings }: { holdings: Holding[] }) {
  return (
    <Card>
      <CardHeader><CardTitle>前十大持仓</CardTitle></CardHeader>
      <CardContent>
        <div className="space-y-2">
          {holdings.map((h, i) => (
            <div key={h.stockCode} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground w-5">{i + 1}</span>
                <span>{h.stockName}</span>
                <span className="text-xs text-muted-foreground">{h.stockCode}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${h.percentage * 10}%` }} />
                </div>
                <span className="font-mono text-xs w-12 text-right">{h.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
