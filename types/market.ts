export interface MarketIndex {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  currency: string;
  region: 'cn' | 'us';
  updatedAt: string;
}

export interface HistoricalDataPoint {
  date: string;
  value: number;
}

export interface MarketHistory {
  symbol: string;
  data: HistoricalDataPoint[];
}
