'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { HoldingsTable } from '@/components/market/holdings-table';
import { NavChart } from '@/components/charts/nav-chart';
import type { FundDetail } from '@/types';

interface Props {
  code: string;
  name: string;
  open: boolean;
  onClose: () => void;
}

export function FundDetailModal({ code, name, open, onClose }: Props) {
  const [fund, setFund] = useState<FundDetail | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !code) return;
    setFund(null);
    setLoading(true);
    fetch(`/api/funds/${code}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.error) setFund(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [code, open]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {name}
            {fund && <Badge variant="outline">{fund.type}</Badge>}
          </DialogTitle>
          <DialogDescription>代码: {code}</DialogDescription>
        </DialogHeader>

        {loading && (
          <div className="space-y-3">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-[200px] w-full" />
            <Skeleton className="h-[180px] w-full" />
          </div>
        )}

        {fund && (
          <div className="space-y-4">
            {/* NAV and change */}
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-bold tabular-nums">
                {fund.nav > 0 ? fund.nav.toFixed(4) : '--'}
              </span>
              <span className="text-muted-foreground text-sm">单位净值</span>
              <span className={`font-mono text-sm font-semibold ${fund.changePercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {fund.changePercent >= 0 ? '+' : ''}{fund.changePercent.toFixed(2)}%
              </span>
              {fund.totalAssets > 0 && (
                <>
                  <span className="text-muted-foreground">|</span>
                  <span className="text-sm text-muted-foreground">
                    规模: {(fund.totalAssets / 100000000).toFixed(1)}亿
                  </span>
                </>
              )}
            </div>

            {/* Mini NAV Chart */}
            {fund.navHistory.length > 0 && (
              <NavChart data={fund.navHistory} />
            )}

            {/* Metrics */}
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: '夏普比率', value: fund.metrics.sharpeRatio.toFixed(2) },
                { label: '最大回撤', value: `${fund.metrics.maxDrawdown.toFixed(1)}%`, warn: fund.metrics.maxDrawdown < -30 },
                { label: '年化波动', value: `${fund.metrics.volatility.toFixed(1)}%` },
                { label: '年化收益', value: `${fund.metrics.annualReturn >= 0 ? '+' : ''}${fund.metrics.annualReturn.toFixed(1)}%` },
              ].map((m) => (
                <div key={m.label} className="bg-muted/50 rounded-lg p-2">
                  <div className="text-xs text-muted-foreground">{m.label}</div>
                  <div className={`font-bold text-sm ${m.warn ? 'text-red-500' : ''}`}>{m.value}</div>
                </div>
              ))}
            </div>

            {/* Holdings */}
            {fund.holdings.length > 0 && <HoldingsTable holdings={fund.holdings} />}

            {/* Footer actions */}
            <div className="flex justify-between items-center pt-2 border-t">
              <span className="text-xs text-muted-foreground">
                经理: {fund.fundManager} · 成立: {fund.setupDate}
              </span>
              <Link
                href={`/funds/${code}`}
                className="text-sm text-primary hover:underline"
                onClick={onClose}
              >
                查看完整详情 →
              </Link>
            </div>
          </div>
        )}

        {!loading && !fund && (
          <p className="text-muted-foreground text-sm py-8 text-center">
            暂无该基金的详细数据
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
