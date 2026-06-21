import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import TopNav from "@/components/terminal/TopNav";
import ChartArea from "@/components/terminal/ChartArea";
import RightPanel from "@/components/terminal/RightPanel";
import KeyboardShortcutsModal from "@/components/terminal/KeyboardShortcutsModal";
import ChartSettingsModal, { defaultSettings, type ChartSettings } from "@/components/terminal/ChartSettingsModal";
import IndicatorPreferencesModal, { defaultPresets, type IndicatorPreset } from "@/components/terminal/IndicatorPreferencesModal";
import type { Candlestick } from "@/mocks/terminalData";
import { useAuth } from "@/hooks/useAuth";
import { useMarketPrices } from "@/hooks/useMarketPrices";
import { useAlerts, useWatchlist } from "@/hooks/useWatchlist";
import NotificationManagerModal from "@/components/terminal/NotificationManagerModal";
import type React from "react";
import { supabase } from "@/lib/supabase";
import { DndContext, closestCenter, PointerSensor, KeyboardSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import SortableCardWrapper from "@/components/base/SortableCardWrapper";
import SortableHeader from "@/components/base/SortableHeader";

const GOLD_CARDS = [
  { code: "GC", name: "COMEX黄金", price: 2758.50, change: 22.30, changePercent: 0.82, high: 2765.00, low: 2735.00, unit: "$/oz", label: "期货主连", exchange: "CME" },
  { code: "XAU", name: "伦敦金", price: 2745.80, change: 20.50, changePercent: 0.75, high: 2752.00, low: 2724.00, unit: "$/oz", label: "现货定价", exchange: "LBMA" },
  { code: "AU", name: "沪金主连", price: 642.80, change: 5.20, changePercent: 0.82, high: 645.50, low: 637.20, unit: "¥/g", label: "上期所", exchange: "SHFE" },
  { code: "GLD", name: "黄金ETF", price: 253.80, change: 2.15, changePercent: 0.85, high: 254.50, low: 251.50, unit: "$", label: "SPDR Gold", exchange: "NYSE" },
  { code: "DXY", name: "美元指数", price: 104.25, change: -0.35, changePercent: -0.33, high: 104.80, low: 104.10, unit: "", label: "ICE", exchange: "ICE", isDXY: true },
  { code: "US10Y", name: "10年美债", price: 4.285, change: -0.028, changePercent: -0.65, high: 4.320, low: 4.275, unit: "%", label: "收益率", exchange: "UST", isYield: true },
];

const GOLD_ETFS = [
  { code: "GLD", name: "SPDR黄金ETF", price: 253.80, changePercent: 0.85, aum: "685亿", expenseRatio: "0.40%", volume: "18.5亿" },
  { code: "IAU", name: "iShares黄金ETF", price: 51.80, changePercent: 0.82, aum: "320亿", expenseRatio: "0.25%", volume: "8.2亿" },
  { code: "SGOL", name: "Aberdeen黄金ETF", price: 28.50, changePercent: 0.78, aum: "85亿", expenseRatio: "0.17%", volume: "2.5亿" },
  { code: "GDX", name: "金矿股ETF", price: 42.80, changePercent: 2.15, aum: "185亿", expenseRatio: "0.51%", volume: "15.8亿" },
  { code: "GDXJ", name: "小金矿股ETF", price: 52.50, changePercent: 2.85, aum: "68亿", expenseRatio: "0.54%", volume: "8.5亿" },
  { code: "RING", name: "全球金矿ETF", price: 35.80, changePercent: 1.95, aum: "42亿", expenseRatio: "0.39%", volume: "1.8亿" },
  { code: "518880", name: "华安黄金ETF", price: 5.428, changePercent: 0.97, aum: "420亿", expenseRatio: "0.50%", volume: "11.68亿" },
  { code: "159937", name: "博时黄金ETF", price: 5.415, changePercent: 0.95, aum: "125亿", expenseRatio: "0.50%", volume: "2.85亿" },
];

const PRECIOUS_METALS = [
  { code: "XAG", name: "白银现货", price: 32.85, changePercent: 1.52, unit: "$/oz", type: "贵金属" },
  { code: "XPT", name: "铂金现货", price: 1025.50, changePercent: 0.35, unit: "$/oz", type: "贵金属" },
  { code: "XPD", name: "钯金现货", price: 985.20, changePercent: -1.25, unit: "$/oz", type: "贵金属" },
  { code: "SI", name: "白银期货", price: 32.92, changePercent: 1.48, unit: "$/oz", type: "期货" },
  { code: "PL", name: "铂金期货", price: 1028.50, changePercent: 0.32, unit: "$/oz", type: "期货" },
  { code: "SLV", name: "白银ETF", price: 29.85, changePercent: 1.55, unit: "$", type: "ETF" },
  { code: "PPLT", name: "铂金ETF", price: 95.20, changePercent: 0.28, unit: "$", type: "ETF" },
  { code: "SIL", name: "白银矿业ETF", price: 38.50, changePercent: 2.15, unit: "$", type: "ETF" },
];

const IMPACT_FACTORS = [
  { name: "美元指数 DXY", value: "104.25", change: "-0.33%", direction: "down", relation: "负相关 ↓", desc: "美元走弱支撑金价", code: "DXY" },
  { name: "10年美债收益率", value: "4.285%", change: "-2.8bp", direction: "down", relation: "负相关 ↓", desc: "实际利率下行利好", code: "US10Y" },
  { name: "实际利率 TIPS", value: "1.82%", change: "-3.5bp", direction: "down", relation: "负相关 ↓", desc: "持有黄金机会成本降低", code: "TIPS" },
  { name: "通胀预期 5Y", value: "2.48%", change: "+0.8bp", direction: "up", relation: "正相关 ↑", desc: "通胀预期上行支撑", code: "INF5Y" },
  { name: "VIX恐慌指数", value: "14.25", change: "-5.63%", direction: "down", relation: "正相关 ↑", desc: "恐慌回落，避险需求降", code: "VIX" },
  { name: "美联储利率", value: "5.25-5.50%", change: "不变", direction: "neutral", relation: "负相关 ↓", desc: "降息预期支撑金价", code: "FED" },
  { name: "CFTC净多头", value: "285K手", change: "+12.5K", direction: "up", relation: "正相关 ↑", desc: "投机多头持续加仓", code: "CFTC" },
  { name: "央行购金量", value: "1,037吨", change: "同比+15%", direction: "up", relation: "正相关 ↑", desc: "全球央行持续增持", code: "CB" },
];

const GOLD_FUTURES = [
  { code: "GC", name: "COMEX黄金", month: "2026-08", price: 2758.50, changePercent: 0.82, openInterest: "485K", volume: "125K" },
  { code: "GC", name: "COMEX黄金", month: "2026-10", price: 2772.30, changePercent: 0.78, openInterest: "285K", volume: "68K" },
  { code: "GC", name: "COMEX黄金", month: "2026-12", price: 2785.80, changePercent: 0.80, openInterest: "320K", volume: "52K" },
  { code: "GC", name: "COMEX黄金", month: "2027-02", price: 2805.20, changePercent: 0.75, openInterest: "185K", volume: "25K" },
  { code: "GC", name: "COMEX黄金", month: "2027-06", price: 2835.50, changePercent: 0.72, openInterest: "95K", volume: "12K" },
  { code: "AU", name: "沪金", month: "2608", price: 642.80, changePercent: 0.82, openInterest: "225K", volume: "185K" },
  { code: "AU", name: "沪金", month: "2610", price: 648.50, changePercent: 0.78, openInterest: "128K", volume: "85K" },
  { code: "AU", name: "沪金", month: "2612", price: 655.20, changePercent: 0.80, openInterest: "95K", volume: "42K" },
];

const GOLD_STOCKS = [
  { code: "NEM", name: "Newmont", price: 52.80, changePercent: 2.50, marketCap: "605亿", sector: "全球最大金矿", production: "560万盎司" },
  { code: "GOLD", name: "Barrick Gold", price: 22.50, changePercent: 1.85, marketCap: "395亿", sector: "全球第二大", production: "410万盎司" },
  { code: "AEM", name: "Agnico Eagle", price: 82.50, changePercent: 2.15, marketCap: "410亿", sector: "加拿大金矿", production: "340万盎司" },
  { code: "FNV", name: "Franco-Nevada", price: 148.50, changePercent: 1.25, marketCap: "285亿", sector: "权利金公司", production: "N/A" },
  { code: "WPM", name: "Wheaton", price: 68.50, changePercent: 1.68, marketCap: "310亿", sector: "白银流公司", production: "N/A" },
  { code: "600547", name: "山东黄金", price: 28.50, changePercent: 2.35, marketCap: "1280亿", sector: "中国最大金矿", production: "48吨" },
  { code: "600489", name: "中金黄金", price: 12.80, changePercent: 1.85, marketCap: "620亿", sector: "央企金矿", production: "25吨" },
  { code: "601899", name: "紫金矿业", price: 18.50, changePercent: 2.20, marketCap: "5200亿", sector: "综合矿业龙头", production: "68吨" },
];

const MACRO_FACTORS = [
  { name: "美元指数", value: "104.25", prev: "104.60", changePercent: -0.33, relation: "美元走弱→金价↑", status: "利多" as const, code: "DXY" },
  { name: "10年期美债收益率", value: "4.285%", prev: "4.313%", changePercent: -0.65, relation: "收益率下行→金价↑", status: "利多" as const, code: "US10Y" },
  { name: "实际利率(TIPS)", value: "1.82%", prev: "1.86%", changePercent: -2.15, relation: "实际利率↓→金价↑", status: "利多" as const },
  { name: "5年通胀预期", value: "2.48%", prev: "2.47%", changePercent: 0.40, relation: "通胀预期↑→金价↑", status: "利多" as const },
  { name: "联邦基金利率", value: "5.25-5.50%", prev: "6月维持", changePercent: 0, relation: "降息预期→金价↑", status: "中性" as const },
  { name: "CME FedWatch", value: "68%", prev: "55%", changePercent: 13, relation: "9月降息概率↑", status: "利多" as const },
  { name: "VIX恐慌指数", value: "14.25", prev: "15.10", changePercent: -5.63, relation: "VIX↑→避险买金", status: "利空" as const, relatedCard: "DXY" },
  { name: "CFTC净多头", value: "285K", prev: "272K", changePercent: 4.78, relation: "投机多头↑→金价↑", status: "利多" as const },
];

const RISK_SENTIMENT = [
  { indicator: "VIX恐慌指数", value: "14.25", level: "低", zscore: -1.2, trend: "↓ 回落", signal: "risk-on", desc: "市场风险偏好较高", relatedCard: "DXY" },
  { indicator: "黄金/白银比", value: "83.8", level: "偏高", zscore: 1.5, trend: "→ 持平", signal: "中性", desc: "金银比偏高，工业需求偏弱" },
  { indicator: "金铜比", value: "0.52", level: "偏高", zscore: 1.8, trend: "↑ 上升", signal: "避险", desc: "金铜比上升，避险情绪升温" },
  { indicator: "TED利差", value: "0.22%", level: "低", zscore: -1.8, trend: "→ 持平", signal: "risk-on", desc: "银行间信用风险低" },
  { indicator: "信用利差(HY)", value: "3.15%", level: "低", zscore: -1.5, trend: "↓ 收窄", signal: "risk-on", desc: "高收益债利差收窄" },
  { indicator: "央行购金", value: "1,037吨", level: "历史高位", zscore: 2.8, trend: "↑ 持续", signal: "避险", desc: "全球央行连续三年增持超千吨", relatedCard: "XAU" },
  { indicator: "地缘风险指数", value: "185.2", level: "偏高", zscore: 1.2, trend: "↑ 上升", signal: "避险", desc: "中东、东欧局势持续紧张" },
  { indicator: "黄金ETF持仓", value: "3,285吨", level: "偏高", zscore: 1.0, trend: "→ 持平", signal: "中性", desc: "ETF持仓维持高位", relatedCard: "GLD" },
];

type RightTab = "etfs" | "metals" | "factors";
type BottomTab = "futures" | "gold-etfs" | "stocks" | "macro" | "sentiment";
type SortDir = "asc" | "desc";
type RightSortField = "changePercent" | "price";
type GoldItem = { code: string; name: string; price: number; changePercent: number; [key: string]: any };

export default function GoldPage() {
  const [selectedCard, setSelectedCard] = useState(GOLD_CARDS[1]);
  const [rightTab, setRightTab] = useState<RightTab>("factors");
  const [rightSortField, setRightSortField] = useState<RightSortField>("changePercent");
  const [rightSortDir, setRightSortDir] = useState<SortDir>("desc");
  const [focusedItem, setFocusedItem] = useState<GoldItem | null>(null);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [showNotificationManager, setShowNotificationManager] = useState(false);
  const [chartSettings, setChartSettings] = useState<ChartSettings>(defaultSettings);
  const [showChartSettings, setShowChartSettings] = useState(false);
  const [showIndicatorPreferences, setShowIndicatorPreferences] = useState(false);
  const [indicatorPresets, setIndicatorPresets] = useState<IndicatorPreset[]>(defaultPresets);
  const [replayCandle, setReplayCandle] = useState<Candlestick | null>(null);
  const prevPricesRef = useRef<Record<string, number>>({});

  // ── 卡片拖拽排序 ──
  const GOLD_CARD_ORDER_KEY = "gold-card-order";
  const defaultGoldCodes = GOLD_CARDS.map((c) => c.code);
  const [goldOrderedCodes, setGoldOrderedCodes] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(GOLD_CARD_ORDER_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === defaultGoldCodes.length) return parsed;
      }
    } catch { /* ignore */ }
    return defaultGoldCodes;
  });
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const { alerts, loading: alertsLoading, error: alertsError, toggleAlert, addAlert, deleteAlert } = useAlerts();

  const [toasts, setToasts] = useState<{ id: number; message: string; type: "success" | "info" }[]>([]);
  const addToast = useCallback((message: string, type: "success" | "info" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2500);
  }, []);

  // Build RightPanel compatible symbol
  const rightPanelSymbol = {
    code: focusedItem?.code || selectedCard.code,
    name: focusedItem?.name || selectedCard.name,
    price: focusedItem?.price || selectedCard.price,
    change: 0,
    changePercent: focusedItem?.changePercent || selectedCard.changePercent,
    prevClose: 0,
    high: 0,
    low: 0,
    volume: "",
    amount: "",
    id: 0,
    group: "gold" as const,
    addedAt: new Date().toISOString(),
  };

  const { user } = useAuth();
  const { prices, isConnected, tickCount } = useMarketPrices();
  const isMockMode = !user;
  const { addItem } = useWatchlist(isMockMode ? undefined : prices);

  // ── 卡片拖拽 Supabase 持久化 ──
  const persistGoldOrder = useCallback(async (order: string[]) => {
    localStorage.setItem(GOLD_CARD_ORDER_KEY, JSON.stringify(order));
    if (user) {
      try {
        const dbKey = `${GOLD_CARD_ORDER_KEY}_${user.id}`;
        await supabase.from("user_preferences").upsert(
          { key: dbKey, value: order as unknown as Record<string, unknown>, updated_at: new Date().toISOString() },
          { onConflict: "key" },
        );
      } catch { /* silent fail */ }
    }
  }, [user]);

  const handleGoldCardDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setGoldOrderedCodes((prev) => {
      const oldIdx = prev.indexOf(active.id as string);
      const newIdx = prev.indexOf(over.id as string);
      if (oldIdx === -1 || newIdx === -1) return prev;
      const reordered = arrayMove(prev, oldIdx, newIdx);
      persistGoldOrder(reordered);
      return reordered;
    });
  }, [persistGoldOrder]);

  // 登录后拉取云端拖拽顺序
  useEffect(() => {
    if (!user) return;
    const dbKey = `${GOLD_CARD_ORDER_KEY}_${user.id}`;
    supabase.from("user_preferences").select("value").eq("key", dbKey).maybeSingle().then(({ data }) => {
      if (data?.value && Array.isArray(data.value)) {
        const remote = data.value as string[];
        if (remote.length === defaultGoldCodes.length && remote.every((c) => defaultGoldCodes.includes(c))) {
          setGoldOrderedCodes(remote);
          localStorage.setItem(GOLD_CARD_ORDER_KEY, JSON.stringify(remote));
        }
      }
    }).catch(() => {});
  }, [user]);

  const mergedCards = useMemo(() => GOLD_CARDS.map((card) => {
    const live = prices[card.code];
    if (!isMockMode && live) return { ...card, price: live.price, change: live.change, changePercent: live.changePercent, high: live.high, low: live.low };
    return card;
  }), [prices, isMockMode]);

  const orderedCards = useMemo(() => {
    const map = new Map(mergedCards.map((c) => [c.code, c]));
    return goldOrderedCodes.map((code) => map.get(code)).filter(Boolean) as typeof mergedCards;
  }, [goldOrderedCodes, mergedCards]);

  const activeCard = useMemo(() => mergedCards.find((c) => c.code === selectedCard.code) || mergedCards[0], [mergedCards, selectedCard.code]);

  const getPriceFlashClass = (code: string, price: number) => {
    const prev = prevPricesRef.current[code];
    prevPricesRef.current[code] = price;
    if (prev === undefined || prev === price) return "";
    return price > prev ? "price-flash-up" : "price-flash-down";
  };

  const mergeETF = (item: any) => {
    const live = prices[item.code];
    if (!isMockMode && live) return { ...item, price: live.price, changePercent: live.changePercent };
    return item;
  };
  const mergedETFs = useMemo(() => GOLD_ETFS.map(mergeETF), [prices, isMockMode]);
  const mergedMetals = useMemo(() => PRECIOUS_METALS.map(mergeETF), [prices, isMockMode]);

  const sortedETFs = useMemo(() => [...mergedETFs].sort((a, b) => {
    if (rightSortField === "price") return rightSortDir === "desc" ? b.price - a.price : a.price - b.price;
    return rightSortDir === "desc" ? b.changePercent - a.changePercent : a.changePercent - b.changePercent;
  }), [mergedETFs, rightSortField, rightSortDir]);
  const sortedMetals = useMemo(() => [...mergedMetals].sort((a, b) => {
    if (rightSortField === "price") return rightSortDir === "desc" ? b.price - a.price : a.price - b.price;
    return rightSortDir === "desc" ? b.changePercent - a.changePercent : a.changePercent - b.changePercent;
  }), [mergedMetals, rightSortField, rightSortDir]);

  const handleFocusRight = (item: any) => {
    setFocusedItem({ code: item.code, name: item.name, price: item.price, changePercent: item.changePercent });
    const match = mergedCards.find((c) => c.code === item.code);
    if (match) setSelectedCard(match);
  };

  const handleFocusFactor = (factor: any) => {
    if (factor.code) {
      const match = mergedCards.find((c) => c.code === factor.code);
      if (match) {
        setSelectedCard(match);
        setFocusedItem({ code: match.code, name: match.name, price: match.price, changePercent: match.changePercent });
      }
    }
  };

  const handleBottomSelect = (item: { code: string; name: string; price: number; changePercent: number }) => {
    const match = mergedCards.find((c) => c.code === item.code);
    if (match) {
      setSelectedCard(match);
      setFocusedItem({ code: match.code, name: match.name, price: match.price, changePercent: match.changePercent });
    } else {
      setFocusedItem({ code: item.code, name: item.name, price: item.price, changePercent: item.changePercent });
    }
  };

  const handleCardClick = (card: any) => { setFocusedItem(null); setSelectedCard(card); };

  const handleAddToWatchlist = async (e: React.MouseEvent, code: string, name: string, price: number) => {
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

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", width: "100vw", background: "var(--terminal-bg)", overflow: "hidden" }}>
      <TopNav onOpenKeyboardShortcuts={() => setShowKeyboardShortcuts(true)} onOpenNotificationManager={() => setShowNotificationManager(true)} onOpenChartSettings={() => setShowChartSettings(true)} onOpenIndicatorPreferences={() => setShowIndicatorPreferences(true)} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, height: 20, flexShrink: 0, background: isMockMode ? "rgba(240,136,62,0.06)" : (isConnected ? "var(--down-bg)" : "var(--warning-bg)"), borderBottom: `1px solid ${isMockMode ? "rgba(240,136,62,0.2)" : (isConnected ? "rgba(76,175,80,0.2)" : "rgba(245,166,35,0.2)")}` }}>
        <div style={{ width: 6, height: 6, borderRadius: "50%", background: isMockMode ? "#F0883E" : (isConnected ? "var(--down-color)" : "var(--warning)"), animation: isMockMode ? "none" : (isConnected ? "pulse-dot 1.5s ease-in-out infinite" : "none") }} />
        <span style={{ fontSize: 9, color: isMockMode ? "#F0883E" : (isConnected ? "var(--down-color)" : "var(--warning)"), fontFamily: "var(--font-mono)", fontWeight: 500 }}>
          {isMockMode ? "离线演示模式 - 登录后获取实时行情" : (isConnected ? `行情实时推送中 · TICK #${tickCount}` : "行情连接中...")}
        </span>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0, overflow: "auto" }}>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleGoldCardDragEnd}>
          <SortableContext items={goldOrderedCodes} strategy={horizontalListSortingStrategy}>
            <div style={{ display: "flex", gap: 8, padding: "10px 12px", flexShrink: 0, overflowX: "auto", borderBottom: "1px solid var(--border)" }} className="scrollbar-none">
              {orderedCards.map((card) => {
                const cUp = card.code === "DXY" ? card.changePercent < 0 : card.code === "US10Y" ? card.changePercent < 0 : card.changePercent >= 0;
                const isSel = selectedCard.code === card.code;
                const cColor = card.code === "DXY" ? (card.changePercent < 0 ? "var(--down-color)" : "var(--up-color)") : card.code === "US10Y" ? (card.changePercent < 0 ? "var(--down-color)" : "var(--up-color)") : (cUp ? "var(--up-color)" : "var(--down-color)");
                return (
                  <SortableCardWrapper key={card.code} id={card.code}>
                    <button onClick={() => handleCardClick(card)}
                      style={{ width: 210, padding: "10px 14px", borderRadius: 6, border: isSel ? "1.5px solid var(--accent-cyan)" : "1px solid var(--border)", background: isSel ? "var(--surface-hover)" : "var(--card-bg)", cursor: "pointer", textAlign: "left" as const, transition: "all 0.15s", display: "flex", flexDirection: "column", gap: 4 }}
                      onMouseEnter={(e) => { if (!isSel) (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)"; }}
                      onMouseLeave={(e) => { if (!isSel) (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 11, color: "var(--text-primary)", fontWeight: 600 }}>{card.name}</span>
                        <span style={{ fontSize: 9, color: "var(--text-muted)" }}>{card.exchange}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                        <span className={getPriceFlashClass(card.code, card.price)} style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-mono)", lineHeight: 1 }}>
                          {card.code === "US10Y" ? card.price.toFixed(3) : card.price.toFixed(2)}{card.unit ? ` ${card.unit}` : ""}
                        </span>
                        <span style={{ fontSize: 12, fontWeight: 600, fontFamily: "var(--font-mono)", color: cColor, whiteSpace: "nowrap" }}>{card.code === "DXY" ? (card.changePercent >= 0 ? "+" : "") : card.code === "US10Y" ? (card.changePercent >= 0 ? "+" : "") : (cUp ? "+" : "")}{card.changePercent.toFixed(2)}%</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ fontSize: 9, color: "var(--text-muted)" }}>高 {card.high.toFixed(card.code === "US10Y" ? 3 : 2)}</span>
                        <span style={{ fontSize: 9, color: "var(--text-muted)" }}>低 {card.low.toFixed(card.code === "US10Y" ? 3 : 2)}</span>
                      </div>
                    </button>
                  </SortableCardWrapper>
                );
              })}
            </div>
          </SortableContext>
        </DndContext>

        <div className="flex flex-col lg:flex-row" style={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
          {/* Chart Area with ChartArea engine */}
          <div className="flex-1" style={{ minWidth: 0, display: "flex", flexDirection: "column", overflow: "hidden", borderRight: "1px solid var(--border)" }}>
            {focusedItem && (
              <div style={{ display: "flex", alignItems: "center", padding: "3px 12px", background: "var(--surface-hover)", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0, gap: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: "var(--accent-cyan)" }}>聚焦 {focusedItem.name} ({focusedItem.code})</span>
                <button onClick={() => setFocusedItem(null)} style={{ fontSize: 9, color: "var(--text-muted)", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border)", borderRadius: 3, padding: "1px 8px", cursor: "pointer", whiteSpace: "nowrap" }}>
                  <i className="ri-arrow-go-back-line" style={{ fontSize: 9, marginRight: 3 }}></i>返回指数
                </button>
              </div>
            )}
            <ChartArea
              onAddAlert={() => {}}
              symbolCode={focusedItem?.code || selectedCard.code}
              symbolPrice={focusedItem ? {
                code: focusedItem.code, name: focusedItem.name,
                price: focusedItem.price, prevClose: focusedItem.price / (1 + focusedItem.changePercent / 100),
                change: focusedItem.price - focusedItem.price / (1 + focusedItem.changePercent / 100),
                changePercent: focusedItem.changePercent, high: focusedItem.price * 1.02, low: focusedItem.price * 0.98,
              } : {
                code: activeCard.code, name: activeCard.name,
                price: activeCard.price, prevClose: activeCard.price / (1 + activeCard.changePercent / 100),
                change: activeCard.change, changePercent: activeCard.changePercent,
                high: activeCard.high, low: activeCard.low,
              }}
              onReplayTick={setReplayCandle}
              chartSettings={chartSettings}
            />
          </div>

          {/* Right */}
          <div className="w-full lg:w-[330px]" style={{ flexShrink: 0, display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--panel-bg)" }}>
            <div style={{ display: "flex", gap: 1, padding: "4px 6px", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0, alignItems: "center" }}>
              {[{ key: "factors" as const, label: "影响因子" }, { key: "etfs" as const, label: "黄金ETF" }, { key: "metals" as const, label: "贵金属板块" }].map((tab) => (
                <button key={tab.key} onClick={() => setRightTab(tab.key)} className="timeframe-btn" style={{ background: rightTab === tab.key ? "var(--surface-hover)" : "transparent", color: rightTab === tab.key ? "var(--text-primary)" : "var(--text-muted)", fontSize: 10, padding: "3px 8px", whiteSpace: "nowrap" }}>{tab.label}</button>
              ))}
            </div>
            <div style={{ flex: 1, overflow: "auto", minHeight: 0 }}>
              {rightTab === "factors" ? IMPACT_FACTORS.map((f) => {
                const isUp = f.direction === "up";
                const isNeutral = f.direction === "neutral";
                const cardMatch = f.code ? mergedCards.find((c) => c.code === f.code) : null;
                const isFocused = focusedItem?.code === f.code;
                return (
                  <div key={f.name} onClick={() => handleFocusFactor(f)}
                    style={{ padding: "8px 10px", borderBottom: "1px solid var(--border-subtle)", cursor: f.code ? "pointer" : "default", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                    onMouseEnter={(e) => { if (f.code && !isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                    onMouseLeave={(e) => { if (f.code && !isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ fontSize: 10, color: isFocused ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600 }}>{f.name}</span>
                        {f.code && cardMatch && (<span style={{ fontSize: 8, color: isFocused ? "var(--accent-cyan)" : "var(--text-muted)", fontFamily: "var(--font-mono)", background: "var(--surface-hover)", padding: "1px 4px", borderRadius: 2 }}>{f.code}</span>)}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, fontFamily: "var(--font-mono)", color: "var(--text-primary)" }}>{f.value}</span>
                        <span style={{ fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", color: isNeutral ? "var(--text-muted)" : isUp ? "var(--up-color)" : "var(--down-color)" }}>{f.change}</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ fontSize: 9, color: "var(--text-muted)", background: "var(--surface-hover)", padding: "1px 6px", borderRadius: 2 }}>{f.relation}</span>
                      <span style={{ fontSize: 9, color: isNeutral ? "var(--text-muted)" : isUp ? "var(--up-color)" : "var(--down-color)" }}>{f.desc}</span>
                    </div>
                  </div>
                );
              }) : rightTab === "etfs" ? (
                <>
                  <div style={{ display: "flex", alignItems: "center", padding: "4px 10px", gap: 6, borderBottom: "1px solid var(--border-subtle)" }}>
                    <span style={{ flex: 1, fontSize: 8, color: "var(--text-muted)" }}>名称</span>
                    {(() => {
                      const hdr = (label: string, w: number, field: RightSortField) => (
                        <SortableHeader label={label} width={w} field={field} currentField={rightSortField} sortDir={rightSortDir} fontSize={8} onClick={() => { if (rightSortField === field) setRightSortDir(rightSortDir === "desc" ? "asc" : "desc"); else { setRightSortField(field); setRightSortDir("desc"); } }} />
                      );
                      return (<>{hdr("最新价", 52, "price")}{hdr("涨跌幅", 45, "changePercent")}<span style={{ width: 55, fontSize: 8, color: "var(--text-muted)", textAlign: "right" }}>规模</span></>);
                    })()}
                  </div>
                  {sortedETFs.map((etf, i) => {
                    const eUp = etf.changePercent >= 0;
                    const isFocused = focusedItem?.code === etf.code;
                    return (
                      <div key={etf.code} onClick={() => handleFocusRight(etf)}
                        style={{ display: "flex", alignItems: "center", padding: "5px 10px", gap: 6, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                        onMouseEnter={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                        onMouseLeave={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                      >
                        <span style={{ width: 16, fontSize: 9, fontWeight: 600, color: i < 3 ? "var(--down-color)" : "var(--text-muted)", textAlign: "center" }}>{i + 1}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ fontSize: 9, color: isFocused ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600, fontFamily: "var(--font-mono)", display: "block" }}>{etf.code}</span>
                          <span style={{ fontSize: 9, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "block" }}>{etf.name}</span>
                        </div>
                        <span style={{ width: 52, fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{etf.price.toFixed(2)}</span>
                        <span style={{ width: 45, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: eUp ? "var(--up-color)" : "var(--down-color)" }}>{eUp ? "+" : ""}{etf.changePercent.toFixed(2)}%</span>
                        <span style={{ width: 55, fontSize: 9, fontWeight: 500, color: "var(--text-muted)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{etf.aum}</span>
                        <button
                          onClick={(e) => handleAddToWatchlist(e, etf.code, etf.name, etf.price)}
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
                </>
              ) : (
                <>
                  <div style={{ display: "flex", alignItems: "center", padding: "4px 10px", gap: 6, borderBottom: "1px solid var(--border-subtle)" }}>
                    <span style={{ flex: 1, fontSize: 8, color: "var(--text-muted)" }}>名称</span>
                    {(() => {
                      const hdr = (label: string, w: number, field: RightSortField) => (
                        <SortableHeader label={label} width={w} field={field} currentField={rightSortField} sortDir={rightSortDir} fontSize={8} onClick={() => { if (rightSortField === field) setRightSortDir(rightSortDir === "desc" ? "asc" : "desc"); else { setRightSortField(field); setRightSortDir("desc"); } }} />
                      );
                      return (<>{hdr("最新价", 55, "price")}{hdr("涨跌幅", 48, "changePercent")}<span style={{ width: 48, fontSize: 8, color: "var(--text-muted)", textAlign: "right" }}>单位</span><span style={{ width: 48, fontSize: 8, color: "var(--text-muted)", textAlign: "left" }}>类别</span></>);
                    })()}
                  </div>
                  {sortedMetals.map((m, i) => {
                    const mUp = m.changePercent >= 0;
                    const isFocused = focusedItem?.code === m.code;
                    return (
                      <div key={m.code} onClick={() => handleFocusRight(m)}
                        style={{ display: "flex", alignItems: "center", padding: "5px 10px", gap: 6, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                        onMouseEnter={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                        onMouseLeave={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                      >
                        <span style={{ width: 16, fontSize: 9, fontWeight: 600, color: i < 3 ? "var(--down-color)" : "var(--text-muted)", textAlign: "center" }}>{i + 1}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ fontSize: 10, color: isFocused ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600, display: "block" }}>{m.name}</span>
                          <span style={{ fontSize: 8, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{m.code}</span>
                        </div>
                        <span style={{ width: 55, fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{m.price.toFixed(2)}</span>
                        <span style={{ width: 48, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: mUp ? "var(--up-color)" : "var(--down-color)" }}>{mUp ? "+" : ""}{m.changePercent.toFixed(2)}%</span>
                        <span style={{ width: 48, fontSize: 9, color: "var(--text-muted)", textAlign: "right" }}>{m.unit}</span>
                        <span style={{ width: 48, fontSize: 8, color: "var(--text-muted)", background: "var(--surface-hover)", padding: "1px 4px", borderRadius: 2, textAlign: "center" }}>{m.type}</span>
                        <button
                          onClick={(e) => handleAddToWatchlist(e, m.code, m.name, m.price)}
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
                </>
              )}
            </div>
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

        <GoldBottomPanels prices={prices} isMockMode={isMockMode} focusedCode={focusedItem?.code || null} onSelectCard={handleBottomSelect} mergedCards={mergedCards} onAddToWatchlist={handleAddToWatchlist} />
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

function GoldBottomPanels({ prices, isMockMode, focusedCode, onSelectCard, mergedCards, onAddToWatchlist }: { prices: Record<string, any>; isMockMode: boolean; focusedCode: string | null; onSelectCard: (item: { code: string; name: string; price: number; changePercent: number }) => void; mergedCards: any[]; onAddToWatchlist: (e: React.MouseEvent, code: string, name: string, price: number) => void }) {
  const [tab, setTab] = useState<BottomTab>("macro");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [sortField, setSortField] = useState<"changePercent" | "aum" | "price" | "openInterest" | "volume" | "zscore">("changePercent");

  const handleHeaderSort = (field: typeof sortField) => {
    if (sortField === field) setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    else { setSortField(field); setSortDir("desc"); }
  };
  const SortH = (label: string, w: number, field: typeof sortField, al: "right" | "left" = "right") => (
    <SortableHeader label={label} width={w} field={field} currentField={sortField} sortDir={sortDir} fontSize={9} align={al} onClick={() => handleHeaderSort(field)} />
  );
  const tabs: { key: BottomTab; label: string }[] = [
    { key: "futures", label: "黄金期货" }, { key: "gold-etfs", label: "黄金ETF" }, { key: "stocks", label: "贵金属股票" }, { key: "macro", label: "宏观因子" }, { key: "sentiment", label: "避险情绪" },
  ];

  const merge = (item: any) => {
    const live = prices[item.code];
    if (!isMockMode && live) return { ...item, price: live.price, changePercent: live.changePercent };
    return item;
  };

  return (
    <div style={{ flexShrink: 0, borderTop: "1px solid var(--border)", background: "var(--panel-bg)", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", gap: 1, padding: "6px 12px", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0, overflowX: "auto", alignItems: "center" }} className="scrollbar-none">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className="timeframe-btn" style={{ background: tab === t.key ? "var(--surface-hover)" : "transparent", color: tab === t.key ? "var(--text-primary)" : "var(--text-muted)", fontSize: 10, padding: "3px 10px", whiteSpace: "nowrap" }}>{t.label}</button>
        ))}
      </div>
      <div style={{ maxHeight: 240, overflow: "auto" }}>
        {tab === "futures" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)" }}>
              <span style={{ flex: 1.5, fontSize: 9, color: "var(--text-muted)", fontWeight: 500 }}>合约</span>
              <span style={{ width: 70, fontSize: 9, color: "var(--text-muted)", fontWeight: 500 }}>月份</span>
              {SortH("最新价", 75, "price")}
              {SortH("涨跌幅", 58, "changePercent")}
              {SortH("持仓量", 65, "openInterest")}
              {SortH("成交量", 65, "volume")}
              <span style={{ width: 65, fontSize: 9, color: "var(--text-muted)", fontWeight: 500, textAlign: "right" }}>基差</span>
            </div>
            {[...GOLD_FUTURES.map(merge)].sort((a: any, b: any) => {
              let vA: number, vB: number;
              if (sortField === "price") { vA = a.price; vB = b.price; }
              else if (sortField === "openInterest") { vA = parseFloat(a.openInterest); vB = parseFloat(b.openInterest); }
              else if (sortField === "volume") { vA = parseFloat(a.volume); vB = parseFloat(b.volume); }
              else { vA = a.changePercent; vB = b.changePercent; }
              return sortDir === "desc" ? vB - vA : vA - vB;
            }).map((f: any, i: number) => {
              const fUp = f.changePercent >= 0;
              const basis = f.code === "GC" ? (f.month === "2026-08" ? 0 : ((parseInt(f.month.slice(-2)) - 8) * 1.8)) : (f.month === "2608" ? 0 : ((parseInt(f.month.slice(-2)) - 8) * 3.5));
              const pricesData = GOLD_FUTURES.map(merge);
              const mergedF = pricesData.find((pf: any) => pf.code === f.code && pf.month === f.month) || f;
              const isFocused = focusedCode === f.code;
              return (
                <div key={`${f.code}-${f.month}`} onClick={() => onSelectCard({ code: f.code, name: mergedF.name, price: mergedF.price, changePercent: mergedF.changePercent })} style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                  onMouseEnter={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                  onMouseLeave={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >
                  <div style={{ flex: 1.5, display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
                    <span style={{ fontSize: 9, color: i < 3 ? "var(--down-color)" : "var(--text-muted)", fontWeight: 600, width: 14, textAlign: "center", flexShrink: 0 }}>{i + 1}</span>
                    <span style={{ fontSize: 10, color: isFocused ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600 }}>{mergedF.name}</span>
                  </div>
                  <span style={{ width: 70, fontSize: 9, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{f.month}</span>
                  <span style={{ width: 75, fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{mergedF.price.toFixed(2)}</span>
                  <span style={{ width: 58, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: fUp ? "var(--up-color)" : "var(--down-color)" }}>{fUp ? "+" : ""}{mergedF.changePercent.toFixed(2)}%</span>
                  <span style={{ width: 65, fontSize: 10, fontWeight: 500, color: "var(--text-muted)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{f.openInterest}</span>
                  <span style={{ width: 65, fontSize: 10, fontWeight: 500, color: "var(--text-muted)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{f.volume}</span>
                  <span style={{ width: 65, fontSize: 10, fontWeight: 500, fontFamily: "var(--font-mono)", textAlign: "right", color: basis >= 0 ? "var(--up-color)" : "var(--down-color)" }}>{basis >= 0 ? "+" : ""}{basis.toFixed(2)}</span>
                  {onAddToWatchlist && (
                    <button
                      onClick={(e) => onAddToWatchlist(e, f.code, f.name, mergedF.price)}
                      style={{ width: 18, height: 18, borderRadius: 3, border: "none", background: "transparent", color: "var(--text-muted)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.12s" }}
                      title="加自选"
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--accent-cyan)"; (e.currentTarget as HTMLElement).style.background = "var(--accent-cyan-dim)"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                    >
                      <div style={{ width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <i className="ri-add-line" style={{ fontSize: 11, fontWeight: 700 }}></i>
                      </div>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {tab === "gold-etfs" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)" }}>
              <span style={{ flex: 1.5, fontSize: 9, color: "var(--text-muted)", fontWeight: 500 }}>代码/名称</span>
              {SortH("最新价", 65, "price")}
              {SortH("涨跌幅", 58, "changePercent")}
              {SortH("成交额", 65, "volume")}
              <span style={{ width: 52, fontSize: 9, color: "var(--text-muted)", fontWeight: 500, textAlign: "right" }}>费率</span>
              {SortH("规模", 68, "aum")}
            </div>
            {GOLD_ETFS.map(merge).sort((a: any, b: any) => {
              if (sortField === "aum") return sortDir === "desc" ? parseFloat(b.aum) - parseFloat(a.aum) : parseFloat(a.aum) - parseFloat(b.aum);
              if (sortField === "price") return sortDir === "desc" ? b.price - a.price : a.price - b.price;
              if (sortField === "volume") return sortDir === "desc" ? parseFloat(b.volume) - parseFloat(a.volume) : parseFloat(a.volume) - parseFloat(b.volume);
              return sortDir === "desc" ? b.changePercent - a.changePercent : a.changePercent - b.changePercent;
            }).map((etf: any, i) => {
              const eUp = etf.changePercent >= 0;
              const isFocused = focusedCode === etf.code;
              return (
                <div key={etf.code} onClick={() => onSelectCard({ code: etf.code, name: etf.name, price: etf.price, changePercent: etf.changePercent })} style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                  onMouseEnter={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                  onMouseLeave={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >
                  <div style={{ flex: 1.5, display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
                    <span style={{ fontSize: 9, color: i < 3 ? "var(--down-color)" : "var(--text-muted)", fontWeight: 600, width: 14, textAlign: "center", flexShrink: 0 }}>{i + 1}</span>
                    <div style={{ minWidth: 0 }}>
                      <span style={{ fontSize: 10, color: isFocused ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600, fontFamily: "var(--font-mono)", display: "block" }}>{etf.code}</span>
                      <span style={{ fontSize: 9, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "block" }}>{etf.name}</span>
                    </div>
                  </div>
                  <span style={{ width: 65, fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{etf.price.toFixed(etf.code === "518880" || etf.code === "159937" ? 3 : 2)}</span>
                  <span style={{ width: 58, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: eUp ? "var(--up-color)" : "var(--down-color)" }}>{eUp ? "+" : ""}{etf.changePercent.toFixed(2)}%</span>
                  <span style={{ width: 65, fontSize: 10, fontWeight: 500, color: "var(--text-muted)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{etf.volume}</span>
                  <span style={{ width: 52, fontSize: 10, fontWeight: 500, color: "var(--text-muted)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{etf.expenseRatio}</span>
                  <span style={{ width: 68, fontSize: 10, fontWeight: 500, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{etf.aum}</span>
                  <button
                    onClick={(e) => onAddToWatchlist(e, etf.code, etf.name, etf.price)}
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

        {tab === "stocks" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)" }}>
              <span style={{ flex: 1.5, fontSize: 9, color: "var(--text-muted)", fontWeight: 500 }}>代码/名称</span>
              {SortH("最新价", 65, "price")}
              {SortH("涨跌幅", 58, "changePercent")}
              {SortH("市值", 75, "aum")}
              <span style={{ width: 100, fontSize: 9, color: "var(--text-muted)", fontWeight: 500 }}>细分领域</span>
              <span style={{ width: 80, fontSize: 9, color: "var(--text-muted)", fontWeight: 500, textAlign: "right" }}>产量</span>
            </div>
            {GOLD_STOCKS.map(merge).sort((a: any, b: any) => {
              if (sortField === "aum") return sortDir === "desc" ? parseFloat(b.marketCap) - parseFloat(a.marketCap) : parseFloat(a.marketCap) - parseFloat(b.marketCap);
              if (sortField === "price") return sortDir === "desc" ? b.price - a.price : a.price - b.price;
              return sortDir === "desc" ? b.changePercent - a.changePercent : a.changePercent - b.changePercent;
            }).map((s: any, i) => {
              const sUp = s.changePercent >= 0;
              const isFocused = focusedCode === s.code;
              return (
                <div key={s.code} onClick={() => onSelectCard({ code: s.code, name: s.name, price: s.price, changePercent: s.changePercent })} style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                  onMouseEnter={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                  onMouseLeave={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >
                  <div style={{ flex: 1.5, display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
                    <span style={{ fontSize: 9, color: i < 3 ? "var(--down-color)" : "var(--text-muted)", fontWeight: 600, width: 14, textAlign: "center", flexShrink: 0 }}>{i + 1}</span>
                    <div style={{ minWidth: 0 }}>
                      <span style={{ fontSize: 10, color: isFocused ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600, fontFamily: "var(--font-mono)", display: "block" }}>{s.code}</span>
                      <span style={{ fontSize: 9, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "block" }}>{s.name}</span>
                    </div>
                  </div>
                  <span style={{ width: 65, fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>${s.price.toFixed(2)}</span>
                  <span style={{ width: 58, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: sUp ? "var(--up-color)" : "var(--down-color)" }}>{sUp ? "+" : ""}{s.changePercent.toFixed(2)}%</span>
                  <span style={{ width: 75, fontSize: 10, fontWeight: 500, color: "var(--text-muted)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{s.marketCap}</span>
                  <span style={{ width: 100, fontSize: 9, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.sector}</span>
                  <span style={{ width: 80, fontSize: 9, fontWeight: 500, color: "var(--text-muted)", textAlign: "right" }}>{s.production}</span>
                  <button
                    onClick={(e) => onAddToWatchlist(e, s.code, s.name, s.price)}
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

        {tab === "macro" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)" }}>
              <span style={{ flex: 1, fontSize: 9, color: "var(--text-muted)", fontWeight: 500 }}>指标</span>
              <span style={{ width: 85, fontSize: 9, color: "var(--text-muted)", fontWeight: 500, textAlign: "right" }}>当前值</span>
              <span style={{ width: 75, fontSize: 9, color: "var(--text-muted)", fontWeight: 500, textAlign: "right" }}>前值</span>
              {SortH("变动", 60, "changePercent")}
              <span style={{ flex: 1.2, fontSize: 9, color: "var(--text-muted)", fontWeight: 500 }}>传导逻辑</span>
              <span style={{ width: 55, fontSize: 9, color: "var(--text-muted)", fontWeight: 500, textAlign: "center" }}>对金价</span>
            </div>
            {[...MACRO_FACTORS].sort((a, b) => {
              if (sortField === "changePercent") return sortDir === "desc" ? b.changePercent - a.changePercent : a.changePercent - b.changePercent;
              return 0;
            }).map((f) => {
              const cardMatch = f.code ? mergedCards.find((c: any) => c.code === f.code) : null;
              const isFocused = focusedCode === f.code;
              const canClick = !!f.code && !!cardMatch;
              return (
                <div key={f.name} onClick={() => { if (canClick && cardMatch) onSelectCard({ code: f.code!, name: cardMatch.name, price: cardMatch.price, changePercent: cardMatch.changePercent }); }}
                  style={{ display: "flex", alignItems: "center", padding: "6px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)", cursor: canClick ? "pointer" : "default", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                  onMouseEnter={(e) => { if (canClick && !isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                  onMouseLeave={(e) => { if (canClick && !isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >
                  <span style={{ flex: 1, fontSize: 10, color: isFocused ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600, whiteSpace: "nowrap" }}>{f.name}</span>
                  <span style={{ width: 85, fontSize: 10, fontWeight: 700, fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--text-primary)" }}>{f.value}</span>
                  <span style={{ width: 75, fontSize: 10, fontWeight: 500, fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--text-muted)" }}>{f.prev}</span>
                  <span style={{ width: 60, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: f.changePercent > 0 ? "var(--down-color)" : f.changePercent < 0 ? "var(--up-color)" : "var(--text-muted)" }}>{f.changePercent > 0 ? "+" : ""}{f.changePercent.toFixed(2)}%</span>
                  <span style={{ flex: 1.2, fontSize: 9, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.relation}</span>
                  <span style={{ width: 55, fontSize: 9, fontWeight: 700, textAlign: "center", padding: "2px 6px", borderRadius: 3, color: f.status === "利多" ? "var(--down-color)" : f.status === "利空" ? "var(--up-color)" : "var(--text-muted)", background: f.status === "利多" ? "rgba(76, 175, 80, 0.12)" : f.status === "利空" ? "rgba(227, 93, 93, 0.12)" : "var(--surface-hover)" }}>{f.status}</span>
                </div>
              );
            })}
          </div>
        )}

        {tab === "sentiment" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)" }}>
              <span style={{ flex: 1, fontSize: 9, color: "var(--text-muted)", fontWeight: 500 }}>指标</span>
              <span style={{ width: 72, fontSize: 9, color: "var(--text-muted)", fontWeight: 500, textAlign: "right" }}>当前值</span>
              <span style={{ width: 60, fontSize: 9, color: "var(--text-muted)", fontWeight: 500, textAlign: "center" }}>水平</span>
              {SortH("Z-Score", 55, "zscore", "right")}
              <span style={{ width: 60, fontSize: 9, color: "var(--text-muted)", fontWeight: 500, textAlign: "center" }}>趋势</span>
              <span style={{ width: 60, fontSize: 9, color: "var(--text-muted)", fontWeight: 500, textAlign: "center" }}>信号</span>
              <span style={{ flex: 1.2, fontSize: 9, color: "var(--text-muted)", fontWeight: 500 }}>解读</span>
            </div>
            {[...RISK_SENTIMENT].sort((a, b) => {
              if (sortField === "zscore") return sortDir === "desc" ? b.zscore - a.zscore : a.zscore - b.zscore;
              return 0;
            }).map((r) => {
              const cardMatch = r.relatedCard ? mergedCards.find((c: any) => c.code === r.relatedCard) : null;
              const isFocused = focusedCode === r.relatedCard;
              const canClick = !!r.relatedCard && !!cardMatch;
              return (
                <div key={r.indicator} onClick={() => { if (canClick && cardMatch) onSelectCard({ code: r.relatedCard!, name: cardMatch.name, price: cardMatch.price, changePercent: cardMatch.changePercent }); }}
                  style={{ display: "flex", alignItems: "center", padding: "6px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)", cursor: canClick ? "pointer" : "default", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                  onMouseEnter={(e) => { if (canClick && !isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                  onMouseLeave={(e) => { if (canClick && !isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >
                  <span style={{ flex: 1, fontSize: 10, color: isFocused ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600, whiteSpace: "nowrap" }}>{r.indicator}</span>
                  <span style={{ width: 72, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--text-primary)" }}>{r.value}</span>
                  <span style={{ width: 60, fontSize: 9, fontWeight: 600, textAlign: "center", color: r.level.includes("高") ? "#E35D5D" : r.level.includes("低") ? "var(--down-color)" : "var(--text-muted)" }}>{r.level}</span>
                  <span style={{ width: 55, fontSize: 10, fontWeight: 500, fontFamily: "var(--font-mono)", textAlign: "right", color: Math.abs(r.zscore) >= 2 ? "#F5A623" : "var(--text-muted)" }}>{r.zscore.toFixed(1)}</span>
                  <span style={{ width: 60, fontSize: 9, fontWeight: 500, textAlign: "center", color: r.trend.includes("↑") ? "#E35D5D" : r.trend.includes("↓") ? "var(--down-color)" : "var(--text-muted)" }}>{r.trend}</span>
                  <span style={{ width: 60, fontSize: 9, fontWeight: 700, textAlign: "center", padding: "2px 4px", borderRadius: 3, color: r.signal === "避险" ? "#F5A623" : r.signal === "risk-on" ? "var(--down-color)" : "var(--text-muted)", background: r.signal === "避险" ? "rgba(245,166,35,0.12)" : r.signal === "risk-on" ? "rgba(76,175,80,0.10)" : "var(--surface-hover)" }}>{r.signal}</span>
                  <span style={{ flex: 1.2, fontSize: 9, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.desc}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}