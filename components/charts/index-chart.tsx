'use client';

import { useMemo, useState } from 'react';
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
  normalized?: boolean;
}

const RANGES = [
  { label: '1月', value: 22 },
  { label: '3月', value: 66 },
  { label: '1年', value: 252 },
  { label: '3年', value: 756 },
  { label: '5年', value: 1260 },
];

// Deterministic pseudo-random based on a seed (mulberry32)
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateData(lines: LineConfig[], days: number, normalized?: boolean) {
  if (lines.length === 0) return [];

  // Build a deterministic seed from prices so data is stable across renders
  const seed = lines.reduce((s, l, i) => s + Math.round(l.price * 100) * (i + 1), days);
  const rand = mulberry32(seed);

  const rawData = Array.from({ length: days }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (days - 1 - i));
    const d = date.toISOString().split('T')[0];
    const t = i / Math.max(days - 1, 1);
    const row: { date: string; [key: string]: number | string } = { date: d };
    lines.forEach((line, j) => {
      // Generate a deterministic walk: trend + sine wave + small noise
      const trend = t * (rand() - 0.48) * 0.15;
      const wave = Math.sin(t * Math.PI * 2 + j * 1.5) * 0.03;
      const noise = (rand() - 0.5) * 0.01;
      const value = line.price * (1 + trend + wave + noise);
      row['_raw_' + line.dataKey] = value;
    });
    return row;
  });

  if (!normalized) {
    return rawData.map((row) => {
      const out: { date: string; [key: string]: number | string } = { date: row.date as string };
      lines.forEach((line) => {
        out[line.dataKey] = +(row['_raw_' + line.dataKey] as number).toFixed(2);
      });
      return out;
    });
  }

  // Normalized: percentage change from day 0
  const bases: Record<string, number> = {};
  lines.forEach((line) => {
    bases[line.dataKey] = rawData[0]?.['_raw_' + line.dataKey] as number;
  });

  return rawData.map((row) => {
    const out: { date: string; [key: string]: number | string } = { date: row.date as string };
    lines.forEach((line) => {
      const base = bases[line.dataKey];
      const raw = row['_raw_' + line.dataKey] as number;
      out[line.dataKey] = base ? +(((raw - base) / base) * 100).toFixed(2) : 0;
    });
    return out;
  });
}

function formatNumber(n: number): string {
  if (n >= 10000) return (n / 10000).toFixed(1) + '万';
  return n.toLocaleString();
}

export function IndexChart({ title, lines, loading: externalLoading, normalized }: Props) {
  const [range, setRange] = useState(252);

  const data = useMemo(
    () => generateData(lines, range, normalized),
    [range, lines, normalized],
  );

  if (!externalLoading && lines.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">暂无数据</p>
        </CardContent>
      </Card>
    );
  }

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
        {externalLoading ? (
          <Skeleton className="h-[300px] w-full" />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="date" className="text-xs" tickFormatter={(d: string) => d.slice(5)} />
              <YAxis
                className="text-xs"
                tickFormatter={normalized ? (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%` : formatNumber}
                width={normalized ? 70 : 60}
                domain={['auto', 'auto']}
              />
              <Tooltip
                formatter={(value: unknown) =>
                  normalized
                    ? [`${(value as number) >= 0 ? '+' : ''}${(value as number).toFixed(2)}%`]
                    : [(value as number).toFixed(2)]
                }
              />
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
        )}
      </CardContent>
    </Card>
  );
}
