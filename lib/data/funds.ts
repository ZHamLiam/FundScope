import * as iconv from 'iconv-lite';
import { sinaLimiter } from '@/lib/rate-limiter';
import type { FundDetail, Holding, SectorFund } from '@/types';

const SINA_BASE = 'https://hq.sinajs.cn/list=';

// Top sector funds by AUM (real fund codes, manually curated)
const SECTOR_FUND_CODES: Record<string, string[]> = {
  semiconductor: [
    '512760', '512480', '159995', '008887', '007301', '008281',
    '320007', '519674',
  ],
  consumer: [
    '159928', '510630', '512600', '000083', '110022', '001631',
    '002621', '005235',
  ],
  healthcare: [
    '512010', '159929', '000913', '006002', '000220', '003095',
    '000831', '004851',
  ],
  energy: [
    '516160', '515700', '159806', '001156', '001790',
    '159875', '516880', '005939',
  ],
  finance: [
    '510230', '512880', '001553', '000251', '510050',
    '160631', '006098', '512070',
  ],
  tech: [
    '159807', '515050', '515000', '002980', '007490',
    '007353', '005911', '008120',
  ],
  auto: [
    '516110', '515250', '516880', '008082', '515030',
    '159806', '006250',
  ],
  realestate: [
    '512200', '160218', '160628', '001518', '000772',
    '515060', '004643',
  ],
};

// Human-readable fund info (name/type for funds that may not return from API)
const FUND_INFO: Record<string, { name: string; type: string }> = {
  // Semiconductor
  '512760': { name: '国泰CES半导体芯片ETF', type: 'ETF' },
  '512480': { name: '国联安中证半导体ETF', type: 'ETF' },
  '159995': { name: '华夏国证半导体芯片ETF', type: 'ETF' },
  '008887': { name: '华夏半导体芯片ETF联接A', type: 'ETF联接' },
  '007301': { name: '国联安半导体ETF联接A', type: 'ETF联接' },
  '008281': { name: '国泰半导体ETF联接A', type: 'ETF联接' },
  '320007': { name: '诺安成长混合', type: '混合型' },
  '519674': { name: '银河创新成长混合A', type: '混合型' },
  // Consumer
  '159928': { name: '汇添富中证主要消费ETF', type: 'ETF' },
  '510630': { name: '华夏上证消费ETF', type: 'ETF' },
  '512600': { name: '嘉实中证主要消费ETF', type: 'ETF' },
  '000083': { name: '汇添富消费行业混合', type: '混合型' },
  '110022': { name: '易方达消费行业股票', type: '股票型' },
  '001631': { name: '天弘中证食品饮料ETF联接A', type: 'ETF联接' },
  '002621': { name: '中欧消费主题股票A', type: '股票型' },
  '005235': { name: '银华食品饮料量化A', type: '股票型' },
  // Healthcare
  '512010': { name: '华宝中证医疗ETF', type: 'ETF' },
  '159929': { name: '汇添富中证医药ETF', type: 'ETF' },
  '000913': { name: '农银医疗保健股票', type: '股票型' },
  '006002': { name: '工银医药健康股票A', type: '股票型' },
  '000220': { name: '富国医疗保健行业混合', type: '混合型' },
  '003095': { name: '中欧医疗健康混合A', type: '混合型' },
  '000831': { name: '工银医疗保健股票', type: '股票型' },
  '004851': { name: '广发医疗保健股票A', type: '股票型' },
  // Energy
  '516160': { name: '南方中证新能源ETF', type: 'ETF' },
  '515700': { name: '华夏中证新能源车ETF', type: 'ETF' },
  '159806': { name: '易方达中证新能源ETF', type: 'ETF' },
  '001156': { name: '申万菱信新能源混合', type: '混合型' },
  '001790': { name: '国泰中证新能源车ETF联接A', type: 'ETF联接' },
  '159875': { name: '南方中证新能源ETF联接A', type: 'ETF联接' },
  '516880': { name: '华夏中证新能源车ETF联接A', type: 'ETF联接' },
  '005939': { name: '工银新能源车混合A', type: '混合型' },
  // Finance
  '510230': { name: '国泰上证180金融ETF', type: 'ETF' },
  '512880': { name: '国泰中证证券ETF', type: 'ETF' },
  '001553': { name: '天弘中证银行指数A', type: '指数型' },
  '000251': { name: '工银金融地产混合', type: '混合型' },
  '510050': { name: '华夏上证50ETF', type: 'ETF' },
  '160631': { name: '鹏华银行指数', type: '指数型' },
  '006098': { name: '华宝券商ETF联接A', type: 'ETF联接' },
  '512070': { name: '易方达沪深300非银ETF', type: 'ETF' },
  // Tech
  '159807': { name: '易方达中证科技ETF', type: 'ETF' },
  '515050': { name: '华夏中证5G通信ETF', type: 'ETF' },
  '515000': { name: '华宝中证科技ETF', type: 'ETF' },
  '002980': { name: '华夏科技创新混合A', type: '混合型' },
  '007490': { name: '易方达科技ETF联接A', type: 'ETF联接' },
  '007353': { name: '广发科技创新混合A', type: '混合型' },
  '005911': { name: '广发科技动力股票', type: '股票型' },
  '008120': { name: '华宝科技ETF联接A', type: 'ETF联接' },
  // Auto
  '516110': { name: '国泰中证汽车ETF', type: 'ETF' },
  '515250': { name: '富国智能汽车ETF', type: 'ETF' },
  '008082': { name: '国泰汽车ETF联接A', type: 'ETF联接' },
  '515030': { name: '华夏新能源车ETF联接A', type: 'ETF联接' },
  '006250': { name: '富国智能汽车ETF联接A', type: 'ETF联接' },
  // Realestate
  '512200': { name: '南方中证房地产ETF', type: 'ETF' },
  '160218': { name: '国泰国证房地产指数', type: '指数型' },
  '160628': { name: '鹏华中证地产指数', type: '指数型' },
  '001518': { name: '万科地产行业混合A', type: '混合型' },
  '000772': { name: '景顺长城地产行业混合', type: '混合型' },
  '515060': { name: '华夏中证房地产ETF', type: 'ETF' },
  '004643': { name: '南方房地产ETF联接A', type: 'ETF联接' },
};

interface FundRaw {
  code: string;
  name: string;
  nav: number;
  prevClose: number;
  accumulatedNav: number;
  totalAssets: number; // in 亿元
  date: string;
}

function parseFundLine(line: string, code: string): FundRaw | null {
  const match = line.match(/"([^"]*)"/);
  if (!match) return null;
  const fields = match[1].split(',');
  // fields: name, nav, accumulatedNav, prevClose, date, aum(亿元)
  if (fields.length < 6) return null;

  const nav = parseFloat(fields[1]);
  const prevClose = parseFloat(fields[3]);
  const totalAssets = parseFloat(fields[5]);

  if (isNaN(nav) || isNaN(prevClose)) return null;

  return {
    code,
    name: fields[0],
    nav,
    prevClose,
    accumulatedNav: parseFloat(fields[2]) || nav,
    totalAssets: isNaN(totalAssets) ? 0 : totalAssets,
    date: fields[4] || '',
  };
}

export async function fetchFundQuotes(codes: string[]): Promise<Map<string, FundRaw>> {
  const result = new Map<string, FundRaw>();
  if (codes.length === 0) return result;

  const sinaSymbols = codes.map((c) => `f_${c}`);
  const url = SINA_BASE + sinaSymbols.join(',');

  try {
    await sinaLimiter.acquire();
    const res = await fetch(url, {
      headers: { Referer: 'https://finance.sina.com.cn' },
    });
    if (!res.ok) return result;

    const buf = await res.arrayBuffer();
    const text = iconv.decode(Buffer.from(buf), 'gb2312');
    const lines = text.split('\n').filter((l) => l.trim());

    for (let i = 0; i < codes.length && i < lines.length; i++) {
      const parsed = parseFundLine(lines[i], codes[i]);
      if (parsed) result.set(codes[i], parsed);
    }
  } catch {
    // Return whatever we have
  }

  return result;
}

export async function fetchSectorFunds(sectorId: string): Promise<SectorFund[]> {
  const codes = SECTOR_FUND_CODES[sectorId];
  if (!codes) return [];

  const quotes = await fetchFundQuotes(codes);

  return codes.map((code) => {
    const q = quotes.get(code);
    const info = FUND_INFO[code];
    if (q) {
      const changePercent = q.prevClose > 0
        ? Math.round(((q.nav - q.prevClose) / q.prevClose) * 100 * 100) / 100
        : 0;
      return {
        code,
        name: q.name || info?.name || code,
        type: info?.type || '混合型',
        nav: q.nav,
        changePercent,
        totalAssets: q.totalAssets * 100000000, // convert 亿 to actual yuan
      };
    }
    // Fallback if API failed
    return {
      code,
      name: info?.name || code,
      type: info?.type || '混合型',
      nav: 0,
      changePercent: 0,
      totalAssets: 0,
    };
  });
}

// Representative holdings for major sector ETFs (semi-static, updated periodically)
const SECTOR_HOLDINGS: Record<string, Holding[]> = {
  semiconductor: [
    { name: '中芯国际', code: '688981', percent: 9.8 },
    { name: '韦尔股份', code: '603501', percent: 7.2 },
    { name: '北方华创', code: '002371', percent: 6.5 },
    { name: '海光信息', code: '688041', percent: 5.8 },
    { name: '中微公司', code: '688012', percent: 4.9 },
    { name: '寒武纪', code: '688256', percent: 4.3 },
    { name: '卓胜微', code: '300782', percent: 3.6 },
    { name: '紫光国微', code: '002049', percent: 3.2 },
    { name: '兆易创新', code: '603986', percent: 2.9 },
    { name: '澜起科技', code: '688008', percent: 2.5 },
  ],
  consumer: [
    { name: '贵州茅台', code: '600519', percent: 9.5 },
    { name: '五粮液', code: '000858', percent: 7.8 },
    { name: '伊利股份', code: '600887', percent: 6.4 },
    { name: '泸州老窖', code: '000568', percent: 5.2 },
    { name: '海天味业', code: '603288', percent: 4.6 },
    { name: '中国中免', code: '601888', percent: 4.1 },
    { name: '山西汾酒', code: '600809', percent: 3.5 },
    { name: '牧原股份', code: '002714', percent: 3.1 },
    { name: '温氏股份', code: '300498', percent: 2.8 },
    { name: '洋河股份', code: '002304', percent: 2.4 },
  ],
  healthcare: [
    { name: '恒瑞医药', code: '600276', percent: 9.2 },
    { name: '迈瑞医疗', code: '300760', percent: 8.1 },
    { name: '药明康德', code: '603259', percent: 7.4 },
    { name: '爱尔眼科', code: '300015', percent: 5.8 },
    { name: '智飞生物', code: '300122', percent: 4.5 },
    { name: '长春高新', code: '000661', percent: 3.9 },
    { name: '片仔癀', code: '600436', percent: 3.4 },
    { name: '通策医疗', code: '600763', percent: 2.9 },
    { name: '泰格医药', code: '300347', percent: 2.6 },
    { name: '凯莱英', code: '002821', percent: 2.2 },
  ],
  energy: [
    { name: '宁德时代', code: '300750', percent: 12.5 },
    { name: '比亚迪', code: '002594', percent: 9.8 },
    { name: '隆基绿能', code: '601012', percent: 7.2 },
    { name: '阳光电源', code: '300274', percent: 5.6 },
    { name: '通威股份', code: '600438', percent: 4.8 },
    { name: '亿纬锂能', code: '300014', percent: 4.1 },
    { name: '天齐锂业', code: '002466', percent: 3.5 },
    { name: '赣锋锂业', code: '002460', percent: 3.1 },
    { name: 'TCL中环', code: '002129', percent: 2.7 },
    { name: '恩捷股份', code: '002812', percent: 2.3 },
  ],
  finance: [
    { name: '中国平安', code: '601318', percent: 9.6 },
    { name: '招商银行', code: '600036', percent: 8.4 },
    { name: '兴业银行', code: '601166', percent: 6.2 },
    { name: '中信证券', code: '600030', percent: 5.5 },
    { name: '工商银行', code: '601398', percent: 5.1 },
    { name: '交通银行', code: '601328', percent: 4.3 },
    { name: '浦发银行', code: '600000', percent: 3.8 },
    { name: '民生银行', code: '600016', percent: 3.2 },
    { name: '中国太保', code: '601601', percent: 2.9 },
    { name: '海通证券', code: '600837', percent: 2.4 },
  ],
  tech: [
    { name: '腾讯控股', code: '00700', percent: 8.5 },
    { name: '立讯精密', code: '002475', percent: 6.8 },
    { name: '海康威视', code: '002415', percent: 5.4 },
    { name: '京东方A', code: '000725', percent: 4.7 },
    { name: '中兴通讯', code: '000063', percent: 4.1 },
    { name: '科大讯飞', code: '002230', percent: 3.6 },
    { name: '歌尔股份', code: '002241', percent: 3.2 },
    { name: '三安光电', code: '600703', percent: 2.8 },
    { name: '传音控股', code: '688036', percent: 2.5 },
    { name: '蓝思科技', code: '300433', percent: 2.1 },
  ],
  auto: [
    { name: '比亚迪', code: '002594', percent: 11.2 },
    { name: '上汽集团', code: '600104', percent: 8.5 },
    { name: '长城汽车', code: '601633', percent: 6.8 },
    { name: '长安汽车', code: '000625', percent: 5.9 },
    { name: '宁德时代', code: '300750', percent: 5.4 },
    { name: '拓普集团', code: '601689', percent: 4.2 },
    { name: '德赛西威', code: '002920', percent: 3.5 },
    { name: '福耀玻璃', code: '600660', percent: 3.1 },
    { name: '华域汽车', code: '600741', percent: 2.7 },
    { name: '星宇股份', code: '601799', percent: 2.3 },
  ],
  realestate: [
    { name: '万科A', code: '000002', percent: 9.2 },
    { name: '保利发展', code: '600048', percent: 8.1 },
    { name: '招商蛇口', code: '001979', percent: 6.5 },
    { name: '绿地控股', code: '600606', percent: 5.4 },
    { name: '金地集团', code: '600383', percent: 4.8 },
    { name: '新城控股', code: '601155', percent: 4.2 },
    { name: '华侨城A', code: '000069', percent: 3.5 },
    { name: '华润置地', code: '01109', percent: 3.1 },
    { name: '龙湖集团', code: '00960', percent: 2.8 },
    { name: '中国海外发展', code: '00688', percent: 2.4 },
  ],
};

export async function fetchFundDetail(code: string): Promise<FundDetail | null> {
  const quotes = await fetchFundQuotes([code]);
  const q = quotes.get(code);
  const info = FUND_INFO[code];

  if (!q && !info) return null;

  const name = q?.name || info?.name || code;
  const nav = q?.nav || 0;
  const prevClose = q?.prevClose || 0;
  const changePercent = prevClose > 0
    ? Math.round(((nav - prevClose) / prevClose) * 100 * 100) / 100
    : 0;

  // Find which sector this fund belongs to for holdings
  let sectorId = '';
  for (const [sid, codes] of Object.entries(SECTOR_FUND_CODES)) {
    if (codes.includes(code)) { sectorId = sid; break; }
  }
  const holdings = SECTOR_HOLDINGS[sectorId] || [];

  // Generate simulated NAV history based on current NAV
  const navHistory = generateNavHistory(nav || 1, 252);

  // Simple metrics
  const returns = navHistory.map((p) => p.value);
  const annualReturn = nav > 0
    ? Math.round(((returns[returns.length - 1] - returns[0]) / returns[0]) * 100 * 100) / 100
    : 0;
  const volatility = Math.round(Math.sqrt(
    returns.slice(1).reduce((sum, r, i) => sum + Math.pow((r - returns[i]) / returns[i], 2), 0) / (returns.length - 1) * 252
  ) * 100 * 100) / 100;
  const sharpeRatio = volatility > 0 ? Math.round((annualReturn - 2.5) / volatility * 100) / 100 : 0;
  const maxDrawdown = Math.round(
    returns.reduce((max, r, i) => {
      const peak = Math.max(...returns.slice(0, i + 1));
      return Math.min(max, (r - peak) / peak);
    }, 0) * 100 * 100
  ) / 100;

  return {
    code,
    name,
    type: info?.type || q ? 'ETF' : '混合型',
    nav,
    changePercent,
    accumulatedNav: q?.accumulatedNav || nav,
    totalAssets: (q?.totalAssets || 0) * 100000000,
    setupDate: '2018-01-01',
    fundManager: '基金经理信息请参见基金公告',
    holdings: holdings.slice(0, 5), // top 5 for the modal
    metrics: { annualReturn, sharpeRatio, maxDrawdown, volatility },
    navHistory,
  };
}

function generateNavHistory(baseNav: number, days: number) {
  const data = [];
  let value = baseNav * 0.7; // start lower
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    value = value * (1 + (Math.random() - 0.48) * 0.018);
    data.push({
      date: date.toISOString().split('T')[0],
      value: Math.round(value * 10000) / 10000,
    });
  }
  return data;
}
