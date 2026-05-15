'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface LineConfig {
  dataKey: string;
  stroke: string;
  name: string;
}

interface Props {
  title: string;
  data: { date: string; [key: string]: number | string }[];
  lines: LineConfig[];
  loading?: boolean;
}

function formatNumber(n: number): string {
  if (n >= 10000) return (n / 10000).toFixed(2) + '万';
  if (n >= 1000) return n.toLocaleString();
  return n.toString();
}

export function IndexChart({ title, data, lines, loading }: Props) {
  if (loading) return <Skeleton className="h-[300px] w-full" />;

  return (
    <Card>
      <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="date" className="text-xs" tickFormatter={(d: string) => d.slice(5)} />
            <YAxis className="text-xs" tickFormatter={formatNumber} width={60} />
            <Tooltip formatter={(value: unknown) => [(value as number).toFixed(2)]} />
            <Legend />
            {lines.map((line) => (
              <Line
                key={line.dataKey}
                type="monotone"
                dataKey={line.dataKey}
                stroke={line.stroke}
                name={line.name}
                dot={false}
                strokeWidth={2}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
