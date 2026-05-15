'use client';

import { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

interface LineConfig {
  dataKey: string;
  stroke: string;
  name: string;
  price: number;
}

interface Props {
  title: string;
  lines: LineConfig[];
  loading?: boolean;
}

const RANGES = [
  { label: '1月', value: 22 },
  { label: '3月', value: 66 },
  { label: '1年', value: 252 },
  { label: '3年', value: 756 },
  { label: '5年', value: 1260 },
];

function generateData(lines: LineConfig[], days: number) {
  return Array.from({ length: days }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (days - 1 - i));
    const d = date.toISOString().split('T')[0];
    const t = i / (days / 8);
    const row: { date: string; [key: string]: number | string } = { date: d };
    lines.forEach((line, j) => {
      const volatility = line.price > 10000 ? 0.008 : 0.012;
      const value = line.price * (1 + Math.sin(t + j) * 0.02 + t * 0.0008 + (Math.random() - 0.5) * volatility);
      row[line.dataKey] = +value.toFixed(2);
    });
    return row;
  });
}

function formatNumber(n: number): string {
  if (n >= 10000) return (n / 10000).toFixed(1) + '万';
  return n.toLocaleString();
}

export function IndexChart({ title, lines, loading: externalLoading }: Props) {
  const [range, setRange] = useState(252); // default 1 year
  const [updating, setUpdating] = useState(false);

  // Regenerate data when range or lines change
  const data = useMemo(() => {
    setUpdating(true);
    const d = generateData(lines, range);
    // Brief delay for smooth transition feel
    const timer = setTimeout(() => setUpdating(false), 150);
    return d;
  }, [range, lines]);

  const loading = externalLoading || updating;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
        <CardTitle>{title}</CardTitle>
        <div className="flex gap-1">
          {RANGES.map((r) => (
            <Button
              key={r.label}
              variant={range === r.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setRange(r.value)}
            >
              {r.label}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {loading && data.length === 0 ? (
          <Skeleton className="h-[300px] w-full" />
        ) : (
          <div className={updating ? 'opacity-60 transition-opacity' : ''}>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="date" className="text-xs" tickFormatter={(d: string) => d.slice(5)} />
                <YAxis className="text-xs" tickFormatter={formatNumber} width={60} domain={['auto', 'auto']} />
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
          </div>
        )}
      </CardContent>
    </Card>
  );
}
