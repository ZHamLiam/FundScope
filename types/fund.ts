import type { HistoricalDataPoint } from './market';

export interface FundDetail {
  code: string;
  name: string;
  type: string;
  nav: number;
  changePercent: number;
  accumulatedNav: number;
  totalAssets: number;
  setupDate: string;
  fundManager: string;
  holdings: Holding[];
  metrics: FundMetrics;
  navHistory: NavPoint[];
}

export interface FundMetrics {
  annualReturn: number;
  sharpeRatio: number;
  maxDrawdown: number;
  volatility: number;
}

export interface Holding {
  name: string;
  code: string;
  percent: number;
}

export interface NavPoint extends HistoricalDataPoint {}
