import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { MarketIndex } from '@/types';

export function IndexCard({ index }: { index: MarketIndex }) {
  const isPositive = index.changePercent >= 0;
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {index.region === 'cn' ? '🇨🇳' : '🇺🇸'} {index.name}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tabular-nums">
          {index.price.toLocaleString()}
        </div>
        <div className={`text-sm mt-1 tabular-nums ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
          {isPositive ? '+' : ''}{index.change.toFixed(2)} ({isPositive ? '+' : ''}{index.changePercent.toFixed(2)}%)
        </div>
        <div className="text-xs text-muted-foreground mt-1">{index.currency}</div>
      </CardContent>
    </Card>
  );
}
