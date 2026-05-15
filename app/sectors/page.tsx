'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SectorFundList } from '@/components/market/sector-fund-list';
import { FundDetailModal } from '@/components/market/fund-detail-modal';
import { IndexChart } from '@/components/charts/index-chart';
import { useRouter } from 'next/navigation';
import type { Sector, SectorFund } from '@/types';

interface ChartData {
  sector: { name: string; symbol: string; price: number; changePercent: number };
  refIndex: { name: string; price: number };
}

const CHART_COLORS = ['#3b82f6', '#6b7280'];

export default function SectorsPage() {
  const router = useRouter();
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [funds, setFunds] = useState<SectorFund[]>([]);
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [modalCode, setModalCode] = useState<string | null>(null);
  const [modalName, setModalName] = useState('');

  useEffect(() => {
    fetch('/api/sectors').then((r) => r.json()).then(setSectors);
  }, []);

  useEffect(() => {
    if (!selected) {
      setFunds([]);
      setChartData(null);
      return;
    }
    setLoading(true);
    setChartData(null);
    Promise.all([
      fetch(`/api/sectors/${selected}/funds`).then((r) => r.json()),
      fetch(`/api/sectors/${selected}/chart`).then((r) => r.json()),
    ])
      .then(([fundsData, chart]) => {
        setFunds(fundsData);
        if (!chart.error) setChartData(chart);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [selected]);

  const selectedSector = sectors.find((s) => s.id === selected);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">板块分析</h1>
        <p className="text-muted-foreground mt-1">选择板块，查看关联基金与走势对比</p>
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
            {s.changePercent !== 0 && (
              <span className={`ml-1.5 text-xs ${s.changePercent >= 0 ? 'text-green-300' : 'text-red-300'}`}>
                {s.changePercent >= 0 ? '+' : ''}{s.changePercent.toFixed(2)}%
              </span>
            )}
          </Button>
        ))}
      </div>

      {/* Comparison chart */}
      {selected && chartData && (
        <IndexChart
          title={`${selectedSector?.name ?? ''} vs ${chartData.refIndex.name} 走势对比`}
          normalized
          lines={[
            {
              dataKey: chartData.sector.name,
              stroke: CHART_COLORS[0],
              name: chartData.sector.name,
              price: chartData.sector.price,
            },
            {
              dataKey: chartData.refIndex.name,
              stroke: CHART_COLORS[1],
              name: chartData.refIndex.name,
              price: chartData.refIndex.price,
            },
          ]}
        />
      )}

      {/* Selected sector info */}
      {selected && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {selectedSector?.name} 板块
              <Badge variant="secondary">{funds.length} 只基金</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <SectorFundList
              funds={funds}
              loading={loading}
              onSelect={(code, name) => { setModalCode(code); setModalName(name); }}
            />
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

      {/* Fund detail modal */}
      {modalCode && (
        <FundDetailModal
          code={modalCode}
          name={modalName}
          open={!!modalCode}
          onClose={() => setModalCode(null)}
        />
      )}
    </div>
  );
}
