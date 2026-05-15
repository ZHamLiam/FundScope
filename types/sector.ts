export interface Sector {
  id: string;
  name: string;
  nameEn: string;
  changePercent: number;
  fundCount: number;
  volume: number;  // trading volume in lots (手)
}

export interface SectorFund {
  code: string;
  name: string;
  type: string;
  nav: number;
  changePercent: number;
  totalAssets: number;
}
