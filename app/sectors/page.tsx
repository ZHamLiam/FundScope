'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { SectorFundList } from '@/components/market/sector-fund-list';
import { FundDetailModal } from '@/components/market/fund-detail-modal';
import { IndexChart } from '@/components/charts/index-chart';
import type { Sector, SectorFund } from '@/types';

interface ChartData {
  sector: { name: string; symbol: string; price: number; changePercent: number };
  refIndex: { name: string; price: number };
}

const CHART_COLORS = ['#3b82f6', '#6b7280'];

type SortKey = 'volume' | 'changePercent' | 'name';

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'volume', label: '成交量' },
  { key: 'changePercent', label: '涨跌幅' },
  { key: 'name', label: '名称' },
];

const CATEGORIES: { key: string; label: string; ids: string[] }[] = [
  { key: 'all', label: '全部', ids: [] },
  { key: 'tech', label: '科技', ids: ['tech', 'semiconductor', 'ai', 'computer'] },
  { key: 'finance', label: '金融', ids: ['finance', 'bank', 'securities'] },
  { key: 'consumer', label: '消费', ids: ['consumer', 'liquor', 'homeappliance'] },
  { key: 'energy', label: '新能源', ids: ['energy', 'solar', 'nev'] },
  { key: 'cyclical', label: '周期', ids: ['military', 'auto', 'agriculture', 'realestate'] },
  { key: 'internet', label: '中概互联', ids: ['chinainternet', 'media'] },
  { key: 'healthcare', label: '医药', ids: ['healthcare'] },
];

function formatVolume(v: number): string {
  if (v >= 1e8) return (v / 1e8).toFixed(1) + '亿';
  if (v >= 1e4) return (v / 1e4).toFixed(0) + '万';
  return v.toLocaleString();
}

function SectorsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [sectors, setSectors] = useState<Sector[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [funds, setFunds] = useState<SectorFund[]>([]);
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [modalCode, setModalCode] = useState<string | null>(null);
  const [modalName, setModalName] = useState('');

  // Sort, filter, search state
  const [sortBy, setSortBy] = useState<SortKey>('volume');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');

  // Pre-select from URL param
  useEffect(() => {
    const param = searchParams.get('selected');
    if (param) setSelected(param);
  }, [searchParams]);

  // Load sectors
  useEffect(() => {
    fetch('/api/sectors').then((r) => r.json()).then(setSectors);
  }, []);

  // Load funds & chart when sector selected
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

  // Compute filtered & sorted sectors
  const displayedSectors = useMemo(() => {
    let result = [...sectors];

    // Category filter
    if (category !== 'all') {
      const catDef = CATEGORIES.find((c) => c.key === category);
      if (catDef && catDef.ids.length > 0) {
        const idSet = new Set(catDef.ids);
        result = result.filter((s) => idSet.has(s.id));
      }
    }

    // Search filter
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (s) => s.name.includes(q) || s.nameEn.toLowerCase().includes(q) || s.id.includes(q)
      );
    }

    // Sort
    if (sortBy === 'volume') {
      result.sort((a, b) => b.volume - a.volume);
    } else if (sortBy === 'changePercent') {
      result.sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));
    } else {
      result.sort((a, b) => a.name.localeCompare(b.name, 'zh'));
    }

    return result;
  }, [sectors, sortBy, category, search]);

  const selectedSector = sectors.find((s) => s.id === selected);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">板块分析</h1>
        <p className="text-muted-foreground mt-1">
          覆盖 {sectors.length} 个行业板块，选择板块查看关联基金与走势对比
        </p>
      </div>

      {/* Toolbar: search, category tabs, sort */}
      <div className="flex flex-col gap-3">
        {/* Search + Sort */}
        <div className="flex items-center gap-3">
          <Input
            placeholder="搜索板块..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
          <div className="flex items-center gap-1.5 ml-auto">
            <span className="text-xs text-muted-foreground">排序:</span>
            {SORT_OPTIONS.map((opt) => (
              <Button
                key={opt.key}
                variant={sortBy === opt.key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSortBy(opt.key)}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <Button
              key={cat.key}
              variant={category === cat.key ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCategory(cat.key)}
            >
              {cat.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Sector cards grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {displayedSectors.map((s) => (
          <Card
            key={s.id}
            className={`cursor-pointer transition-colors hover:border-primary/50 ${
              selected === s.id ? 'border-primary ring-2 ring-primary/20' : ''
            }`}
            onClick={() => setSelected(s.id)}
          >
            <CardContent className="p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-sm">{s.name}</span>
                <span className="text-[10px] text-muted-foreground">{s.nameEn}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-lg font-bold ${s.changePercent >= 0 ? 'text-red-500' : 'text-green-500'}`}>
                  {s.changePercent >= 0 ? '+' : ''}{s.changePercent.toFixed(2)}%
                </span>
                <span className="text-[10px] text-muted-foreground">
                  量 {formatVolume(s.volume)}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
        {displayedSectors.length === 0 && (
          <div className="col-span-full text-center py-8 text-muted-foreground">
            {sectors.length === 0 ? '板块数据加载中...' : '无匹配板块'}
          </div>
        )}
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

      {/* Selected sector detail */}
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

export default function SectorsPage() {
  return (
    <Suspense fallback={<div className="py-8 text-center text-muted-foreground">加载中...</div>}>
      <SectorsContent />
    </Suspense>
  );
}
