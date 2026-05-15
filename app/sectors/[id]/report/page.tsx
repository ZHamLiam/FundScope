import { AnalysisReport } from '@/components/market/analysis-report';

const SECTOR_NAMES: Record<string, string> = {
  tech: '科技',
  finance: '金融',
  healthcare: '医药',
  energy: '新能源',
  consumer: '消费',
  semiconductor: '半导体',
  realestate: '地产',
  auto: '汽车',
  military: '军工',
  securities: '证券',
  liquor: '白酒',
  ai: '人工智能',
  bank: '银行',
  solar: '光伏',
  chinainternet: '中概互联',
  homeappliance: '家电',
  media: '传媒',
  agriculture: '农业',
  nev: '新能源车',
  computer: '计算机',
};

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sectorName = SECTOR_NAMES[id] ?? id;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">板块分析报告</h1>
        <p className="text-muted-foreground mt-1">{sectorName} · AI 深度分析</p>
      </div>
      <AnalysisReport sectorId={id} sectorName={sectorName} />
    </div>
  );
}
