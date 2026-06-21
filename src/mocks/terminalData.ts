export interface WatchlistItem {
  code: string;
  name: string;
  price: number;
  prevClose: number;
  change: number;
  changePercent: number;
  category: "stock" | "etf" | "index";
  miniData: number[];
}

export const watchlistItems: WatchlistItem[] = [
  {
    code: "600519", name: "贵州茅台", price: 1588.20, prevClose: 1568.48, change: 19.72, changePercent: 1.26,
    category: "stock", miniData: [1530,1545,1528,1558,1542,1565,1578,1552,1585,1572,1588,1580,1588,1585,1588,1592,1588,1588,1588,1580,1588,1582,1585,1588,1580,1588,1585,1588,1588,1588],
  },
  {
    code: "000001", name: "平安银行", price: 11.42, prevClose: 11.51, change: -0.09, changePercent: -0.78,
    category: "stock", miniData: [11.52,11.48,11.55,11.45,11.50,11.42,11.48,11.38,11.45,11.42,11.40,11.42,11.45,11.42,11.40,11.42,11.45,11.42,11.40,11.42,11.45,11.42,11.40,11.42,11.45,11.42,11.40,11.42,11.45,11.42],
  },
  {
    code: "510300", name: "沪深300ETF", price: 3.842, prevClose: 3.825, change: 0.017, changePercent: 0.45,
    category: "etf", miniData: [3.72,3.75,3.71,3.78,3.75,3.80,3.78,3.82,3.80,3.85,3.82,3.84,3.82,3.85,3.84,3.82,3.84,3.85,3.84,3.82,3.84,3.85,3.84,3.82,3.84,3.85,3.84,3.82,3.84,3.842],
  },
  {
    code: "159915", name: "创业板ETF", price: 1.893, prevClose: 1.915, change: -0.022, changePercent: -1.15,
    category: "etf", miniData: [1.92,1.915,1.925,1.91,1.918,1.905,1.91,1.898,1.905,1.895,1.90,1.895,1.90,1.895,1.90,1.895,1.90,1.895,1.90,1.895,1.90,1.895,1.90,1.895,1.90,1.895,1.90,1.895,1.90,1.893],
  },
  {
    code: "513100", name: "纳指ETF", price: 1.426, prevClose: 1.396, change: 0.030, changePercent: 2.18,
    category: "etf", miniData: [1.38,1.385,1.39,1.395,1.40,1.405,1.41,1.415,1.42,1.425,1.43,1.425,1.43,1.425,1.43,1.425,1.43,1.425,1.43,1.425,1.43,1.425,1.43,1.425,1.43,1.425,1.43,1.425,1.43,1.426],
  },
  {
    code: "000300", name: "沪深300", price: 3568.42, prevClose: 3555.60, change: 12.82, changePercent: 0.36,
    category: "index", miniData: [3480,3495,3485,3510,3500,3525,3515,3540,3530,3555,3545,3560,3555,3570,3565,3568,3565,3568,3565,3568,3565,3568,3565,3568,3565,3568,3565,3568,3565,3568.42],
  },
  {
    code: "399006", name: "创业板指", price: 1826.77, prevClose: 1843.69, change: -16.92, changePercent: -0.92,
    category: "index", miniData: [1850,1845,1860,1840,1852,1835,1845,1830,1838,1832,1835,1830,1835,1830,1835,1830,1835,1830,1835,1830,1835,1830,1835,1830,1835,1830,1835,1830,1835,1826.77],
  },
  {
    code: "000858", name: "五粮液", price: 128.50, prevClose: 125.65, change: 2.85, changePercent: 2.27,
    category: "stock", miniData: [124,125,123.5,126,125.5,127,126.5,128,127.5,129,128.5,128,128.5,128,128.5,128,128.5,128,128.5,128,128.5,128,128.5,128,128.5,128,128.5,128,128.5,128.5],
  },
  {
    code: "002594", name: "比亚迪", price: 258.30, prevClose: 262.50, change: -4.20, changePercent: -1.60,
    category: "stock", miniData: [262,264,260,265,262,264,260,262,259,261,258,260,258,260,258,260,258,260,258,260,258,260,258,260,258,260,258,260,258,258.3],
  },
  {
    code: "510500", name: "中证500ETF", price: 5.682, prevClose: 5.640, change: 0.042, changePercent: 0.75,
    category: "etf", miniData: [5.58,5.60,5.55,5.62,5.58,5.65,5.62,5.68,5.65,5.70,5.68,5.65,5.68,5.65,5.68,5.65,5.68,5.65,5.68,5.65,5.68,5.65,5.68,5.65,5.68,5.65,5.68,5.65,5.68,5.682],
  },
];

export const currentSymbol = {
  code: "510300",
  name: "沪深300ETF",
  price: 3.842,
  prevClose: 3.825,
  change: 0.017,
  changePercent: 0.45,
  volume: "18.72亿",
  turnover: "71.85亿",
  updateTime: "15:00:00",
  high: 3.868,
  low: 3.81,
  open: 3.818,
  amplitude: 1.52,
};

export interface Candlestick {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ma5: number;
  ma10: number;
  ma20: number;
}

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateKLinesForCode(code: string): Candlestick[] {
  const seed = code.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const rand = seededRandom(seed);
  const kLines: Candlestick[] = [];
  const closes: number[] = [];

  // Different base prices and volatility per symbol
  let price: number;
  if (code === "510300") price = 3.95;
  else if (code === "600519") price = 1680;
  else if (code === "000001") price = 11.80;
  else if (code === "159915") price = 2.05;
  else if (code === "513100") price = 1.38;
  else if (code === "000300") price = 3680;
  else if (code === "399006") price = 1920;
  else if (code === "000858") price = 130;
  else if (code === "002594") price = 270;
  else if (code === "510500") price = 5.70;
  else price = 10;

  const startDate = new Date(2025, 3, 1);
  const volatility = 0.02 + rand() * 0.015;

  for (let i = 0; i < 60; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);

    const trendPattern = rand();
    let trend: number;
    if (i < 20) trend = -0.003 + trendPattern * 0.004;
    else if (i < 35) trend = 0.001 + trendPattern * 0.003;
    else if (i < 48) trend = 0.003 + trendPattern * 0.005;
    else trend = 0.006 + trendPattern * 0.004;

    const change = (rand() - 0.5) * volatility + trend;

    const open = price;
    price = Math.max(price * 0.85, price * (1 + change));
    const close = price;
    const high = Math.max(open, close) + rand() * 0.015;
    const low = Math.min(open, close) - rand() * 0.015;
    const volume = Math.floor(80000000 + rand() * 350000000 * (i > 35 ? 2.0 : 1));

    closes.push(close);

    const ma5 = i >= 4 ? closes.slice(-5).reduce((a, b) => a + b, 0) / 5 : close;
    const ma10 = i >= 9 ? closes.slice(-10).reduce((a, b) => a + b, 0) / 10 : close;
    const ma20 = i >= 19 ? closes.slice(-20).reduce((a, b) => a + b, 0) / 20 : close;

    kLines.push({
      date: date.toISOString().slice(0, 10),
      open: Math.round(open * 1000) / 1000,
      high: Math.round(high * 1000) / 1000,
      low: Math.round(low * 1000) / 1000,
      close: Math.round(close * 1000) / 1000,
      volume,
      ma5: Math.round(ma5 * 1000) / 1000,
      ma10: Math.round(ma10 * 1000) / 1000,
      ma20: Math.round(ma20 * 1000) / 1000,
    });
  }

  return kLines;
}

// Pre-generate K-lines for all symbols
export const allKLines: Record<string, Candlestick[]> = {};
watchlistItems.forEach((item) => {
  allKLines[item.code] = generateKLinesForCode(item.code);
});

// Default kLines kept for backwards compatibility
export const kLines = allKLines["510300"];

export interface MacdData {
  dif: number;
  dea: number;
  bar: number;
}

export function generateMACD(closes: number[]): MacdData[] {
  const ema12: number[] = [];
  const ema26: number[] = [];
  const dif: number[] = [];
  const dea: number[] = [];
  const bar: number[] = [];

  for (let i = 0; i < closes.length; i++) {
    if (i === 0) {
      ema12.push(closes[0]);
      ema26.push(closes[0]);
    } else {
      ema12.push(closes[i] * (2 / 13) + ema12[i - 1] * (1 - 2 / 13));
      ema26.push(closes[i] * (2 / 27) + ema26[i - 1] * (1 - 2 / 27));
    }
    dif.push(ema12[i] - ema26[i]);
    if (i === 0) {
      dea.push(dif[0]);
    } else {
      dea.push(dif[i] * (2 / 10) + dea[i - 1] * (1 - 2 / 10));
    }
    bar.push((dif[i] - dea[i]) * 2);
  }

  return closes.map((_, i) => ({
    dif: Math.round(dif[i] * 1000) / 1000,
    dea: Math.round(dea[i] * 1000) / 1000,
    bar: Math.round(bar[i] * 1000) / 1000,
  }));
}

// Pre-generate MACD for all symbols
export const allMACD: Record<string, MacdData[]> = {};
Object.entries(allKLines).forEach(([code, kls]) => {
  allMACD[code] = generateMACD(kls.map((k) => k.close));
});

export const macdData = allMACD["510300"];

export function generateRSI(closes: number[], period: number = 14): number[] {
  const rsi: number[] = [];
  for (let i = 0; i < closes.length; i++) {
    if (i < period) {
      rsi.push(50);
      continue;
    }
    let gains = 0;
    let losses = 0;
    for (let j = i - period + 1; j <= i; j++) {
      const change = closes[j] - closes[j - 1];
      if (change > 0) gains += change;
      else losses += Math.abs(change);
    }
    const avgGain = gains / period;
    const avgLoss = losses / period;
    if (avgLoss === 0) {
      rsi.push(100);
    } else {
      const rs = avgGain / avgLoss;
      rsi.push(Math.round(100 - 100 / (1 + rs)));
    }
  }
  return rsi;
}

// Pre-generate RSI for all symbols
export const allRSI: Record<string, number[]> = {};
Object.entries(allKLines).forEach(([code, kls]) => {
  allRSI[code] = generateRSI(kls.map((k) => k.close));
});

export const rsiData = allRSI["510300"];

// --- KDJ ---
export interface KdjData {
  k: number;
  d: number;
  j: number;
}

export function generateKDJ(highs: number[], lows: number[], closes: number[], period: number = 9): KdjData[] {
  const kdj: KdjData[] = [];
  let prevK = 50;
  let prevD = 50;

  for (let i = 0; i < closes.length; i++) {
    if (i < period - 1) {
      kdj.push({ k: 50, d: 50, j: 50 });
      continue;
    }
    const sliceH = highs.slice(i - period + 1, i + 1);
    const sliceL = lows.slice(i - period + 1, i + 1);
    const highest = Math.max(...sliceH);
    const lowest = Math.min(...sliceL);
    const rsv = lowest === highest ? 50 : ((closes[i] - lowest) / (highest - lowest)) * 100;

    const k = (2 / 3) * prevK + (1 / 3) * rsv;
    const d = (2 / 3) * prevD + (1 / 3) * k;
    const j = 3 * k - 2 * d;

    kdj.push({
      k: Math.round(k * 10) / 10,
      d: Math.round(d * 10) / 10,
      j: Math.round(j * 10) / 10,
    });
    prevK = k;
    prevD = d;
  }
  return kdj;
}

export const allKDJ: Record<string, KdjData[]> = {};
Object.entries(allKLines).forEach(([code, kls]) => {
  allKDJ[code] = generateKDJ(kls.map((k) => k.high), kls.map((k) => k.low), kls.map((k) => k.close));
});

export const kdjData = allKDJ["510300"];

// --- BOLL (Bollinger Bands) ---
export interface BollData {
  mid: number;
  upper: number;
  lower: number;
}

export function generateBOLL(closes: number[], period: number = 20, multiplier: number = 2): BollData[] {
  const boll: BollData[] = [];
  for (let i = 0; i < closes.length; i++) {
    if (i < period - 1) {
      boll.push({ mid: closes[i], upper: closes[i], lower: closes[i] });
      continue;
    }
    const slice = closes.slice(i - period + 1, i + 1);
    const mid = slice.reduce((a, b) => a + b, 0) / period;
    const variance = slice.reduce((a, v) => a + (v - mid) * (v - mid), 0) / period;
    const std = Math.sqrt(variance);
    boll.push({
      mid: Math.round(mid * 1000) / 1000,
      upper: Math.round((mid + multiplier * std) * 1000) / 1000,
      lower: Math.round((mid - multiplier * std) * 1000) / 1000,
    });
  }
  return boll;
}

export const allBOLL: Record<string, BollData[]> = {};
Object.entries(allKLines).forEach(([code, kls]) => {
  allBOLL[code] = generateBOLL(kls.map((k) => k.close));
});

export const bollData = allBOLL["510300"];

// --- Williams %R ---
export function generateWR(highs: number[], lows: number[], closes: number[], period: number = 14): number[] {
  const wr: number[] = [];
  for (let i = 0; i < closes.length; i++) {
    if (i < period - 1) {
      wr.push(-50);
      continue;
    }
    const sliceH = highs.slice(i - period + 1, i + 1);
    const sliceL = lows.slice(i - period + 1, i + 1);
    const highest = Math.max(...sliceH);
    const lowest = Math.min(...sliceL);
    if (highest === lowest) {
      wr.push(-50);
    } else {
      wr.push(Math.round(((highest - closes[i]) / (highest - lowest)) * -100));
    }
  }
  return wr;
}

export const allWR: Record<string, number[]> = {};
Object.entries(allKLines).forEach(([code, kls]) => {
  allWR[code] = generateWR(kls.map((k) => k.high), kls.map((k) => k.low), kls.map((k) => k.close));
});

export const wrData = allWR["510300"];

// --- AI Analysis (per symbol) ---
export const aiAnalysis = {
  summary:
    "沪深300ETF 当前处于短线反弹结构中，价格已重新站上 MA20，成交量较前期温和放大。MACD 出现金叉后红柱扩张，RSI 位于 63 附近，说明短线动能偏强但尚未进入明显超买区。上方关注 3.95 压力位，下方关注 3.72 支撑位。",
  scores: {
    shortTerm: { label: "短线趋势", value: "偏强", score: 78 },
    midTerm: { label: "中线趋势", value: "震荡修复", score: 58 },
    longTerm: { label: "长线趋势", value: "中性", score: 52 },
    overall: 72,
  },
  signals: [
    { label: "站上 MA20", type: "positive" as const, desc: "价格重新站上 20 日均线，短期趋势转强" },
    { label: "MACD 金叉", type: "positive" as const, desc: "DIF 上穿 DEA，动能指标发出偏多信号" },
    { label: "成交量放大", type: "positive" as const, desc: "近 5 日成交量较前期均值放大 48%" },
    { label: "RSI 偏强", type: "positive" as const, desc: "RSI(14) 位于 63，处于偏强区间" },
    { label: "接近压力区", type: "warning" as const, desc: "当前价格距 3.95 压力位空间约 2.8%" },
  ],
  supportResistance: {
    support: 3.72,
    resistance: 3.95,
    current: 3.842,
    supportLabel: "前期低点支撑",
    resistanceLabel: "前期高点压力",
  },
  riskWarning:
    "当前仅为技术反弹结构，尚未形成明确主升趋势。若价格跌破 3.72 支撑位，短线结构可能转弱。所有分析仅供研究参考，不构成投资建议。",
  updateTime: "2026-06-20 15:00 CST",
};

export const alertRules = [
  { id: 1, label: "突破 3.95 提醒", enabled: true, condition: "价格突破 3.95" },
  { id: 2, label: "跌破 3.72 提醒", enabled: true, condition: "价格跌破 3.72" },
  { id: 3, label: "RSI 超过 70 提醒", enabled: false, condition: "RSI14 > 70" },
  { id: 4, label: "成交量放大 2 倍提醒", enabled: false, condition: "成交量 > 2x 均量" },
];

export const newsItems = [
  { time: "14:58", content: "沪深300ETF 尾盘成交量放大，最后一小时成交额占全天 28%" },
  { time: "14:42", content: "大盘指数震荡回升，权重板块走强，金融、地产板块资金流入" },
  { time: "13:55", content: "ETF 板块资金流入改善，北向资金午后净买入 12.5 亿元" },
  { time: "11:28", content: "创业板指回落，科技板块分化，半导体板块小幅回调" },
  { time: "10:15", content: "央行公开市场开展 1000 亿元 7 天期逆回购操作，利率维持不变" },
  { time: "09:45", content: "上证指数开盘小幅高开，市场情绪偏谨慎，板块轮动加快" },
];

export const indicatorExplanations = [
  { name: "MA", full: "Moving Average", desc: "用于观察趋势方向，判断价格是否处于均线之上或之下" },
  { name: "MACD", full: "Moving Average Convergence Divergence", desc: "用于观察趋势动能，金叉看涨、死叉看跌" },
  { name: "RSI", full: "Relative Strength Index", desc: "用于观察超买超卖，>70 超买，<30 超卖" },
  { name: "BOLL", full: "Bollinger Bands", desc: "用于观察价格波动区间，触及上轨关注回调" },
  { name: "KDJ", full: "Stochastic Oscillator", desc: "用于观察超买超卖及转折信号，J值>100超买，<0超卖" },
  { name: "WR", full: "Williams %R", desc: "用于判断超买超卖，-20以上超买，-80以下超卖" },
];

export const supportResistance = {
  support: 3.72,
  resistance: 3.95,
  recentSignal: "放量突破 MA20",
};