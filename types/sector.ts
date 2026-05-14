export interface Sector {
  id: string;
  name: string;
  nameEn: string;
  changePercent: number;
  fundCount: number;
}

export interface SectorFund {
  code: string;
  name: string;
  type: string;
  nav: number;
  changePercent: number;
  totalAssets: number;
}
