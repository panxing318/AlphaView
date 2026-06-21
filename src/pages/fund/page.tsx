import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import TopNav from "@/components/terminal/TopNav";
import RightPanel from "@/components/terminal/RightPanel";
import KeyboardShortcutsModal from "@/components/terminal/KeyboardShortcutsModal";
import NotificationManagerModal from "@/components/terminal/NotificationManagerModal";
import { useAuth } from "@/hooks/useAuth";
import { useMarketPrices } from "@/hooks/useMarketPrices";
import { useAlerts, useWatchlist } from "@/hooks/useWatchlist";
import { useMarketAnalysis } from "@/hooks/useMarketAnalysis";
import type React from "react";

const FUND_CARDS = [
  { code: "161725", name: "招商中证白酒", typeLabel: "偏股混合", typeKey: "equity-mix", nav: 1.2845, changePercent: 0.85, navHigh: 1.2910, navLow: 1.2720, return1y: -12.35, maxDrawdown: -35.20, sharpe: 0.62, manager: "侯昊", scale: "685亿" },
  { code: "005827", name: "易方达蓝筹精选", typeLabel: "普通股票", typeKey: "stock", nav: 2.1568, changePercent: 1.25, navHigh: 2.1680, navLow: 2.1300, return1y: -8.52, maxDrawdown: -42.10, sharpe: 0.58, manager: "张坤", scale: "520亿" },
  { code: "009014", name: "富国沪深300增强", typeLabel: "指数增强", typeKey: "index-enhance", nav: 1.5620, changePercent: 0.32, navHigh: 1.5680, navLow: 1.5550, return1y: 5.28, maxDrawdown: -28.50, sharpe: 0.85, manager: "李笑薇", scale: "320亿" },
  { code: "002611", name: "博时信用债纯债", typeLabel: "债券基金", typeKey: "bond", nav: 1.0892, changePercent: 0.02, navHigh: 1.0898, navLow: 1.0886, return1y: 3.85, maxDrawdown: -1.25, sharpe: 2.15, manager: "张李陵", scale: "185亿" },
  { code: "000934", name: "国富大中华精选", typeLabel: "QDII基金", typeKey: "qdii", nav: 1.4280, changePercent: 1.68, navHigh: 1.4350, navLow: 1.4050, return1y: 18.25, maxDrawdown: -22.80, sharpe: 1.12, manager: "徐成", scale: "95亿" },
  { code: "000677", name: "工银现金快线", typeLabel: "货币基金", typeKey: "money", nav: 1.0000, changePercent: 0.00, navHigh: 1.0000, navLow: 1.0000, return1y: 1.85, maxDrawdown: 0.00, sharpe: 0, manager: "王朔", scale: "1250亿" },
];

const RETURN_RANKING = [
  { code: "000934", name: "国富大中华精选", typeLabel: "QDII基金", nav: 1.4280, changePercent: 1.68, return1m: 8.52, return3m: 15.28, return1y: 18.25, maxDrawdown: -22.80, sharpe: 1.12, manager: "徐成" },
  { code: "270042", name: "广发纳斯达克100", typeLabel: "QDII基金", nav: 2.3850, changePercent: 0.95, return1m: 6.85, return3m: 12.55, return1y: 22.50, maxDrawdown: -18.60, sharpe: 1.35, manager: "刘杰" },
  { code: "009014", name: "富国沪深300增强", typeLabel: "指数增强", nav: 1.5620, changePercent: 0.32, return1m: 3.25, return3m: 6.42, return1y: 5.28, maxDrawdown: -28.50, sharpe: 0.85, manager: "李笑薇" },
  { code: "005827", name: "易方达蓝筹精选", typeLabel: "普通股票", nav: 2.1568, changePercent: 1.25, return1m: 4.18, return3m: 8.65, return1y: -8.52, maxDrawdown: -42.10, sharpe: 0.58, manager: "张坤" },
  { code: "002611", name: "博时信用债纯债", typeLabel: "债券基金", nav: 1.0892, changePercent: 0.02, return1m: 0.35, return3m: 0.98, return1y: 3.85, maxDrawdown: -1.25, sharpe: 2.15, manager: "张李陵" },
  { code: "161725", name: "招商中证白酒", typeLabel: "偏股混合", nav: 1.2845, changePercent: 0.85, return1m: 2.52, return3m: 5.18, return1y: -12.35, maxDrawdown: -35.20, sharpe: 0.62, manager: "侯昊" },
  { code: "003834", name: "华夏能源革新", typeLabel: "普通股票", nav: 1.8520, changePercent: -0.45, return1m: -1.25, return3m: -2.80, return1y: -18.60, maxDrawdown: -45.80, sharpe: 0.35, manager: "郑泽鸿" },
  { code: "006328", name: "易方达中证海外互联", typeLabel: "QDII基金", nav: 0.9850, changePercent: 2.15, return1m: 5.68, return3m: 10.25, return1y: 15.80, maxDrawdown: -38.20, sharpe: 0.92, manager: "余海燕" },
];

const FUND_RANKING = [
  { rank: 1, code: "000934", name: "国富大中华精选", typeLabel: "QDII", nav: 1.4280, changePercent: 1.68, return1m: 8.52, return3m: 15.28, return1y: 18.25, maxDrawdown: -22.80, sharpe: 1.12 },
  { rank: 2, code: "270042", name: "广发纳斯达克100", typeLabel: "QDII", nav: 2.3850, changePercent: 0.95, return1m: 6.85, return3m: 12.55, return1y: 22.50, maxDrawdown: -18.60, sharpe: 1.35 },
  { rank: 3, code: "006328", name: "易方达中证海外互联", typeLabel: "QDII", nav: 0.9850, changePercent: 2.15, return1m: 5.68, return3m: 10.25, return1y: 15.80, maxDrawdown: -38.20, sharpe: 0.92 },
  { rank: 4, code: "009014", name: "富国沪深300增强", typeLabel: "指增", nav: 1.5620, changePercent: 0.32, return1m: 3.25, return3m: 6.42, return1y: 5.28, maxDrawdown: -28.50, sharpe: 0.85 },
  { rank: 5, code: "005827", name: "易方达蓝筹精选", typeLabel: "股票", nav: 2.1568, changePercent: 1.25, return1m: 4.18, return3m: 8.65, return1y: -8.52, maxDrawdown: -42.10, sharpe: 0.58 },
  { rank: 6, code: "110011", name: "易方达中小盘", typeLabel: "偏股", nav: 3.2850, changePercent: 0.68, return1m: 3.85, return3m: 7.20, return1y: -5.80, maxDrawdown: -32.60, sharpe: 0.72 },
  { rank: 7, code: "161725", name: "招商中证白酒", typeLabel: "偏股", nav: 1.2845, changePercent: 0.85, return1m: 2.52, return3m: 5.18, return1y: -12.35, maxDrawdown: -35.20, sharpe: 0.62 },
  { rank: 8, code: "002611", name: "博时信用债纯债", typeLabel: "债券", nav: 1.0892, changePercent: 0.02, return1m: 0.35, return3m: 0.98, return1y: 3.85, maxDrawdown: -1.25, sharpe: 2.15 },
];

const FUND_HOLDINGS = [
  { fundCode: "161725", fundName: "招商中证白酒", holdings: [
    { name: "贵州茅台", weight: 15.80, sector: "白酒", changePercent: 0.52 }, { name: "五粮液", weight: 12.50, sector: "白酒", changePercent: 0.85 },
    { name: "泸州老窖", weight: 9.80, sector: "白酒", changePercent: 1.25 }, { name: "山西汾酒", weight: 8.20, sector: "白酒", changePercent: -0.35 },
    { name: "洋河股份", weight: 6.50, sector: "白酒", changePercent: 0.18 }, { name: "古井贡酒", weight: 5.80, sector: "白酒", changePercent: 0.65 },
    { name: "今世缘", weight: 4.20, sector: "白酒", changePercent: 1.05 }, { name: "迎驾贡酒", weight: 3.50, sector: "白酒", changePercent: -0.82 },
  ]},
  { fundCode: "005827", fundName: "易方达蓝筹精选", holdings: [
    { name: "腾讯控股", weight: 9.80, sector: "互联网", changePercent: 1.25 }, { name: "贵州茅台", weight: 9.50, sector: "白酒", changePercent: 0.52 },
    { name: "美团-W", weight: 7.20, sector: "互联网", changePercent: 2.15 }, { name: "招商银行", weight: 6.80, sector: "银行", changePercent: -0.25 },
    { name: "美的集团", weight: 5.50, sector: "家电", changePercent: 0.85 }, { name: "海康威视", weight: 4.80, sector: "安防", changePercent: -1.20 },
    { name: "药明康德", weight: 4.20, sector: "医药", changePercent: 0.68 }, { name: "宁德时代", weight: 3.80, sector: "新能源", changePercent: 1.52 },
  ]},
  { fundCode: "009014", fundName: "富国沪深300增强", holdings: [
    { name: "贵州茅台", weight: 5.80, sector: "白酒", changePercent: 0.52 }, { name: "宁德时代", weight: 4.20, sector: "新能源", changePercent: 1.52 },
    { name: "中国平安", weight: 3.80, sector: "保险", changePercent: -0.15 }, { name: "招商银行", weight: 3.50, sector: "银行", changePercent: -0.25 },
    { name: "美的集团", weight: 2.80, sector: "家电", changePercent: 0.85 }, { name: "比亚迪", weight: 2.50, sector: "汽车", changePercent: 1.85 },
    { name: "恒瑞医药", weight: 2.20, sector: "医药", changePercent: 0.35 }, { name: "中信证券", weight: 2.00, sector: "券商", changePercent: 1.15 },
  ]},
];

const FUND_MANAGERS = [
  { name: "张坤", company: "易方达基金", tenure: "11年", funds: 5, totalScale: "890亿", avgReturn: 15.20, style: "价值成长", rating: 4.5, avatarLetter: "张" },
  { name: "侯昊", company: "招商基金", tenure: "8年", funds: 4, totalScale: "750亿", avgReturn: 12.80, style: "行业轮动", rating: 4.0, avatarLetter: "侯" },
  { name: "刘彦春", company: "景顺长城", tenure: "13年", funds: 6, totalScale: "620亿", avgReturn: 18.50, style: "消费成长", rating: 4.5, avatarLetter: "刘" },
  { name: "李笑薇", company: "富国基金", tenure: "10年", funds: 3, totalScale: "420亿", avgReturn: 8.50, style: "量化增强", rating: 4.0, avatarLetter: "李" },
  { name: "徐成", company: "国海富兰克林", tenure: "9年", funds: 4, totalScale: "180亿", avgReturn: 16.80, style: "全球精选", rating: 4.0, avatarLetter: "徐" },
  { name: "张李陵", company: "博时基金", tenure: "7年", funds: 4, totalScale: "320亿", avgReturn: 4.85, style: "信用精选", rating: 4.5, avatarLetter: "张" },
  { name: "刘格菘", company: "广发基金", tenure: "8年", funds: 5, totalScale: "520亿", avgReturn: 20.50, style: "科技成长", rating: 4.0, avatarLetter: "刘" },
  { name: "郑泽鸿", company: "华夏基金", tenure: "6年", funds: 3, totalScale: "280亿", avgReturn: 14.20, style: "新能源", rating: 3.5, avatarLetter: "郑" },
];

const FUND_FEES = [
  { fundCode: "161725", fundName: "招商中证白酒", purchaseRate: "0.15%", redeemRate: "0.50%", mgmtRate: "1.50%", custodyRate: "0.25%", saleRate: "0.40%", totalRate: "2.80%" },
  { fundCode: "005827", fundName: "易方达蓝筹精选", purchaseRate: "0.15%", redeemRate: "0.50%", mgmtRate: "1.50%", custodyRate: "0.25%", saleRate: "0.50%", totalRate: "2.90%" },
  { fundCode: "009014", fundName: "富国沪深300增强", purchaseRate: "0.12%", redeemRate: "0.50%", mgmtRate: "1.00%", custodyRate: "0.20%", saleRate: "0.30%", totalRate: "2.12%" },
  { fundCode: "002611", fundName: "博时信用债纯债", purchaseRate: "0.08%", redeemRate: "0.10%", mgmtRate: "0.60%", custodyRate: "0.20%", saleRate: "0.20%", totalRate: "1.18%" },
  { fundCode: "000934", fundName: "国富大中华精选", purchaseRate: "0.15%", redeemRate: "0.50%", mgmtRate: "1.80%", custodyRate: "0.35%", saleRate: "0.40%", totalRate: "3.20%" },
  { fundCode: "000677", fundName: "工银现金快线", purchaseRate: "0.00%", redeemRate: "0.00%", mgmtRate: "0.33%", custodyRate: "0.10%", saleRate: "0.25%", totalRate: "0.68%" },
];

const FUND_RISKS = [
  { fundCode: "161725", fundName: "招商中证白酒", riskLevel: "R4-中高风险", riskScore: 75, volatility: "28.5%", beta: 1.15, alpha: 2.80, infoRatio: 0.35, maxDrawdown: -35.20, var95: "-3.25%" },
  { fundCode: "005827", fundName: "易方达蓝筹精选", riskLevel: "R4-中高风险", riskScore: 72, volatility: "26.8%", beta: 1.08, alpha: 1.95, infoRatio: 0.28, maxDrawdown: -42.10, var95: "-2.98%" },
  { fundCode: "009014", fundName: "富国沪深300增强", riskLevel: "R3-中等风险", riskScore: 58, volatility: "20.5%", beta: 0.95, alpha: 3.50, infoRatio: 0.52, maxDrawdown: -28.50, var95: "-2.15%" },
  { fundCode: "002611", fundName: "博时信用债纯债", riskLevel: "R1-低风险", riskScore: 15, volatility: "1.8%", beta: 0.12, alpha: 1.20, infoRatio: 1.85, maxDrawdown: -1.25, var95: "-0.22%" },
  { fundCode: "000934", fundName: "国富大中华精选", riskLevel: "R4-中高风险", riskScore: 68, volatility: "24.2%", beta: 0.88, alpha: 8.50, infoRatio: 0.75, maxDrawdown: -22.80, var95: "-2.68%" },
  { fundCode: "000677", fundName: "工银现金快线", riskLevel: "R1-低风险", riskScore: 2, volatility: "0.05%", beta: 0, alpha: 0, infoRatio: 0, maxDrawdown: 0, var95: "0.00%" },
];

type ChartMode = "nav" | "drawdown";
type RightTab = "return1m" | "return3m" | "return1y";
type BottomTab = "ranking" | "holdings" | "manager" | "fees" | "risk";
type SortDir = "asc" | "desc";
type FundReplayTick = { date: string; nav: number; prevNav: number; high: number; low: number; changePct: number };

export default function FundPage() {
  const navigate = useNavigate();
  const [selectedFund, setSelectedFund] = useState(FUND_CARDS[0]);
  const [chartMode, setChartMode] = useState<ChartMode>("nav");
  const [rightTab, setRightTab] = useState<RightTab>("return1m");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [bottomTab, setBottomTab] = useState<BottomTab>("ranking");
  const [holdingsFundIdx, setHoldingsFundIdx] = useState(0);
  // ═══ Focus mode: tracks any fund clicked from right/bottom panels ═══
  const [focusedFund, setFocusedFund] = useState<{ code: string; name: string; nav: number; changePercent: number; typeKey?: string; manager?: string; scale?: string; return1y?: number; maxDrawdown?: number; sharpe?: number } | null>(null);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [showNotificationManager, setShowNotificationManager] = useState(false);
  const prevPricesRef = useRef<Record<string, number>>({});

  // ═══ REPLAY STATE ═══
  const [replayMode, setReplayMode] = useState(false);
  const [replayStep, setReplayStep] = useState(0);
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState(1); // 1=normal, 2=fast, 3=turbo
  const replayTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Generate 60-day NAV data for replay
  const replayData = useMemo((): FundReplayTick[] => {
    const fund = focusedFund || selectedFund;
    const volatility = fund.typeKey === "money" ? 0.00002 : fund.typeKey === "bond" ? 0.0008 : 0.008;
    const data: FundReplayTick[] = [];
    let nav = fund.nav * (1 + (fund.return1y ?? 0) / 100 * 0.85); // start ~1yr ago
    const baseDate = new Date(2025, 5, 21);
    for (let i = 0; i < 60; i++) {
      const d = new Date(baseDate);
      d.setDate(d.getDate() - (59 - i));
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const change = (Math.random() - 0.48) * volatility * nav;
      const prevNav = nav;
      nav += change;
      if (nav < 0.01) nav = 0.01;
      const high = nav + Math.random() * volatility * nav * 0.5;
      const low = Math.max(0.001, nav - Math.random() * volatility * nav * 0.5);
      data.push({ date: dateStr, nav: nav, prevNav, high, low, changePct: prevNav > 0 ? ((nav - prevNav) / prevNav) * 100 : 0 });
    }
    return data;
  }, [focusedFund?.code, selectedFund.code]);

  const totalReplaySteps = replayData.length;

  // Build replay candle for RightPanel
  const fundReplayCandle = useMemo(() => {
    if (!replayMode || replayStep >= totalReplaySteps) return null;
    const t = replayData[replayStep];
    return {
      date: t.date,
      open: t.prevNav,
      high: t.high,
      low: t.low,
      close: t.nav,
      volume: 0,
      ma5: 0,
      ma10: 0,
      ma20: 0,
    };
  }, [replayMode, replayStep, replayData, totalReplaySteps]);

  // Auto-play logic
  useEffect(() => {
    if (replayMode && replayPlaying) {
      const intervalMs = replaySpeed === 3 ? 80 : replaySpeed === 2 ? 160 : 320;
      replayTimerRef.current = setInterval(() => {
        setReplayStep((prev) => {
          if (prev >= totalReplaySteps - 1) {
            setReplayPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, intervalMs);
      return () => {
        if (replayTimerRef.current) clearInterval(replayTimerRef.current);
      };
    }
    return () => {
      if (replayTimerRef.current) clearInterval(replayTimerRef.current);
    };
  }, [replayMode, replayPlaying, replaySpeed, totalReplaySteps]);

  // Enter / exit replay
  const enterReplay = useCallback(() => {
    setReplayMode(true);
    setReplayStep(0);
    setReplayPlaying(false);
  }, []);
  const exitReplay = useCallback(() => {
    setReplayMode(false);
    setReplayStep(0);
    setReplayPlaying(false);
  }, []);
  const toggleReplayPlay = useCallback(() => {
    setReplayPlaying((prev) => !prev);
  }, []);
  const stepReplayForward = useCallback(() => {
    setReplayStep((prev) => Math.min(prev + 1, totalReplaySteps - 1));
  }, [totalReplaySteps]);
  const stepReplayBack = useCallback(() => {
    setReplayStep((prev) => Math.max(prev - 1, 0));
  }, []);

  const { user } = useAuth();
  const { prices, isConnected, tickCount } = useMarketPrices();
  const isMockMode = !user;
  const { addItem } = useWatchlist(isMockMode ? undefined : prices);

  const {
    alerts,
    loading: alertsLoading,
    error: alertsError,
    toggleAlert,
    addAlert,
    deleteAlert,
  } = useAlerts();

  const [toasts, setToasts] = useState<{ id: number; message: string; type: "success" | "info" }[]>([]);
  const addToast = useCallback((message: string, type: "success" | "info" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2500);
  }, []);

  // ── Supabase 投研研判数据 ──
  const { analysis, loading: analysisLoading } = useMarketAnalysis(focusedFund?.code || selectedFund.code);

  const sortKey: "return1m" | "return3m" | "return1y" = rightTab;
  const sortedRanking = useMemo(() => {
    return [...RETURN_RANKING].sort((a, b) => sortDir === "desc" ? b[sortKey] - a[sortKey] : a[sortKey] - b[sortKey]);
  }, [sortKey, sortDir]);

  const rightColLabel = rightTab === "return1m" ? "近1月" : rightTab === "return3m" ? "近3月" : "近1年";

  // Focus a fund from any list (supports funds not in top cards)
  const handleFocusFund = (fund: { code: string; name: string; nav: number; changePercent: number; typeKey?: string; manager?: string; scale?: string; return1y?: number; maxDrawdown?: number; sharpe?: number }) => {
    setFocusedFund(fund);
    // Also update selectedFund if it matches a top card
    const cardMatch = FUND_CARDS.find((f) => f.code === fund.code);
    if (cardMatch) setSelectedFund(cardMatch);
  };

  // Reset focus, return to card view
  const handleReturnToIndex = () => {
    setFocusedFund(null);
  };

  // Click top card → clear focus, select card
  const handleCardClick = (fund: typeof FUND_CARDS[0]) => {
    setSelectedFund(fund);
    setFocusedFund(null);
  };

  const handleAddToWatchlist = async (e: React.MouseEvent, code: string, name: string, nav: number) => {
    e.stopPropagation();
    if (isMockMode) {
      addToast("请先登录后再添加自选", "info");
      return;
    }
    try {
      const miniData = Array.from({ length: 30 }, () => nav * (1 + (Math.random() - 0.5) * 0.005));
      await addItem(code, name, "fund", miniData);
      addToast(`已添加 ${name} 到自选列表`);
    } catch {
      addToast("添加失败，请稍后重试", "info");
    }
  };

  // Get display fund for chart
  const chartFund = focusedFund || selectedFund;

  // Build RightPanel-compatible symbol from fund data  
  const rightPanelSymbol = {
    code: chartFund.code,
    name: chartFund.name,
    price: chartFund.nav,
    change: 0,
    changePercent: chartFund.changePercent,
    prevClose: 0,
    high: 0,
    low: 0,
    volume: "",
    amount: "",
    id: 0,
    group: "fund" as const,
    addedAt: new Date().toISOString(),
  };

  // Price flash
  const getPriceFlashClass = (code: string, price: number) => {
    const prev = prevPricesRef.current[code];
    prevPricesRef.current[code] = price;
    if (prev === undefined || prev === price) return "";
    return price > prev ? "price-flash-up" : "price-flash-down";
  };

  // Holdings stock price lookup
  const getHoldingPrice = (name: string) => {
    for (const key of Object.keys(prices)) {
      if (prices[key]?.name === name && !isMockMode) {
        return { price: prices[key].price, changePercent: prices[key].changePercent };
      }
    }
    return null;
  };

  // Compute SVG data points from replayData
  const svgPoints = useMemo(() => {
    if (replayData.length === 0) return { navPoints: "", ddPoints: "", navArea: "", ddArea: "", yLabels: [""], xLabels: [""], navRange: { min: 0, max: 1 } };
    const pointsToUse = replayMode ? replayData.slice(0, replayStep + 1) : replayData;
    const allNavs = replayData.map((d) => d.nav);
    const minNav = Math.min(...allNavs) * 0.995;
    const maxNav = Math.max(...allNavs) * 1.005;
    const range = maxNav - minNav || 1;
    const svgH = 300;
    const padTop = 30;
    const padBot = 30;
    const chartH = svgH - padTop - padBot;
    const toY = (v: number) => padTop + chartH - ((v - minNav) / range) * chartH;
    const toX = (i: number) => (i / Math.max(pointsToUse.length - 1, 1)) * 900;

    const navPts = pointsToUse.map((d, i) => `${toX(i)},${toY(d.nav)}`).join(" ");
    const navAreaPts = navPts + ` 900,${svgH} 0,${svgH}`;

    // Drawdown data (cumulative max drawdown)
    let peak = replayData[0].nav;
    const ddPts = replayData.map((d, i) => {
      if (d.nav > peak) peak = d.nav;
      const dd = peak > 0 ? ((d.nav - peak) / peak) * 100 : 0;
      return { i, dd };
    });
    const minDD = Math.min(...ddPts.map((d) => d.dd));
    const maxDD = 0;
    const ddRange = (maxDD - minDD) || 1;
    const toDDY = (v: number) => padTop + ((v - minDD) / ddRange) * chartH;
    const ddStr = replayData.map((d, i) => {
      let peak2 = replayData[0].nav;
      for (let j = 0; j <= i; j++) if (replayData[j].nav > peak2) peak2 = replayData[j].nav;
      const ddVal = peak2 > 0 ? ((d.nav - peak2) / peak2) * 100 : 0;
      return `${(i / Math.max(replayData.length - 1, 1)) * 900},${toDDY(ddVal)}`;
    }).join(" ");
    const ddAreaStr = ddStr + ` 900,${svgH} 0,${svgH}`;

    // Y labels
    const yLabels = Array.from({ length: 7 }, (_, i) => {
      const v = minNav + (range / 6) * (6 - i);
      return v.toFixed(4);
    });

    // X labels
    const xLabels = replayData.filter((_, i) => i % 10 === 0 || i === replayData.length - 1).map((d) => d.date.slice(5));

    return { navPoints: navPts, ddPoints: ddStr, navArea: navAreaPts, ddArea: ddAreaStr, yLabels, xLabels, navRange: { min: minNav, max: maxNav } };
  }, [replayData, replayMode, replayStep]);

  // ═══ 关键点位标注 ═══
  const keyAnnotations = useMemo(() => {
    if (replayData.length === 0) return { newHighs: [] as { index: number; date: string; nav: number }[], maxDrawdown: null as { index: number; date: string; nav: number; drawdown: number } | null };
    const newHighs: { index: number; date: string; nav: number }[] = [];
    let peak = replayData[0].nav;
    newHighs.push({ index: 0, date: replayData[0].date, nav: replayData[0].nav });

    let maxDD = 0;
    let maxDDIndex = 0;
    let maxDDNav = replayData[0].nav;
    let peakForDD = replayData[0].nav;

    for (let i = 1; i < replayData.length; i++) {
      const d = replayData[i];
      // New high
      if (d.nav > peak) {
        peak = d.nav;
        newHighs.push({ index: i, date: d.date, nav: d.nav });
      }
      // Max drawdown
      if (d.nav > peakForDD) {
        peakForDD = d.nav;
      }
      const dd = peakForDD > 0 ? ((d.nav - peakForDD) / peakForDD) * 100 : 0;
      if (dd < maxDD) {
        maxDD = dd;
        maxDDIndex = i;
        maxDDNav = d.nav;
      }
    }

    const maxDrawdownPoint = maxDD < 0 ? { index: maxDDIndex, date: replayData[maxDDIndex].date, nav: maxDDNav, drawdown: maxDD } : null;

    return { newHighs, maxDrawdown: maxDrawdownPoint };
  }, [replayData]);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", width: "100vw", background: "var(--terminal-bg)", overflow: "hidden" }}>
      <TopNav onOpenKeyboardShortcuts={() => setShowKeyboardShortcuts(true)} onOpenNotificationManager={() => setShowNotificationManager(true)} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, height: 20, flexShrink: 0, background: isMockMode ? "rgba(240,136,62,0.06)" : (isConnected ? "var(--down-bg)" : "var(--warning-bg)"), borderBottom: `1px solid ${isMockMode ? "rgba(240,136,62,0.2)" : (isConnected ? "rgba(76,175,80,0.2)" : "rgba(245,166,35,0.2)")}` }}>
        <div style={{ width: 6, height: 6, borderRadius: "50%", background: isMockMode ? "#F0883E" : (isConnected ? "var(--down-color)" : "var(--warning)"), animation: isMockMode ? "none" : (isConnected ? "pulse-dot 1.5s ease-in-out infinite" : "none") }} />
        <span style={{ fontSize: 9, color: isMockMode ? "#F0883E" : (isConnected ? "var(--down-color)" : "var(--warning)"), fontFamily: "var(--font-mono)", fontWeight: 500 }}>
          {isMockMode ? "离线演示模式 - 登录后获取实时行情" : (isConnected ? `行情实时推送中 · TICK #${tickCount}` : "行情连接中...")}
        </span>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0, overflow: "auto" }}>
        {/* Fund Cards */}
        <div style={{ display: "flex", gap: 8, padding: "10px 12px", flexShrink: 0, overflowX: "auto", borderBottom: "1px solid var(--border)" }} className="scrollbar-none">
          {FUND_CARDS.map((fund) => {
            const isUp = fund.changePercent >= 0;
            const isSel = selectedFund.code === fund.code && !focusedFund;
            return (
              <button key={fund.code} onClick={() => handleCardClick(fund)}
                style={{ flexShrink: 0, width: 220, padding: "10px 14px", borderRadius: 6, border: isSel ? "1.5px solid var(--accent-cyan)" : "1px solid var(--border)", background: isSel ? "var(--surface-hover)" : "var(--card-bg)", cursor: "pointer", textAlign: "left" as const, transition: "all 0.15s", display: "flex", flexDirection: "column", gap: 4 }}
                onMouseEnter={(e) => { if (!isSel) (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)"; }}
                onMouseLeave={(e) => { if (!isSel) (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 11, color: "var(--text-primary)", fontWeight: 600 }}>{fund.name}</span>
                  <span style={{ fontSize: 9, padding: "1px 6px", borderRadius: 3, background: "var(--surface-hover)", color: "var(--text-muted)" }}>{fund.typeLabel}</span>
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                  <span className={`price-val ${getPriceFlashClass(fund.code, fund.nav)}`} style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-mono)", lineHeight: 1 }}>{fund.nav.toFixed(4)}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: isUp ? "var(--up-color)" : "var(--down-color)", fontFamily: "var(--font-mono)", whiteSpace: "nowrap" }}>{isUp ? "+" : ""}{fund.changePercent.toFixed(2)}%</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 9, color: "var(--text-muted)" }}>基金经理 {fund.manager}</span>
                  <span style={{ fontSize: 9, color: "var(--text-muted)" }}>规模 {fund.scale}</span>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <span style={{ fontSize: 9, color: fund.return1y >= 0 ? "var(--up-color)" : "var(--down-color)", fontWeight: 500 }}>近1年 {fund.return1y >= 0 ? "+" : ""}{fund.return1y}%</span>
                  <span style={{ fontSize: 9, color: "var(--text-muted)" }}>最大回撤 {fund.maxDrawdown}%</span>
                  <span style={{ fontSize: 9, color: "var(--text-muted)" }}>夏普 {fund.sharpe}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Main Chart + Right */}
        <div className="flex flex-col lg:flex-row" style={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
          <div className="flex-1" style={{ minWidth: 0, display: "flex", flexDirection: "column", overflow: "hidden", borderRight: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 12px", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0, background: "var(--panel-bg)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {focusedFund ? (
                  <>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "var(--accent-cyan)" }}>{focusedFund.name}</span>
                    <span style={{ fontSize: 10, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{focusedFund.code}</span>
                    <span style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-mono)" }}>{focusedFund.nav.toFixed(4)}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: focusedFund.changePercent >= 0 ? "var(--up-color)" : "var(--down-color)", fontFamily: "var(--font-mono)" }}>
                      {focusedFund.changePercent >= 0 ? "+" : ""}{focusedFund.changePercent.toFixed(2)}%
                    </span>
                    {focusedFund.manager && <span style={{ fontSize: 9, color: "var(--text-muted)" }}>基金经理 {focusedFund.manager}{focusedFund.scale ? ` | 规模 ${focusedFund.scale}` : ""}</span>}
                    <button onClick={handleReturnToIndex} style={{ fontSize: 9, color: "var(--text-muted)", background: "var(--surface-hover)", border: "1px solid var(--border)", borderRadius: 3, padding: "1px 6px", cursor: "pointer", whiteSpace: "nowrap" }}>返回指数</button>
                  </>
                ) : (
                  <>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{selectedFund.name}</span>
                    <span style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-mono)" }}>{selectedFund.nav.toFixed(4)}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: selectedFund.changePercent >= 0 ? "var(--up-color)" : "var(--down-color)", fontFamily: "var(--font-mono)" }}>
                      {selectedFund.changePercent >= 0 ? "+" : ""}{selectedFund.changePercent.toFixed(2)}%
                    </span>
                    <span style={{ fontSize: 10, color: "var(--text-muted)" }}>基金经理 {selectedFund.manager} | 规模 {selectedFund.scale}</span>
                  </>
                )}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div className="segmented">
                  <button className={`segmented-item ${chartMode === "nav" ? "active" : ""}`} onClick={() => setChartMode("nav")}>净值曲线</button>
                  <button className={`segmented-item ${chartMode === "drawdown" ? "active" : ""}`} onClick={() => setChartMode("drawdown")}>回撤曲线</button>
                </div>
                {/* Replay button */}
                {!replayMode ? (
                  <button onClick={enterReplay}
                    style={{ fontSize: 10, fontWeight: 600, padding: "3px 10px", borderRadius: 4, border: "1px solid var(--accent-cyan)", background: "var(--accent-cyan-dim)", color: "var(--accent-cyan)", cursor: "pointer", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 4 }}
                  >
                    <div style={{ width: 10, height: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <i className="ri-play-circle-line" style={{ fontSize: 10 }}></i>
                    </div>
                    复盘
                  </button>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                    <button onClick={stepReplayBack} style={{ width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--surface-hover)", border: "1px solid var(--border)", borderRadius: 3, cursor: "pointer", color: "var(--text-secondary)", fontSize: 11 }} title="后退">
                      <i className="ri-skip-back-line" style={{ fontSize: 10 }}></i>
                    </button>
                    <button onClick={toggleReplayPlay} style={{ width: 26, height: 22, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--accent-cyan)", border: "none", borderRadius: 3, cursor: "pointer", color: "var(--accent-cyan-contrast)", fontSize: 12 }}>
                      <i className={replayPlaying ? "ri-pause-fill" : "ri-play-fill"} style={{ fontSize: 10 }}></i>
                    </button>
                    <button onClick={stepReplayForward} style={{ width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--surface-hover)", border: "1px solid var(--border)", borderRadius: 3, cursor: "pointer", color: "var(--text-secondary)", fontSize: 11 }} title="前进">
                      <i className="ri-skip-forward-line" style={{ fontSize: 10 }}></i>
                    </button>
                    <div style={{ width: 1, height: 14, background: "var(--border)", margin: "0 2px" }} />
                    <button onClick={() => setReplaySpeed(replaySpeed === 1 ? 2 : replaySpeed === 2 ? 3 : 1)}
                      style={{ fontSize: 9, fontWeight: 600, padding: "2px 6px", borderRadius: 3, border: "1px solid var(--border)", background: "var(--surface-hover)", color: "var(--text-secondary)", cursor: "pointer", whiteSpace: "nowrap", fontFamily: "var(--font-mono)", minWidth: 28 }}
                    >
                      {replaySpeed}x
                    </button>
                    <span style={{ fontSize: 9, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{replayStep + 1}/{totalReplaySteps}</span>
                    <button onClick={exitReplay} style={{ fontSize: 9, fontWeight: 500, padding: "2px 6px", borderRadius: 3, border: "1px solid #E35D5D", background: "transparent", color: "#E35D5D", cursor: "pointer", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 2 }}>
                      <div style={{ width: 8, height: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <i className="ri-close-line" style={{ fontSize: 8 }}></i>
                      </div>
                      退出
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div style={{ flex: 1, position: "relative", background: "var(--terminal-bg)", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column" }}>
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (<div key={i} style={{ flex: 1, borderBottom: "1px solid var(--grid-line)" }} />))}
              </div>
              {chartMode === "nav" ? (
                <svg viewBox="0 0 900 300" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="navAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.22" />
                      <stop offset="40%" stopColor="var(--accent-cyan)" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  <polygon fill="url(#navAreaGrad)" points={svgPoints.navArea} />
                  <polyline fill="none" stroke="var(--accent-cyan)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={svgPoints.navPoints} />
                  {/* ═══ 关键点位标注 ═══ */}
                  {!replayMode && keyAnnotations.maxDrawdown && (
                    <g>
                      {/* Max drawdown marker */}
                      {(() => {
                        const { min, max } = svgPoints.navRange;
                        const r = max - min || 1;
                        const chartH = 300 - 60;
                        const padTop = 30;
                        const d = keyAnnotations.maxDrawdown;
                        const cx = (d.index / 59) * 900;
                        const cy = padTop + chartH - ((d.nav - min) / r) * chartH;
                        return (
                          <>
                            <line x1={cx} y1={cy - 8} x2={cx} y2={cy + 8} stroke="#E35D5D" strokeWidth={1} strokeDasharray="2 2" opacity="0.6" />
                            <circle cx={cx} cy={cy} r="4.5" fill="#E35D5D" stroke="var(--terminal-bg)" strokeWidth="1.5" />
                            <text x={cx} y={cy - 13} fill="#E35D5D" fontSize="7" fontWeight="600" textAnchor="middle" fontFamily="var(--font-mono)">
                              最大回撤日
                            </text>
                            <text x={cx} y={cy - 4} fill="#E35D5D" fontSize="6" textAnchor="middle" fontFamily="var(--font-mono)">
                              {d.drawdown.toFixed(1)}%
                            </text>
                          </>
                        );
                      })()}
                      {/* New high markers (show last 3 for clarity) */}
                      {keyAnnotations.newHighs.slice(-3).map((h, idx) => {
                        const { min, max } = svgPoints.navRange;
                        const r = max - min || 1;
                        const chartH = 300 - 60;
                        const padTop = 30;
                        const cx = (h.index / 59) * 900;
                        const cy = padTop + chartH - ((h.nav - min) / r) * chartH;
                        const isLast = idx === keyAnnotations.newHighs.slice(-3).length - 1;
                        return (
                          <g key={h.index}>
                            <circle cx={cx} cy={cy} r={isLast ? 4 : 3} fill="var(--down-color)" stroke="var(--terminal-bg)" strokeWidth="1.5" opacity={isLast ? 1 : 0.7} />
                            {isLast && (
                              <>
                                <text x={cx} y={cy - 9} fill="var(--down-color)" fontSize="7" fontWeight="600" textAnchor="middle" fontFamily="var(--font-mono)">
                                  创新高
                                </text>
                                <text x={cx} y={cy + 13} fill="var(--down-color)" fontSize="6" textAnchor="middle" fontFamily="var(--font-mono)">
                                  {h.nav.toFixed(4)}
                                </text>
                              </>
                            )}
                          </g>
                        );
                      })}
                    </g>
                  )}
                  {!replayMode && (
                    <circle cx={(59 / 59) * 900} cy={(() => {
                      const { min, max } = svgPoints.navRange;
                      const r = max - min || 1;
                      const chartH = 300 - 60;
                      const padTop = 30;
                      return padTop + chartH - ((replayData[replayData.length - 1]?.nav ?? 0 - min) / r) * chartH;
                    })()} r="4" fill="var(--accent-cyan)" stroke="var(--terminal-bg)" strokeWidth="1.5" />
                  )}
                  {replayMode && replayStep < totalReplaySteps && (
                    <circle cx={(replayStep / Math.max(totalReplaySteps - 1, 1)) * 900} cy={(() => {
                      const { min, max } = svgPoints.navRange;
                      const r = max - min || 1;
                      const chartH = 300 - 60;
                      const padTop = 30;
                      const curNav = replayData[replayStep]?.nav ?? 0;
                      return padTop + chartH - ((curNav - min) / r) * chartH;
                    })()} r="5" fill="var(--accent-cyan)" stroke="var(--terminal-bg)" strokeWidth="2">
                      <animate attributeName="opacity" values="1;0.4;1" dur="1.5s" repeatCount="indefinite" />
                    </circle>
                  )}
                </svg>
              ) : (
                <svg viewBox="0 0 900 300" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="ddAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#E35D5D" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#E35D5D" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  <polygon fill="url(#ddAreaGrad)" points={svgPoints.ddArea} />
                  <polyline fill="none" stroke="#E35D5D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={svgPoints.ddPoints} />
                </svg>
              )}
              <div style={{ position: "absolute", right: 12, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "12px 0" }}>
                {svgPoints.yLabels.map((label, i) => (
                  <span key={i} style={{ fontSize: 9, color: "var(--text-muted)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{label}</span>
                ))}
              </div>
              <div style={{ position: "absolute", bottom: 8, left: 0, right: 0, display: "flex", justifyContent: "space-between", padding: "0 12px" }}>
                {svgPoints.xLabels.map((t) => (
                  <span key={t} style={{ fontSize: 8, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{t}</span>
                ))}
              </div>
              <div style={{ position: "absolute", top: 12, left: 12, display: "flex", flexDirection: "column", gap: 3 }}>
                {replayMode && replayStep < totalReplaySteps ? (
                  <>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#F0883E", letterSpacing: 0.5, marginBottom: 2 }}>复盘 {replayData[replayStep].date}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-mono)" }}>净值 {replayData[replayStep].nav.toFixed(4)}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, fontFamily: "var(--font-mono)", color: replayData[replayStep].changePct >= 0 ? "var(--up-color)" : "var(--down-color)" }}>
                      {replayData[replayStep].changePct >= 0 ? "+" : ""}{replayData[replayStep].changePct.toFixed(2)}%
                    </span>
                    <span style={{ fontSize: 9, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                      高 {replayData[replayStep].high.toFixed(4)} / 低 {replayData[replayStep].low.toFixed(4)}
                    </span>
                  </>
                ) : focusedFund ? (
                  <span style={{ fontSize: 10, fontWeight: 500, color: "var(--accent-cyan)" }}>聚焦 {focusedFund.name}</span>
                ) : (
                  <>
                    <span style={{ fontSize: 10, fontWeight: 500, color: "var(--text-muted)" }}>近1年收益 {chartFund.return1y != null ? (chartFund.return1y >= 0 ? "+" : "") + chartFund.return1y + "%" : "—"}</span>
                    <span style={{ fontSize: 10, fontWeight: 500, color: "var(--text-muted)" }}>最大回撤 {chartFund.maxDrawdown != null ? chartFund.maxDrawdown + "%" : "—"}</span>
                    <span style={{ fontSize: 10, fontWeight: 500, color: "var(--text-muted)" }}>夏普比率 {chartFund.sharpe != null ? chartFund.sharpe : "—"}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right panel */}
          <div className="w-full lg:w-[320px]" style={{ flexShrink: 0, display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--panel-bg)" }}>
            <div style={{ display: "flex", gap: 1, padding: "4px 6px", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0, alignItems: "center" }}>
              {[{ key: "return1m" as const, label: "近1月收益" }, { key: "return3m" as const, label: "近3月收益" }, { key: "return1y" as const, label: "近1年收益" }].map((tab) => (
                <button key={tab.key} onClick={() => setRightTab(tab.key)} className="timeframe-btn" style={{ background: rightTab === tab.key ? "var(--surface-hover)" : "transparent", color: rightTab === tab.key ? "var(--text-primary)" : "var(--text-muted)", fontSize: 10, padding: "3px 8px", whiteSpace: "nowrap" }}>{tab.label}</button>
              ))}
              <div style={{ flex: 1 }} />
              <button onClick={() => setSortDir(sortDir === "desc" ? "asc" : "desc")} style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--text-muted)", width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className={sortDir === "desc" ? "ri-sort-desc" : "ri-sort-asc"} style={{ fontSize: 11 }} />
              </button>
            </div>
            <div style={{ display: "flex", alignItems: "center", padding: "4px 10px", gap: 6, borderBottom: "1px solid var(--border-subtle)", flexShrink: 0 }}>
              <span style={{ width: 16, fontSize: 8, color: "var(--text-muted)" }}>#</span>
              <span style={{ flex: 1, fontSize: 8, color: "var(--text-muted)" }}>基金名称</span>
              <span style={{ width: 48, fontSize: 8, color: "var(--text-muted)", textAlign: "right" }}>{rightColLabel}</span>
              <span style={{ width: 52, fontSize: 8, color: "var(--text-muted)", textAlign: "right" }}>最大回撤</span>
              <span style={{ width: 42, fontSize: 8, color: "var(--text-muted)", textAlign: "right" }}>夏普</span>
            </div>
            <div style={{ flex: 1, overflow: "auto", minHeight: 0 }}>
              {sortedRanking.map((fund, i) => {
                const retVal = fund[sortKey];
                const isUp = retVal >= 0;
                const isFocused = focusedFund?.code === fund.code;
                return (
                  <div key={fund.code} onClick={() => handleFocusFund(fund)}
                    style={{ display: "flex", alignItems: "center", padding: "6px 10px", gap: 6, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                    onMouseEnter={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                    onMouseLeave={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                  >
                    <span style={{ width: 16, fontSize: 10, fontWeight: 600, color: i < 3 ? "var(--down-color)" : "var(--text-muted)", textAlign: "center" }}>{i + 1}</span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <span style={{ fontSize: 10, color: isFocused ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600, display: "block", lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{fund.name}</span>
                      <span style={{ fontSize: 8, color: "var(--text-muted)" }}>{fund.typeLabel} | {fund.manager}</span>
                    </div>
                    <span style={{ width: 48, fontSize: 11, fontWeight: 700, fontFamily: "var(--font-mono)", textAlign: "right", color: isUp ? "var(--up-color)" : "var(--down-color)" }}>{isUp ? "+" : ""}{retVal.toFixed(2)}%</span>
                    <span style={{ width: 52, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--up-color)" }}>{fund.maxDrawdown.toFixed(2)}%</span>
                    <span style={{ width: 42, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: fund.sharpe >= 1 ? "var(--down-color)" : "var(--text-muted)" }}>{fund.sharpe.toFixed(2)}</span>
                    <button
                      onClick={(e) => handleAddToWatchlist(e, fund.code, fund.name, fund.nav)}
                      style={{ width: 18, height: 18, borderRadius: 3, border: "none", background: "transparent", color: "var(--text-muted)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.12s" }}
                      title="加自选"
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--accent-cyan)"; (e.currentTarget as HTMLElement).style.background = "var(--accent-cyan-dim)"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                    >
                      <div style={{ width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <i className="ri-add-line" style={{ fontSize: 11, fontWeight: 700 }}></i>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
            {/* RightPanel 投研引擎 */}
            <RightPanel
              selectedSymbol={rightPanelSymbol}
              alerts={alerts}
              onToggleAlert={toggleAlert}
              onAddAlert={addAlert}
              replayCandle={fundReplayCandle}
              analysisData={analysis}
              analysisLoading={analysisLoading}
            />
          </div>
        </div>

        {/* Bottom */}
        <FundBottomPanels
          bottomTab={bottomTab} setBottomTab={setBottomTab}
          holdingsFundIdx={holdingsFundIdx} setHoldingsFundIdx={setHoldingsFundIdx}
          prices={prices} isMockMode={isMockMode}
          focusedFundCode={focusedFund?.code || null}
          onFocusFund={handleFocusFund}
          navigate={navigate}
          onAddToWatchlist={handleAddToWatchlist}
        />
      </div>
      <KeyboardShortcutsModal open={showKeyboardShortcuts} onClose={() => setShowKeyboardShortcuts(false)} />
      <NotificationManagerModal
        open={showNotificationManager}
        onClose={() => setShowNotificationManager(false)}
        alerts={alerts}
        loading={alertsLoading}
        error={alertsError}
        onToggleAlert={toggleAlert}
        onDeleteAlert={deleteAlert}
        onToast={addToast}
      />
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast-item animate-toast-in" style={{ background: toast.type === "success" ? "var(--accent-cyan)" : "var(--accent-blue)", color: "var(--accent-cyan-contrast)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className={toast.type === "success" ? "ri-checkbox-circle-fill" : "ri-information-fill"} style={{ fontSize: 12 }}></i>
              </div>
              {toast.message}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RankCell({ val, width }: { val: number; width: number }) {
  const isUp = val >= 0;
  return (<span style={{ width, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: isUp ? "var(--up-color)" : "var(--down-color)" }}>{isUp ? "+" : ""}{val.toFixed(2)}%</span>);
}

function FundBottomPanels({ bottomTab, setBottomTab, holdingsFundIdx, setHoldingsFundIdx, prices, isMockMode, focusedFundCode, onFocusFund, navigate, onAddToWatchlist }: { bottomTab: BottomTab; setBottomTab: (t: BottomTab) => void; holdingsFundIdx: number; setHoldingsFundIdx: (i: number) => void; prices: Record<string, any>; isMockMode: boolean; focusedFundCode: string | null; onFocusFund: (fund: any) => void; navigate: ReturnType<typeof useNavigate>; onAddToWatchlist: (e: React.MouseEvent, code: string, name: string, nav: number) => void }) {
  return (
    <div style={{ flexShrink: 0, borderTop: "1px solid var(--border)", background: "var(--panel-bg)", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", gap: 1, padding: "6px 12px", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0, overflowX: "auto" }} className="scrollbar-none">
        {[{ key: "ranking" as const, label: "基金排行" }, { key: "holdings" as const, label: "基金持仓" }, { key: "manager" as const, label: "基金经理" }, { key: "fees" as const, label: "费率" }, { key: "risk" as const, label: "风险等级" }].map((tab) => (
          <button key={tab.key} onClick={() => setBottomTab(tab.key)} className="timeframe-btn" style={{ background: bottomTab === tab.key ? "var(--surface-hover)" : "transparent", color: bottomTab === tab.key ? "var(--text-primary)" : "var(--text-muted)", fontSize: 10, padding: "3px 10px", whiteSpace: "nowrap" }}>{tab.label}</button>
        ))}
      </div>
      <div style={{ maxHeight: 240, overflow: "auto" }}>
        {bottomTab === "ranking" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)" }}>
              {[{ label: "#", width: 24 }, { label: "基金名称", flex: 1.5 }, { label: "类型", width: 48 }, { label: "净值", width: 65, align: "right" as const }, { label: "近1月", width: 58, align: "right" as const }, { label: "近3月", width: 58, align: "right" as const }, { label: "近1年", width: 58, align: "right" as const }, { label: "最大回撤", width: 62, align: "right" as const }, { label: "夏普", width: 48, align: "right" as const }].map((h) => (
                <span key={h.label} style={{ fontSize: 9, color: "var(--text-muted)", fontWeight: 500, flex: h.flex || undefined, width: h.width || undefined, textAlign: h.align || "left", whiteSpace: "nowrap" }}>{h.label}</span>
              ))}
            </div>
            {FUND_RANKING.map((f) => {
              const isFocused = focusedFundCode === f.code;
              return (
                <div key={f.code} onClick={() => onFocusFund(f)}
                  style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                  onMouseEnter={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                  onMouseLeave={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >
                  <span style={{ width: 24, fontSize: 10, fontWeight: 700, color: f.rank <= 3 ? "var(--down-color)" : "var(--text-muted)", textAlign: "center" }}>{f.rank}</span>
                  <div style={{ flex: 1.5, minWidth: 0 }}>
                    <span style={{ fontSize: 10, color: isFocused ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "block" }}>{f.name}</span>
                    <span style={{ fontSize: 8, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{f.code}</span>
                  </div>
                  <span style={{ width: 48, fontSize: 8, color: "var(--text-muted)", background: "var(--surface-hover)", padding: "1px 4px", borderRadius: 2, textAlign: "center" }}>{f.typeLabel}</span>
                  <span style={{ width: 65, fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{f.nav.toFixed(4)}</span>
                  <RankCell val={f.return1m} width={58} />
                  <RankCell val={f.return3m} width={58} />
                  <RankCell val={f.return1y} width={58} />
                  <span style={{ width: 62, fontSize: 10, fontWeight: 500, fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--up-color)" }}>{f.maxDrawdown.toFixed(2)}%</span>
                  <span style={{ width: 48, fontSize: 10, fontWeight: 500, fontFamily: "var(--font-mono)", textAlign: "right", color: f.sharpe >= 1 ? "var(--down-color)" : "var(--text-muted)" }}>{f.sharpe.toFixed(2)}</span>
                  <button
                    onClick={(e) => onAddToWatchlist(e, f.code, f.name, f.nav)}
                    style={{ width: 18, height: 18, borderRadius: 3, border: "none", background: "transparent", color: "var(--text-muted)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.12s" }}
                    title="加自选"
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--accent-cyan)"; (e.currentTarget as HTMLElement).style.background = "var(--accent-cyan-dim)"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                  >
                    <div style={{ width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <i className="ri-add-line" style={{ fontSize: 11, fontWeight: 700 }}></i>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {bottomTab === "holdings" && (
          <div>
            <div style={{ display: "flex", gap: 1, padding: "6px 12px", borderBottom: "1px solid var(--border-subtle)", overflowX: "auto" }} className="scrollbar-none">
              {FUND_HOLDINGS.map((f, i) => (
                <button key={f.fundCode} onClick={() => setHoldingsFundIdx(i)} className="timeframe-btn" style={{ background: holdingsFundIdx === i ? "var(--surface-hover)" : "transparent", color: holdingsFundIdx === i ? "var(--text-primary)" : "var(--text-muted)", fontSize: 10, padding: "3px 10px", whiteSpace: "nowrap" }}>{f.fundName}</button>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)" }}>
              {[{ label: "#", width: 22 }, { label: "股票名称", flex: 1.2 }, { label: "行业", width: 70 }, { label: "权重", width: 65, align: "right" as const }, { label: "涨跌幅", width: 58, align: "right" as const }, { label: "", flex: 1 }].map((h) => (
                <span key={h.label} style={{ fontSize: 9, color: "var(--text-muted)", fontWeight: 500, flex: h.flex || undefined, width: h.width || undefined, textAlign: h.align || "left", whiteSpace: "nowrap" }}>{h.label}</span>
              ))}
            </div>
            {FUND_HOLDINGS[holdingsFundIdx].holdings.map((h, i) => {
              const isUp = h.changePercent >= 0;
              const livePx = !isMockMode ? Object.values(prices).find((p: any) => p.name === h.name) : null;
              const displayChg = livePx ? (livePx as any).changePercent : h.changePercent;
              const displayUp = displayChg >= 0;
              return (
                <div key={h.name}
                  onClick={() => { navigate('/a-share', { state: { focusStock: { code: "", name: h.name, price: 0, changePercent: h.changePercent } } }); }}
                  style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)", transition: "background 0.1s", cursor: "pointer" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >
                  <span style={{ width: 22, fontSize: 9, color: "var(--text-muted)", textAlign: "center" }}>{i + 1}</span>
                  <span style={{ flex: 1.2, fontSize: 10, color: livePx ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{h.name}</span>
                  <span style={{ width: 70, fontSize: 9, color: "var(--text-muted)" }}>{h.sector}</span>
                  <div style={{ width: 65, display: "flex", flexDirection: "column", gap: 1, alignItems: "flex-end" }}>
                    <span style={{ fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)" }}>{h.weight.toFixed(1)}%</span>
                  </div>
                  <span style={{ width: 58, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: displayUp ? "var(--up-color)" : "var(--down-color)" }}>{displayUp ? "+" : ""}{displayChg.toFixed(2)}%</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ height: 6, borderRadius: 3, background: "var(--surface-hover)", overflow: "hidden" }}>
                      <div style={{ width: `${(h.weight / 16) * 100}%`, height: "100%", borderRadius: 3, background: "var(--accent-cyan)", opacity: 0.7, transition: "width 0.3s" }} />
                    </div>
                  </div>
                </div>
              );
            })}
            <div style={{ padding: "6px 12px", display: "flex", gap: 16, borderTop: "1px solid var(--border-subtle)" }}>
              <span style={{ fontSize: 9, color: "var(--text-muted)" }}>前十大重仓占比 <strong style={{ color: "var(--text-primary)" }}>{FUND_HOLDINGS[holdingsFundIdx].holdings.reduce((s, h) => s + h.weight, 0).toFixed(1)}%</strong></span>
            </div>
          </div>
        )}

        {bottomTab === "manager" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)" }}>
              {[{ label: "基金经理", flex: 1.2 }, { label: "所属公司", flex: 1 }, { label: "从业年限", width: 60 }, { label: "在管数量", width: 55 }, { label: "总规模", width: 70, align: "right" as const }, { label: "年化回报", width: 68, align: "right" as const }, { label: "投资风格", width: 80 }, { label: "评级", width: 48, align: "center" as const }].map((h) => (
                <span key={h.label} style={{ fontSize: 9, color: "var(--text-muted)", fontWeight: 500, flex: h.flex || undefined, width: h.width || undefined, textAlign: h.align || "left", whiteSpace: "nowrap" }}>{h.label}</span>
              ))}
            </div>
            {FUND_MANAGERS.map((m) => (
              <div key={m.name} style={{ display: "flex", alignItems: "center", padding: "6px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
              >
                <div style={{ flex: 1.2, display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 26, height: 26, borderRadius: "50%", background: "var(--accent-cyan-dim)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "var(--accent-cyan)" }}>{m.avatarLetter}</span>
                  </div>
                  <span style={{ fontSize: 10, color: "var(--text-primary)", fontWeight: 600, whiteSpace: "nowrap" }}>{m.name}</span>
                </div>
                <span style={{ flex: 1, fontSize: 9, color: "var(--text-muted)" }}>{m.company}</span>
                <span style={{ width: 60, fontSize: 9, color: "var(--text-muted)" }}>{m.tenure}</span>
                <span style={{ width: 55, fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "center" }}>{m.funds}</span>
                <span style={{ width: 70, fontSize: 10, fontWeight: 500, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{m.totalScale}</span>
                <span style={{ width: 68, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: m.avgReturn >= 0 ? "var(--up-color)" : "var(--down-color)" }}>{m.avgReturn >= 0 ? "+" : ""}{m.avgReturn.toFixed(2)}%</span>
                <span style={{ width: 80, fontSize: 9, color: "var(--text-muted)" }}>{m.style}</span>
                <span style={{ width: 48, fontSize: 10, fontWeight: 700, fontFamily: "var(--font-mono)", textAlign: "center", color: m.rating >= 4 ? "#FFD700" : "var(--text-muted)" }}>{"★".repeat(Math.floor(m.rating))}{m.rating % 1 >= 0.5 ? "☆" : ""}</span>
              </div>
            ))}
          </div>
        )}

        {bottomTab === "fees" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)" }}>
              {[{ label: "基金名称", flex: 1.5 }, { label: "申购费", width: 60, align: "right" as const }, { label: "赎回费", width: 60, align: "right" as const }, { label: "管理费", width: 60, align: "right" as const }, { label: "托管费", width: 60, align: "right" as const }, { label: "销售服务费", width: 72, align: "right" as const }, { label: "综合费率", width: 68, align: "right" as const }].map((h) => (
                <span key={h.label} style={{ fontSize: 9, color: "var(--text-muted)", fontWeight: 500, flex: h.flex || undefined, width: h.width || undefined, textAlign: h.align || "left", whiteSpace: "nowrap" }}>{h.label}</span>
              ))}
            </div>
            {FUND_FEES.map((f) => (
              <div key={f.fundCode} style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
              >
                <span style={{ flex: 1.5, fontSize: 10, color: "var(--text-primary)", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.fundName}</span>
                <span style={{ width: 60, fontSize: 10, fontWeight: 500, fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--text-muted)" }}>{f.purchaseRate}</span>
                <span style={{ width: 60, fontSize: 10, fontWeight: 500, fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--text-muted)" }}>{f.redeemRate}</span>
                <span style={{ width: 60, fontSize: 10, fontWeight: 500, fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--text-primary)" }}>{f.mgmtRate}</span>
                <span style={{ width: 60, fontSize: 10, fontWeight: 500, fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--text-muted)" }}>{f.custodyRate}</span>
                <span style={{ width: 72, fontSize: 10, fontWeight: 500, fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--text-muted)" }}>{f.saleRate}</span>
                <span style={{ width: 68, fontSize: 10, fontWeight: 700, fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--accent-cyan)" }}>{f.totalRate}</span>
              </div>
            ))}
            <div style={{ padding: "6px 12px", borderTop: "1px solid var(--border-subtle)" }}>
              <span style={{ fontSize: 9, color: "var(--text-muted)" }}>* 综合费率 = 申购费 + 赎回费 + 管理费 + 托管费 + 销售服务费，实际费用以基金合同为准</span>
            </div>
          </div>
        )}

        {bottomTab === "risk" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)" }}>
              {[{ label: "基金名称", flex: 1.5 }, { label: "风险等级", width: 100 }, { label: "风险评分", width: 60, align: "right" as const }, { label: "年化波动", width: 62, align: "right" as const }, { label: "Beta", width: 48, align: "right" as const }, { label: "Alpha", width: 52, align: "right" as const }, { label: "信息比率", width: 58, align: "right" as const }, { label: "最大回撤", width: 62, align: "right" as const }, { label: "VaR(95%)", width: 62, align: "right" as const }].map((h) => (
                <span key={h.label} style={{ fontSize: 9, color: "var(--text-muted)", fontWeight: 500, flex: h.flex || undefined, width: h.width || undefined, textAlign: h.align || "left", whiteSpace: "nowrap" }}>{h.label}</span>
              ))}
            </div>
            {FUND_RISKS.map((r) => {
              const isHigh = r.riskScore >= 60;
              return (
                <div key={r.fundCode} style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >
                  <span style={{ flex: 1.5, fontSize: 10, color: "var(--text-primary)", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.fundName}</span>
                  <div style={{ width: 100, display: "flex", flexDirection: "column", gap: 2 }}>
                    <span style={{ fontSize: 9, fontWeight: 600, color: isHigh ? "#E35D5D" : "var(--down-color)" }}>{r.riskLevel}</span>
                    <div style={{ height: 4, borderRadius: 2, background: "var(--surface-hover)", overflow: "hidden" }}>
                      <div style={{ width: `${r.riskScore}%`, height: "100%", borderRadius: 2, background: r.riskScore >= 60 ? "#E35D5D" : r.riskScore >= 30 ? "#F5A623" : "var(--down-color)", opacity: 0.85 }} />
                    </div>
                  </div>
                  <span style={{ width: 60, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--text-primary)" }}>{r.riskScore}</span>
                  <span style={{ width: 62, fontSize: 10, fontWeight: 500, fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--text-muted)" }}>{r.volatility}</span>
                  <span style={{ width: 48, fontSize: 10, fontWeight: 500, fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--text-primary)" }}>{r.beta.toFixed(2)}</span>
                  <span style={{ width: 52, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: r.alpha >= 0 ? "var(--up-color)" : "var(--down-color)" }}>{r.alpha >= 0 ? "+" : ""}{r.alpha.toFixed(2)}%</span>
                  <span style={{ width: 58, fontSize: 10, fontWeight: 500, fontFamily: "var(--font-mono)", textAlign: "right", color: r.infoRatio >= 0.5 ? "var(--down-color)" : "var(--text-muted)" }}>{r.infoRatio.toFixed(2)}</span>
                  <span style={{ width: 62, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--up-color)" }}>{r.maxDrawdown.toFixed(2)}%</span>
                  <span style={{ width: 62, fontSize: 10, fontWeight: 500, fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--text-muted)" }}>{r.var95}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}