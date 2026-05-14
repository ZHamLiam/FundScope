'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface Props {
  data: { date: string; [key: string]: number | string }[];
  loading?: boolean;
}

export function IndexChart({ data, loading }: Props) {
  if (loading) return <Skeleton className="h-[300px] w-full" />;

  return (
    <Card>
      <CardHeader><CardTitle>指数走势对比</CardTitle></CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="date" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="上证指数" stroke="#ef4444" dot={false} />
            <Line type="monotone" dataKey="深证成指" stroke="#f97316" dot={false} />
            <Line type="monotone" dataKey="标普500" stroke="#3b82f6" dot={false} />
            <Line type="monotone" dataKey="纳斯达克" stroke="#8b5cf6" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
