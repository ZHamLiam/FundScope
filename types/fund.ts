import type { HistoricalDataPoint } from './market';

export interface FundDetail {
  code: string;
  name: string;
  type: string;
  nav: number;
  accNav: number;
  totalAssets: number;
  establishedDate: string;
  fundManager: string;
  company: string;
  sharpeRatio: number;
  maxDrawdown: number;
  volatility: number;
  totalReturn: number;
  topHoldings: Holding[];
  navHistory: NavPoint[];
}

export interface Holding {
  stockName: string;
  stockCode: string;
  percentage: number;
}

export interface NavPoint extends HistoricalDataPoint {}
