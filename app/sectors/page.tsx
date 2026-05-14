'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SectorFundList } from '@/components/market/sector-fund-list';
import { useRouter } from 'next/navigation';
import type { Sector, SectorFund } from '@/types';

export default function SectorsPage() {
  const router = useRouter();
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [funds, setFunds] = useState<SectorFund[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/sectors').then((r) => r.json()).then(setSectors);
  }, []);

  useEffect(() => {
    if (!selected) { setFunds([]); return; }
    setLoading(true);
    fetch(`/api/sectors/${selected}/funds`)
      .then((r) => r.json())
      .then((data) => { setFunds(data); setLoading(false); });
  }, [selected]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">板块分析</h1>
        <p className="text-muted-foreground mt-1">选择板块，查看关联基金并生成 AI 分析报告</p>
      </div>

      {/* Sector tabs */}
      <div className="flex flex-wrap gap-2">
        {sectors.map((s) => (
          <Button
            key={s.id}
            variant={selected === s.id ? 'default' : 'outline'}
            onClick={() => setSelected(s.id)}
          >
            {s.name}
          </Button>
        ))}
      </div>

      {/* Selected sector info */}
      {selected && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {sectors.find((s) => s.id === selected)?.name} 板块
              <Badge variant="secondary">{funds.length} 只基金</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <SectorFundList funds={funds} loading={loading} />
            <Button
              className="w-full"
              size="lg"
              disabled={funds.length === 0}
              onClick={() => router.push(`/sectors/${selected}/report`)}
            >
              🤖 生成 AI 分析报告
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
