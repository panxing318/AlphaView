import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import SortableIndexCard from "@/pages/a-share/components/SortableIndexCard";
import TopNav from "@/components/terminal/TopNav";
import ChartArea from "@/components/terminal/ChartArea";
import RightPanel from "@/components/terminal/RightPanel";
import SortableHeader from "@/components/base/SortableHeader";
import KeyboardShortcutsModal from "@/components/terminal/KeyboardShortcutsModal";
import ChartSettingsModal, { defaultSettings, type ChartSettings } from "@/components/terminal/ChartSettingsModal";
import IndicatorPreferencesModal, { defaultPresets, type IndicatorPreset } from "@/components/terminal/IndicatorPreferencesModal";
import type { Candlestick } from "@/mocks/terminalData";
import { useAuth } from "@/hooks/useAuth";
import { useMarketPrices } from "@/hooks/useMarketPrices";
import { useAlerts, useWatchlist } from "@/hooks/useWatchlist";
import NotificationManagerModal from "@/components/terminal/NotificationManagerModal";
import { supabase } from "@/lib/supabase";
import type React from "react";

// ── 六大指数实时行情模板 ──
const INDEX_DATA = [
  { code: "000001", name: "上证指数", price: 3382.74, change: 12.56, changePercent: 0.37, high: 3391.52, low: 3368.30, volume: "3.82亿手", amount: "4528亿" },
  { code: "399001", name: "深证成指", price: 10845.62, change: -28.34, changePercent: -0.26, high: 10892.17, low: 10820.55, volume: "4.51亿手", amount: "6125亿" },
  { code: "399006", name: "创业板指", price: 2218.45, change: 35.82, changePercent: 1.64, high: 2225.30, low: 2180.12, volume: "1.68亿手", amount: "2935亿" },
  { code: "000688", name: "科创50", price: 1024.38, change: 18.92, changePercent: 1.88, high: 1028.60, low: 1002.15, volume: "0.62亿手", amount: "682亿" },
  { code: "899050", name: "北证50", price: 1136.20, change: -8.45, changePercent: -0.74, high: 1150.88, low: 1130.05, volume: "0.18亿手", amount: "124亿" },
  { code: "000300", name: "沪深300", price: 3976.58, change: 5.20, changePercent: 0.13, high: 3985.44, low: 3968.10, volume: "1.95亿手", amount: "2890亿" },
];

// ── 涨幅榜 ──
const TOP_GAINERS = [
  { code: "300888", name: "稳健医疗", price: 76.50, changePercent: 20.00 },
  { code: "688256", name: "寒武纪", price: 268.40, changePercent: 16.85 },
  { code: "002230", name: "科大讯飞", price: 48.62, changePercent: 10.02 },
  { code: "600536", name: "中国软件", price: 42.18, changePercent: 10.01 },
  { code: "300750", name: "宁德时代", price: 215.30, changePercent: 8.45 },
  { code: "688981", name: "中芯国际", price: 62.88, changePercent: 7.92 },
  { code: "002475", name: "立讯精密", price: 36.20, changePercent: 7.16 },
  { code: "601012", name: "隆基绿能", price: 18.55, changePercent: 6.74 },
];

// ── 跌幅榜 ──
const TOP_LOSERS = [
  { code: "600519", name: "贵州茅台", price: 1682.00, changePercent: -3.52 },
  { code: "000858", name: "五粮液", price: 132.50, changePercent: -3.28 },
  { code: "000568", name: "泸州老窖", price: 172.30, changePercent: -3.15 },
  { code: "603259", name: "药明康德", price: 45.62, changePercent: -2.98 },
  { code: "300059", name: "东方财富", price: 16.38, changePercent: -2.67 },
  { code: "002415", name: "海康威视", price: 30.20, changePercent: -2.34 },
  { code: "600276", name: "恒瑞医药", price: 42.80, changePercent: -2.18 },
  { code: "601318", name: "中国平安", price: 48.15, changePercent: -1.92 },
];

// ── 成交额榜 ──
const TOP_VOLUME = [
  { code: "300750", name: "宁德时代", amount: "128.5亿", price: 215.30, changePercent: 8.45 },
  { code: "600519", name: "贵州茅台", amount: "95.2亿", price: 1682.00, changePercent: -3.52 },
  { code: "002230", name: "科大讯飞", amount: "82.6亿", price: 48.62, changePercent: 10.02 },
  { code: "000858", name: "五粮液", amount: "67.8亿", price: 132.50, changePercent: -3.28 },
  { code: "300059", name: "东方财富", amount: "58.3亿", price: 16.38, changePercent: -2.67 },
  { code: "688256", name: "寒武纪", amount: "52.1亿", price: 268.40, changePercent: 16.85 },
  { code: "601012", name: "隆基绿能", amount: "45.9亿", price: 18.55, changePercent: 6.74 },
  { code: "000001", name: "平安银行", amount: "38.7亿", price: 11.45, changePercent: 0.88 },
];

// ── 换手率榜 ──
const TOP_TURNOVER = [
  { code: "300888", name: "稳健医疗", turnoverRate: "32.5%", price: 76.50, changePercent: 20.00 },
  { code: "688256", name: "寒武纪", turnoverRate: "18.2%", price: 268.40, changePercent: 16.85 },
  { code: "301236", name: "软通动力", turnoverRate: "15.8%", price: 52.30, changePercent: 5.62 },
  { code: "688041", name: "海光信息", turnoverRate: "14.6%", price: 88.50, changePercent: 4.88 },
  { code: "300624", name: "万兴科技", turnoverRate: "12.9%", price: 72.15, changePercent: 3.45 },
  { code: "002261", name: "拓维信息", turnoverRate: "11.5%", price: 18.90, changePercent: 6.78 },
  { code: "688111", name: "金山办公", turnoverRate: "10.8%", price: 285.60, changePercent: -0.45 },
  { code: "300502", name: "新易盛", turnoverRate: "9.6%", price: 95.20, changePercent: 2.15 },
];

// ── 行业板块（带完整领涨股数据便于点击聚焦）──
const INDUSTRY_SECTORS: { name: string; change: number; leading: string; leadingCode: string; leadingPrice: number; leadingChangePct: number }[] = [
  { name: "半导体", change: 5.82, leading: "寒武纪", leadingCode: "688256", leadingPrice: 268.40, leadingChangePct: 16.85 },
  { name: "软件开发", change: 3.45, leading: "科大讯飞", leadingCode: "002230", leadingPrice: 48.62, leadingChangePct: 10.02 },
  { name: "医疗器械", change: 3.20, leading: "稳健医疗", leadingCode: "300888", leadingPrice: 76.50, leadingChangePct: 20.00 },
  { name: "新能源", change: 2.88, leading: "宁德时代", leadingCode: "300750", leadingPrice: 215.30, leadingChangePct: 8.45 },
  { name: "消费电子", change: 2.15, leading: "立讯精密", leadingCode: "002475", leadingPrice: 36.20, leadingChangePct: 7.16 },
  { name: "军工", change: 1.92, leading: "中航沈飞", leadingCode: "600760", leadingPrice: 58.30, leadingChangePct: 4.25 },
  { name: "汽车零部件", change: 1.56, leading: "华域汽车", leadingCode: "600741", leadingPrice: 22.80, leadingChangePct: 3.68 },
  { name: "光伏设备", change: 1.38, leading: "隆基绿能", leadingCode: "601012", leadingPrice: 18.55, leadingChangePct: 6.74 },
  { name: "白酒", change: -1.82, leading: "贵州茅台", leadingCode: "600519", leadingPrice: 1682.00, leadingChangePct: -3.52 },
  { name: "医药商业", change: -0.95, leading: "药明康德", leadingCode: "603259", leadingPrice: 45.62, leadingChangePct: -2.98 },
  { name: "银行", change: -0.62, leading: "招商银行", leadingCode: "600036", leadingPrice: 38.50, leadingChangePct: -0.48 },
  { name: "保险", change: -0.48, leading: "中国平安", leadingCode: "601318", leadingPrice: 48.15, leadingChangePct: -1.92 },
];

// ── 概念板块 ──
const CONCEPT_SECTORS: { name: string; change: number; leading: string; leadingCode: string; leadingPrice: number; leadingChangePct: number }[] = [
  { name: "AI 算力", change: 8.35, leading: "寒武纪", leadingCode: "688256", leadingPrice: 268.40, leadingChangePct: 16.85 },
  { name: "先进封装", change: 6.72, leading: "中芯国际", leadingCode: "688981", leadingPrice: 62.88, leadingChangePct: 7.92 },
  { name: "智能驾驶", change: 4.58, leading: "德赛西威", leadingCode: "002920", leadingPrice: 128.50, leadingChangePct: 5.68 },
  { name: "数据要素", change: 4.12, leading: "拓尔思", leadingCode: "300229", leadingPrice: 18.60, leadingChangePct: 6.25 },
  { name: "机器视觉", change: 3.85, leading: "海康威视", leadingCode: "002415", leadingPrice: 30.20, leadingChangePct: -2.34 },
  { name: "工业母机", change: 3.20, leading: "华中数控", leadingCode: "300161", leadingPrice: 42.80, leadingChangePct: 4.52 },
  { name: "光刻机", change: 2.95, leading: "张江高科", leadingCode: "600895", leadingPrice: 22.35, leadingChangePct: 3.88 },
  { name: "低空经济", change: 2.68, leading: "中信海直", leadingCode: "000099", leadingPrice: 15.80, leadingChangePct: 5.25 },
  { name: "量子计算", change: 2.15, leading: "国盾量子", leadingCode: "688027", leadingPrice: 185.60, leadingChangePct: 4.15 },
  { name: "合成生物", change: 1.82, leading: "凯赛生物", leadingCode: "688065", leadingPrice: 68.20, leadingChangePct: 3.42 },
  { name: "白酒概念", change: -1.65, leading: "贵州茅台", leadingCode: "600519", leadingPrice: 1682.00, leadingChangePct: -3.52 },
  { name: "预制菜", change: -0.88, leading: "安井食品", leadingCode: "603345", leadingPrice: 128.50, leadingChangePct: -1.25 },
];

// ── 资金流向 ──
const FUND_FLOW = { mainIn: 86.5, mainOut: 72.3, retailIn: 215.8, retailOut: 198.2, netNorth: 12.8 };

// ── 涨跌家数 ──
const MARKET_BREADTH = { up: 2856, down: 1824, flat: 342, limitUp: 68, limitDown: 12 };

type SortDir = "asc" | "desc";
type RankingSortField = "changePercent" | "price" | "amount" | "turnoverRate";

export default function ASharePage() {
  const location = useLocation();
  const [selectedIndex, setSelectedIndex] = useState(INDEX_DATA[0]);
  const [rankingTab, setRankingTab] = useState<"gainers" | "losers" | "volume" | "turnover">("gainers");
  const [rankingSortField, setRankingSortField] = useState<RankingSortField>("changePercent");
  const [rankingSortDir, setRankingSortDir] = useState<SortDir>("desc");
  const [industrySortDir, setIndustrySortDir] = useState<SortDir>("desc");
  const [conceptSortDir, setConceptSortDir] = useState<SortDir>("desc");
  const [focusedStock, setFocusedStock] = useState<{ code: string; name: string; price: number; changePercent: number } | null>(null);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [showNotificationManager, setShowNotificationManager] = useState(false);
  const [chartSettings, setChartSettings] = useState<ChartSettings>(defaultSettings);
  const [showChartSettings, setShowChartSettings] = useState(false);
  const [showIndicatorPreferences, setShowIndicatorPreferences] = useState(false);
  const [indicatorPresets, setIndicatorPresets] = useState<IndicatorPreset[]>(defaultPresets);
  const prevPricesRef = useRef<Record<string, number>>({});

  // Replay candle sync → RightPanel
  const [replayCandle, setReplayCandle] = useState<Candlestick | null>(null);

  // Alerts
  const { alerts, loading: alertsLoading, error: alertsError, toggleAlert, addAlert, deleteAlert } = useAlerts();

  // ── Index card drag-and-drop order ──
  const DEFAULT_INDEX_ORDER = INDEX_DATA.map((i) => i.code);
  const STORAGE_KEY = "ashare_index_order";

  const [indexOrder, setIndexOrder] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: string[] = JSON.parse(saved);
        if (parsed.length === DEFAULT_INDEX_ORDER.length && parsed.every((c) => DEFAULT_INDEX_ORDER.includes(c))) {
          return parsed;
        }
      }
    } catch { /* ignore */ }
    return DEFAULT_INDEX_ORDER;
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // ── Auth + Realtime (must be before any hook that references user) ──
  const { user } = useAuth();
  const { prices, isConnected, tickCount } = useMarketPrices();
  const isMockMode = !user;

  // Watchlist (must be after prices / isMockMode)
  const { addItem } = useWatchlist(isMockMode ? undefined : prices);

  const persistIndexOrder = useCallback(async (order: string[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
    if (user) {
      try {
        const dbKey = `${STORAGE_KEY}_${user.id}`;
        await supabase.from("user_preferences").upsert(
          { key: dbKey, value: order as unknown as Record<string, unknown>, updated_at: new Date().toISOString() },
          { onConflict: "key" },
        );
      } catch { /* silent fail */ }
    }
  }, [user]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setIndexOrder((prev) => {
        const oldIndex = prev.indexOf(active.id as string);
        const newIndex = prev.indexOf(over.id as string);
        const next = arrayMove(prev, oldIndex, newIndex);
        persistIndexOrder(next);
        return next;
      });
    }
  }, [persistIndexOrder]);

  // Load persisted order from Supabase when user logs in
  useEffect(() => {
    if (!user) return;
    const dbKey = `${STORAGE_KEY}_${user.id}`;
    supabase.from("user_preferences").select("value").eq("key", dbKey).maybeSingle().then(({ data }) => {
      if (data?.value && Array.isArray(data.value)) {
        const remote = data.value as string[];
        if (remote.length === DEFAULT_INDEX_ORDER.length && remote.every((c) => DEFAULT_INDEX_ORDER.includes(c))) {
          setIndexOrder(remote);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(remote));
        }
      }
    }).catch(() => {});
  }, [user]);

  // Simple toast
  const [toasts, setToasts] = useState<{ id: number; message: string; type: "success" | "info" }[]>([]);
  const addToast = useCallback((message: string, type: "success" | "info" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2500);
  }, []);

  // Build RightPanel compatible symbol
  const rightPanelSymbol = {
    code: focusedStock?.code || selectedIndex.code,
    name: focusedStock?.name || selectedIndex.name,
    price: focusedStock?.price || selectedIndex.price,
    change: 0,
    changePercent: focusedStock?.changePercent || selectedIndex.changePercent,
    prevClose: 0,
    high: 0,
    low: 0,
    volume: "",
    amount: "",
    id: 0,
    group: "stock" as const,
    addedAt: new Date().toISOString(),
  };

  // Handle fund page → A-share focus navigation
  useEffect(() => {
    const state = location.state as { focusStock?: { code: string; name: string; price: number; changePercent: number } } | null;
    if (state?.focusStock) {
      setFocusedStock(state.focusStock);
      window.history.replaceState({}, "");
    }
  }, []);

  // Merge realtime prices into index data
  const mergedIndexData = useMemo(() => {
    return INDEX_DATA.map((idx) => {
      const live = prices[idx.code];
      if (!isMockMode && live) {
        return {
          ...idx,
          price: live.price,
          change: live.change,
          changePercent: live.changePercent,
          high: live.high,
          low: live.low,
          volume: live.volume || idx.volume,
          amount: live.turnover || idx.amount,
        };
      }
      return idx;
    });
  }, [prices, isMockMode]);

  // Reorder merged data by user-defined indexOrder
  const orderedIndexData = useMemo(() => {
    const map = new Map(mergedIndexData.map((i) => [i.code, i]));
    return indexOrder.map((code) => map.get(code)).filter(Boolean) as typeof mergedIndexData;
  }, [mergedIndexData, indexOrder]);

  // Keep selectedIndex in sync with merged data
  const activeIndex = useMemo(() => {
    const found = mergedIndexData.find((i) => i.code === selectedIndex.code);
    return found || mergedIndexData[0];
  }, [mergedIndexData, selectedIndex.code]);

  // Merge realtime into ranking data
  const mergeRankingItem = (item: { code: string; name: string; price: number; changePercent: number; [key: string]: any }) => {
    const live = prices[item.code];
    if (!isMockMode && live) {
      return { ...item, price: live.price, changePercent: live.changePercent };
    }
    return item;
  };

  const mergedGainers = useMemo(() => TOP_GAINERS.map(mergeRankingItem), [prices, isMockMode]);
  const mergedLosers = useMemo(() => TOP_LOSERS.map(mergeRankingItem), [prices, isMockMode]);
  const mergedVolume = useMemo(() => TOP_VOLUME.map(mergeRankingItem), [prices, isMockMode]);
  const mergedTurnover = useMemo(() => TOP_TURNOVER.map(mergeRankingItem), [prices, isMockMode]);

  // Sorted ranking data
  const getRankingData = () => {
    const raw =
      rankingTab === "gainers" ? mergedGainers :
      rankingTab === "losers" ? mergedLosers :
      rankingTab === "volume" ? mergedVolume : mergedTurnover;

    const data = [...raw];
    data.sort((a, b) => {
      let vA: number, vB: number;
      if (rankingSortField === "amount") {
        vA = parseFloat(a.amount);
        vB = parseFloat(b.amount);
      } else if (rankingSortField === "turnoverRate") {
        vA = parseFloat(a.turnoverRate);
        vB = parseFloat(b.turnoverRate);
      } else if (rankingSortField === "price") {
        vA = a.price;
        vB = b.price;
      } else {
        vA = a.changePercent;
        vB = b.changePercent;
      }
      return rankingSortDir === "desc" ? vB - vA : vA - vB;
    });
    return data;
  };

  const handleRankingSort = (field: RankingSortField) => {
    if (rankingSortField === field) {
      setRankingSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setRankingSortField(field);
      setRankingSortDir("desc");
    }
  };

  const rankingData = getRankingData();

  // Sorted industry sectors
  const sortedIndustrySectors = useMemo(() => {
    return [...INDUSTRY_SECTORS].sort((a, b) =>
      industrySortDir === "desc" ? b.change - a.change : a.change - b.change
    );
  }, [industrySortDir]);

  // Sorted concept sectors
  const sortedConceptSectors = useMemo(() => {
    return [...CONCEPT_SECTORS].sort((a, b) =>
      conceptSortDir === "desc" ? b.change - a.change : a.change - b.change
    );
  }, [conceptSortDir]);

  // Handle clicking a ranking item → focus that stock in chart
  const handleRankingItemClick = (item: any) => {
    setFocusedStock({
      code: item.code,
      name: item.name,
      price: item.price,
      changePercent: item.changePercent,
    });
  };

  // Handle clicking an industry sector → focus its leading stock
  const handleIndustryClick = (sector: typeof INDUSTRY_SECTORS[0]) => {
    setFocusedStock({
      code: sector.leadingCode,
      name: sector.leading,
      price: sector.leadingPrice,
      changePercent: sector.leadingChangePct,
    });
  };

  // Handle clicking a concept sector → focus its leading stock
  const handleConceptClick = (sector: typeof CONCEPT_SECTORS[0]) => {
    setFocusedStock({
      code: sector.leadingCode,
      name: sector.leading,
      price: sector.leadingPrice,
      changePercent: sector.leadingChangePct,
    });
  };

  // Handle adding a stock to watchlist
  const handleAddToWatchlist = async (e: React.MouseEvent, code: string, name: string, price: number, changePercent: number) => {
    e.stopPropagation();
    if (isMockMode) {
      addToast("请先登录后再添加自选", "info");
      return;
    }
    try {
      const miniData = Array.from({ length: 30 }, () => price * (1 + (Math.random() - 0.5) * 0.02));
      await addItem(code, name, "stock", miniData);
      addToast(`已添加 ${name} 到自选列表`);
    } catch {
      addToast("添加失败，请稍后重试", "info");
    }
  };

  // Detect price changes for animation
  const getPriceFlashClass = (code: string, price: number) => {
    const prev = prevPricesRef.current[code];
    prevPricesRef.current[code] = price;
    if (prev === undefined || prev === price) return "";
    return price > prev ? "price-flash-up" : "price-flash-down";
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", width: "100vw", background: "var(--terminal-bg)", overflow: "hidden" }}>
      <TopNav onOpenKeyboardShortcuts={() => setShowKeyboardShortcuts(true)} onOpenNotificationManager={() => setShowNotificationManager(true)} onOpenChartSettings={() => setShowChartSettings(true)} onOpenIndicatorPreferences={() => setShowIndicatorPreferences(true)} />

      {/* ── Connection Status Bar ── */}
      <div
        style={{
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          height: 20, flexShrink: 0,
          background: isMockMode ? "rgba(240,136,62,0.06)" : (isConnected ? "var(--down-bg)" : "var(--warning-bg)"),
          borderBottom: `1px solid ${isMockMode ? "rgba(240,136,62,0.2)" : (isConnected ? "rgba(76,175,80,0.2)" : "rgba(245,166,35,0.2)")}`,
        }}
      >
        <div style={{
          width: 6, height: 6, borderRadius: "50%",
          background: isMockMode ? "#F0883E" : (isConnected ? "var(--down-color)" : "var(--warning)"),
          animation: isMockMode ? "none" : (isConnected ? "pulse-dot 1.5s ease-in-out infinite" : "none"),
        }} />
        <span style={{ fontSize: 9, color: isMockMode ? "#F0883E" : (isConnected ? "var(--down-color)" : "var(--warning)"), fontFamily: "var(--font-mono)", fontWeight: 500 }}>
          {isMockMode ? "离线演示模式 - 登录后获取实时行情" : (isConnected ? `行情实时推送中 · TICK #${tickCount}` : "行情连接中...")}
        </span>
      </div>

      {/* ═══════════════ CONTENT ═══════════════ */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0, overflow: "auto" }}>

        {/* ─── INDEX CARDS ROW ─── */}
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={indexOrder} strategy={horizontalListSortingStrategy}>
            <div
              style={{ display: "flex", gap: 8, padding: "10px 12px", flexShrink: 0, overflowX: "auto", borderBottom: "1px solid var(--border)" }}
              className="scrollbar-none"
            >
              {orderedIndexData.map((idx) => {
                const isSelected = selectedIndex.code === idx.code;
                return (
                  <SortableIndexCard
                    key={idx.code}
                    code={idx.code}
                    name={idx.name}
                    price={idx.price}
                    changePercent={idx.changePercent}
                    high={idx.high}
                    low={idx.low}
                    isSelected={isSelected}
                    flashClass={getPriceFlashClass(idx.code, idx.price)}
                    onSelect={() => { setSelectedIndex(idx); setFocusedStock(null); }}
                  />
                );
              })}
            </div>
          </SortableContext>
        </DndContext>

        {/* ─── MAIN CHART + RANKINGS ─── */}
        <div className="flex flex-col lg:flex-row" style={{ flex: 1, minHeight: 0, overflow: "hidden" }}>

          {/* Chart Area */}
          <div className="flex-1" style={{ minWidth: 0, display: "flex", flexDirection: "column", overflow: "hidden", borderRight: "1px solid var(--border)" }}>
            {focusedStock && (
              <div style={{
                display: "flex", alignItems: "center", padding: "3px 12px",
                background: "var(--surface-hover)", borderBottom: "1px solid var(--border-subtle)",
                flexShrink: 0, gap: 8,
              }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: "var(--accent-cyan)" }}>
                  聚焦 {focusedStock.name} ({focusedStock.code})
                </span>
                <button onClick={() => setFocusedStock(null)}
                  style={{ fontSize: 9, color: "var(--text-muted)", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border)", borderRadius: 3, padding: "1px 8px", cursor: "pointer", whiteSpace: "nowrap" }}>
                  <i className="ri-arrow-go-back-line" style={{ fontSize: 9, marginRight: 3 }}></i>返回指数
                </button>
              </div>
            )}
            <ChartArea
              onAddAlert={() => {}}
              symbolCode={focusedStock?.code || selectedIndex.code}
              symbolPrice={focusedStock ? {
                code: focusedStock.code,
                name: focusedStock.name,
                price: focusedStock.price,
                prevClose: focusedStock.price / (1 + focusedStock.changePercent / 100),
                change: focusedStock.price - focusedStock.price / (1 + focusedStock.changePercent / 100),
                changePercent: focusedStock.changePercent,
                high: focusedStock.price * 1.02,
                low: focusedStock.price * 0.98,
              } : {
                code: activeIndex.code,
                name: activeIndex.name,
                price: activeIndex.price,
                prevClose: activeIndex.price / (1 + activeIndex.changePercent / 100),
                change: activeIndex.change,
                changePercent: activeIndex.changePercent,
                high: activeIndex.high,
                low: activeIndex.low,
              }}
              onReplayTick={setReplayCandle}
              chartSettings={chartSettings}
            />
          </div>

          {/* Rankings Sidebar + RightPanel */}
          <div className="w-full lg:w-[290px]" style={{ flexShrink: 0, display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--panel-bg)" }}>
            {/* Ranking tabs */}
            <div style={{
              display: "flex", gap: 1, padding: "4px 6px",
              borderBottom: "1px solid var(--border-subtle)", flexShrink: 0, alignItems: "center",
            }}>
              {[
                { key: "gainers" as const, label: "涨幅榜" },
                { key: "losers" as const, label: "跌幅榜" },
                { key: "volume" as const, label: "成交额" },
                { key: "turnover" as const, label: "换手率" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => { setRankingTab(tab.key); setRankingSortField(tab.key === "volume" ? "amount" : tab.key === "turnover" ? "turnoverRate" : "changePercent"); setRankingSortDir("desc"); }}
                  className="timeframe-btn"
                  style={{
                    background: rankingTab === tab.key ? "var(--surface-hover)" : "transparent",
                    color: rankingTab === tab.key ? "var(--text-primary)" : "var(--text-muted)",
                    fontSize: 10, padding: "3px 7px",
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {/* Column headers */}
            <div style={{ display: "flex", alignItems: "center", padding: "5px 10px", gap: 6, borderBottom: "1px solid var(--border-subtle)", flexShrink: 0 }}>
              <span style={{ width: 18, fontSize: 8, color: "var(--text-muted)", textAlign: "center" }}>#</span>
              <span style={{ flex: 1, fontSize: 8, color: "var(--text-muted)" }}>代码/名称</span>
              {(() => {
                const sortFields: { label: string; width: number; field: RankingSortField }[] = [
                  { label: "最新价", width: 58, field: "price" },
                  { label: "涨跌幅", width: 58, field: "changePercent" },
                ];
                if (rankingTab === "volume") sortFields.push({ label: "成交额", width: 55, field: "amount" });
                if (rankingTab === "turnover") sortFields.push({ label: "换手率", width: 48, field: "turnoverRate" });
                return sortFields.map((sf) => (
                  <SortableHeader
                    key={sf.field}
                    label={sf.label}
                    field={sf.field}
                    currentField={rankingSortField}
                    sortDir={rankingSortDir}
                    width={sf.width}
                    fontSize={8}
                    onClick={() => handleRankingSort(sf.field)}
                  />
                ));
              })()}
            </div>
            {/* Ranking list + RightPanel */}
            <div style={{ flex: 1, overflow: "auto", minHeight: 0 }}>
              {rankingData.map((item, i) => {
                const isUp = item.changePercent >= 0;
                const isFocused = focusedStock?.code === item.code;
                return (
                  <div
                    key={item.code}
                    onClick={() => handleRankingItemClick(item)}
                    style={{
                      display: "flex", alignItems: "center",
                      padding: "5px 10px", gap: 6,
                      borderBottom: "1px solid var(--border-subtle)",
                      cursor: "pointer",
                      transition: "background 0.1s",
                      background: isFocused ? "var(--surface-hover)" : "transparent",
                      borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent",
                    }}
                    onMouseEnter={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                    onMouseLeave={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                  >
                    {/* Rank */}
                    <span style={{
                      width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center",
                      borderRadius: 3, fontSize: 10, fontWeight: 700, flexShrink: 0,
                      background: i < 3 ? (rankingTab === "losers" ? "rgba(248,81,73,0.12)" : "rgba(63,185,80,0.12)") : "transparent",
                      color: i < 3 ? (rankingTab === "losers" ? "var(--up-color)" : "var(--down-color)") : "var(--text-muted)",
                    }}>
                      {i + 1}
                    </span>

                    {/* Code + Name */}
                    <div style={{ minWidth: 0, flex: 1, display: "flex", flexDirection: "column" }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: isFocused ? "var(--accent-cyan)" : "var(--text-primary)", fontFamily: "var(--font-mono)", lineHeight: 1.3 }}>{item.code}</span>
                      <span style={{ fontSize: 10, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", lineHeight: 1.3 }}>{item.name}</span>
                    </div>

                    {/* Extra data */}
                    {"amount" in item && (
                      <span style={{ width: 55, fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right", whiteSpace: "nowrap", flexShrink: 0 }}>
                        {item.amount}
                      </span>
                    )}
                    {"turnoverRate" in item && (
                      <span style={{ width: 48, fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right", whiteSpace: "nowrap", flexShrink: 0 }}>
                        {item.turnoverRate}
                      </span>
                    )}
                    {!("amount" in item) && !("turnoverRate" in item) && (
                      <span style={{ width: 58, fontSize: 11, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right", flexShrink: 0 }}>
                        {item.price.toFixed(2)}
                      </span>
                    )}

                    {/* Change */}
                    <span style={{
                      fontSize: 11, fontWeight: 600, fontFamily: "var(--font-mono)",
                      color: isUp ? "var(--up-color)" : "var(--down-color)",
                      width: 58, textAlign: "right", flexShrink: 0,
                    }}>
                      {isUp ? "+" : ""}{item.changePercent.toFixed(2)}%
                    </span>
                  </div>
                );
              })}
              {/* RightPanel 投研引擎 */}
              <RightPanel
                selectedSymbol={rightPanelSymbol}
                alerts={alerts}
                onToggleAlert={toggleAlert}
                onAddAlert={addAlert}
                onToast={addToast}
                replayCandle={replayCandle}
              />
          </div>
        </div>
      </div>

        {/* ─── BOTTOM PANELS ─── */}
        <div
          className="flex flex-col lg:flex-row gap-2 lg:gap-8 scrollbar-none"
          style={{ padding: "10px 12px", flexShrink: 0, overflowX: "auto", borderTop: "1px solid var(--border)" }}
        >
          {/* 行业板块 */}
          <div style={{
            minWidth: 340, flex: 1,
            border: "1px solid var(--border)", borderRadius: 6,
            background: "var(--card-bg)", overflow: "hidden",
            display: "flex", flexDirection: "column",
          }}>
            <div style={{ padding: "6px 12px", borderBottom: "1px solid var(--border-subtle)" }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-primary)" }}>行业板块</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", padding: "3px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)", flexShrink: 0 }}>
              <span style={{ fontSize: 8, color: "var(--text-muted)", width: 70 }}>板块名称</span>
              <span style={{ flex: 1 }} />
              <SortableHeader label="涨跌幅" field="change" currentField="change" sortDir={industrySortDir} width={52} fontSize={8} onClick={() => setIndustrySortDir(industrySortDir === "desc" ? "asc" : "desc")} />
              <span style={{ fontSize: 8, color: "var(--text-muted)", width: 60, textAlign: "right" }}>领涨股</span>
              <span style={{ width: 20 }} />
            </div>
            <div style={{ flex: 1, overflow: "auto", padding: "4px 0" }}>
              {sortedIndustrySectors.map((s) => {
                const isUp = s.change >= 0;
                const isLeadingFocused = focusedStock?.code === s.leadingCode;
                return (
                  <div key={s.name}
                    onClick={() => handleIndustryClick(s)}
                    style={{ display: "flex", alignItems: "center", padding: "4px 12px", gap: 8, cursor: "pointer", transition: "background 0.1s", background: isLeadingFocused ? "var(--surface-hover)" : "transparent", borderLeft: isLeadingFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                    onMouseEnter={(e) => { if (!isLeadingFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                    onMouseLeave={(e) => { if (!isLeadingFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                  >
                    <span style={{ fontSize: 11, color: "var(--text-secondary)", width: 70, whiteSpace: "nowrap" }}>{s.name}</span>
                    <div style={{ flex: 1, height: 4, borderRadius: 2, background: "var(--surface-hover)", overflow: "hidden" }}>
                      <div style={{
                        height: "100%", borderRadius: 2,
                        width: `${Math.min(Math.abs(s.change) * 8, 100)}%`,
                        background: isUp ? "var(--up-color)" : "var(--down-color)",
                        opacity: 0.5,
                      }} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 600, fontFamily: "var(--font-mono)", color: isUp ? "var(--up-color)" : "var(--down-color)", width: 52, textAlign: "right" }}>
                      {isUp ? "+" : ""}{s.change.toFixed(2)}%
                    </span>
                    <span style={{ fontSize: 10, color: isLeadingFocused ? "var(--accent-cyan)" : "var(--text-muted)", width: 60, textAlign: "right", whiteSpace: "nowrap", fontWeight: isLeadingFocused ? 600 : 400 }}>
                      {s.leading}
                    </span>
                    <button
                      onClick={(e) => handleAddToWatchlist(e, s.leadingCode, s.leading, s.leadingPrice, s.leadingChangePct)}
                      style={{
                        width: 20, height: 20, borderRadius: 3,
                        border: "none", background: "transparent",
                        color: "var(--text-muted)", cursor: "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0, transition: "all 0.12s",
                      }}
                      title="加自选"
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--accent-cyan)"; (e.currentTarget as HTMLElement).style.background = "var(--accent-cyan-dim)"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                    >
                      <div style={{ width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <i className="ri-add-line" style={{ fontSize: 12, fontWeight: 700 }}></i>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 概念板块 */}
          <div style={{
            minWidth: 260, flex: 0.7,
            border: "1px solid var(--border)", borderRadius: 6,
            background: "var(--card-bg)", overflow: "hidden",
            display: "flex", flexDirection: "column",
          }}>
            <div style={{ padding: "6px 12px", borderBottom: "1px solid var(--border-subtle)" }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-primary)" }}>概念板块</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", padding: "3px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)", flexShrink: 0 }}>
              <span style={{ fontSize: 8, color: "var(--text-muted)", flex: 1 }}>板块名称</span>
              <span style={{ fontSize: 8, color: "var(--text-muted)", width: 62, textAlign: "right" }}>领涨股</span>
              <SortableHeader label="涨跌幅" field="change" currentField="change" sortDir={conceptSortDir} fontSize={8} onClick={() => setConceptSortDir(conceptSortDir === "desc" ? "asc" : "desc")} />
              <span style={{ width: 20 }} />
            </div>
            <div style={{ flex: 1, overflow: "auto", padding: "4px 0" }}>
              {sortedConceptSectors.map((s) => {
                const isUp = s.change >= 0;
                const isLeadingFocused = focusedStock?.code === s.leadingCode;
                return (
                  <div key={s.name}
                    onClick={() => handleConceptClick(s)}
                    style={{ display: "flex", alignItems: "center", padding: "4px 12px", gap: 8, cursor: "pointer", transition: "background 0.1s", background: isLeadingFocused ? "var(--surface-hover)" : "transparent", borderLeft: isLeadingFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                    onMouseEnter={(e) => { if (!isLeadingFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                    onMouseLeave={(e) => { if (!isLeadingFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                  >
                    <span style={{ fontSize: 11, color: "var(--text-secondary)", flex: 1, whiteSpace: "nowrap" }}>{s.name}</span>
                    <span style={{ fontSize: 10, color: isLeadingFocused ? "var(--accent-cyan)" : "var(--text-muted)", width: 62, textAlign: "right", whiteSpace: "nowrap", fontWeight: isLeadingFocused ? 600 : 400 }}>
                      {s.leading}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 600, fontFamily: "var(--font-mono)", color: isUp ? "var(--up-color)" : "var(--down-color)" }}>
                      {isUp ? "+" : ""}{s.change.toFixed(2)}%
                    </span>
                    <button
                      onClick={(e) => handleAddToWatchlist(e, s.leadingCode, s.leading, s.leadingPrice, s.leadingChangePct)}
                      style={{
                        width: 20, height: 20, borderRadius: 3,
                        border: "none", background: "transparent",
                        color: "var(--text-muted)", cursor: "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0, transition: "all 0.12s",
                      }}
                      title="加自选"
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--accent-cyan)"; (e.currentTarget as HTMLElement).style.background = "var(--accent-cyan-dim)"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                    >
                      <div style={{ width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <i className="ri-add-line" style={{ fontSize: 12, fontWeight: 700 }}></i>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 资金流向 */}
          <div style={{
            minWidth: 240, flex: 0.65,
            border: "1px solid var(--border)", borderRadius: 6,
            background: "var(--card-bg)", overflow: "hidden",
            display: "flex", flexDirection: "column",
          }}>
            <div style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-subtle)" }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-primary)" }}>资金流向</span>
            </div>
            <div style={{ flex: 1, padding: "12px", display: "flex", flexDirection: "column", gap: 10, justifyContent: "center" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 10, color: "var(--text-muted)" }}>主力净流入</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--down-color)", fontFamily: "var(--font-mono)" }}>+{FUND_FLOW.mainIn}亿</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 10, color: "var(--text-muted)" }}>主力净流出</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--up-color)", fontFamily: "var(--font-mono)" }}>-{FUND_FLOW.mainOut}亿</span>
              </div>
              <div style={{ height: 1, background: "var(--border-subtle)" }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 10, color: "var(--text-muted)" }}>散户净流入</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--down-color)", fontFamily: "var(--font-mono)" }}>+{FUND_FLOW.retailIn}亿</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 10, color: "var(--text-muted)" }}>散户净流出</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--up-color)", fontFamily: "var(--font-mono)" }}>-{FUND_FLOW.retailOut}亿</span>
              </div>
              <div style={{ height: 1, background: "var(--border-subtle)" }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 10, color: "var(--text-muted)" }}>北向资金</span>
                <span style={{ fontSize: 14, fontWeight: 700, color: FUND_FLOW.netNorth >= 0 ? "var(--up-color)" : "var(--down-color)", fontFamily: "var(--font-mono)" }}>
                  {FUND_FLOW.netNorth >= 0 ? "+" : ""}{FUND_FLOW.netNorth}亿
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 40, marginTop: 4 }}>
                <div style={{ flex: 1, background: "var(--down-color)", opacity: 0.35, borderRadius: "2px 2px 0 0", height: "75%" }} />
                <div style={{ flex: 1, background: "var(--up-color)", opacity: 0.35, borderRadius: "2px 2px 0 0", height: "60%" }} />
                <div style={{ flex: 1, background: "var(--down-color)", opacity: 0.25, borderRadius: "2px 2px 0 0", height: "82%" }} />
                <div style={{ flex: 1, background: "var(--up-color)", opacity: 0.30, borderRadius: "2px 2px 0 0", height: "55%" }} />
                <div style={{ flex: 1, background: "var(--down-color)", opacity: 0.40, borderRadius: "2px 2px 0 0", height: "68%" }} />
              </div>
            </div>
          </div>

          {/* 市场宽度 / 涨跌家数 */}
          <div style={{
            minWidth: 240, flex: 0.65,
            border: "1px solid var(--border)", borderRadius: 6,
            background: "var(--card-bg)", overflow: "hidden",
            display: "flex", flexDirection: "column",
          }}>
            <div style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-subtle)" }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-primary)" }}>涨跌家数</span>
            </div>
            <div style={{ flex: 1, padding: "12px", display: "flex", flexDirection: "column", gap: 6, justifyContent: "center" }}>
              <div style={{ display: "flex", height: 10, borderRadius: 5, overflow: "hidden" }}>
                <div style={{
                  width: `${(MARKET_BREADTH.up / (MARKET_BREADTH.up + MARKET_BREADTH.down + MARKET_BREADTH.flat)) * 100}%`,
                  background: "var(--down-color)", opacity: 0.6,
                }} />
                <div style={{
                  width: `${(MARKET_BREADTH.flat / (MARKET_BREADTH.up + MARKET_BREADTH.down + MARKET_BREADTH.flat)) * 100}%`,
                  background: "var(--text-muted)", opacity: 0.3,
                }} />
                <div style={{ flex: 1, background: "var(--up-color)", opacity: 0.5 }} />
              </div>

              <div style={{ display: "flex", justifyContent: "space-around", fontSize: 10, color: "var(--text-muted)" }}>
                <span>涨 {MARKET_BREADTH.up}</span>
                <span>平 {MARKET_BREADTH.flat}</span>
                <span>跌 {MARKET_BREADTH.down}</span>
              </div>

              <div style={{ display: "flex", gap: 16, marginTop: 4 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                  <span style={{ fontSize: 22, fontWeight: 700, color: "var(--down-color)", fontFamily: "var(--font-mono)", lineHeight: 1 }}>{MARKET_BREADTH.limitUp}</span>
                  <span style={{ fontSize: 9, color: "var(--text-muted)" }}>涨停</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                  <span style={{ fontSize: 22, fontWeight: 700, color: "var(--up-color)", fontFamily: "var(--font-mono)", lineHeight: 1 }}>{MARKET_BREADTH.limitDown}</span>
                  <span style={{ fontSize: 9, color: "var(--text-muted)" }}>跌停</span>
                </div>
                <div style={{ flex: 1 }} />
                <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 2 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: "var(--down-color)", opacity: 0.5 }} />
                    <span style={{ fontSize: 9, color: "var(--text-muted)" }}>上涨 {MARKET_BREADTH.up}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: "var(--up-color)", opacity: 0.5 }} />
                    <span style={{ fontSize: 9, color: "var(--text-muted)" }}>下跌 {MARKET_BREADTH.down}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <KeyboardShortcutsModal open={showKeyboardShortcuts} onClose={() => setShowKeyboardShortcuts(false)} />
      <ChartSettingsModal
        open={showChartSettings}
        onClose={() => setShowChartSettings(false)}
        settings={chartSettings}
        onSave={setChartSettings}
      />
      <IndicatorPreferencesModal
        open={showIndicatorPreferences}
        onClose={() => setShowIndicatorPreferences(false)}
        presets={indicatorPresets}
        onSave={setIndicatorPresets}
      />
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
      {/* Toast notifications */}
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