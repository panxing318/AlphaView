import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import TopNav from "@/components/terminal/TopNav";
import ChartArea from "@/components/terminal/ChartArea";
import RightPanel from "@/components/terminal/RightPanel";
import KeyboardShortcutsModal from "@/components/terminal/KeyboardShortcutsModal";
import ChartSettingsModal, { defaultSettings, type ChartSettings } from "@/components/terminal/ChartSettingsModal";
import IndicatorPreferencesModal, { defaultPresets, type IndicatorPreset } from "@/components/terminal/IndicatorPreferencesModal";
import type { Candlestick } from "@/mocks/terminalData";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { useMarketPrices } from "@/hooks/useMarketPrices";
import { useAlerts, useWatchlist } from "@/hooks/useWatchlist";
import NotificationManagerModal from "@/components/terminal/NotificationManagerModal";
import { useMarketAnalysis } from "@/hooks/useMarketAnalysis";
import type React from "react";
import { DndContext, closestCenter, PointerSensor, KeyboardSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import SortableCardWrapper from "@/components/base/SortableCardWrapper";
import SortableHeader from "@/components/base/SortableHeader";

const ETF_CARDS = [
  { code: "510300", name: "沪深300ETF", price: 3.976, change: 0.005, changePercent: 0.13, high: 3.988, low: 3.962, volume: "5.82亿手", amount: "23.15亿", fundScale: "1280亿", trackingIndex: "沪深300", premiumRate: 0.10 },
  { code: "159915", name: "创业板ETF", price: 2.218, change: 0.036, changePercent: 1.64, high: 2.225, low: 2.180, volume: "3.28亿手", amount: "7.28亿", fundScale: "520亿", trackingIndex: "创业板指", premiumRate: 0.15 },
  { code: "588000", name: "科创50ETF", price: 1.024, change: 0.019, changePercent: 1.88, high: 1.029, low: 1.002, volume: "4.56亿手", amount: "4.68亿", fundScale: "380亿", trackingIndex: "科创50", premiumRate: 0.22 },
  { code: "513100", name: "纳指ETF", price: 1.985, change: 0.016, changePercent: 0.79, high: 1.992, low: 1.968, volume: "1.85亿手", amount: "3.68亿", fundScale: "290亿", trackingIndex: "纳斯达克100", premiumRate: 0.18 },
  { code: "513180", name: "恒生科技ETF", price: 0.682, change: -0.008, changePercent: -1.16, high: 0.695, low: 0.678, volume: "6.25亿手", amount: "4.28亿", fundScale: "185亿", trackingIndex: "恒生科技指数", premiumRate: -0.35 },
  { code: "518880", name: "黄金ETF", price: 5.428, change: 0.052, changePercent: 0.97, high: 5.445, low: 5.372, volume: "2.15亿手", amount: "11.68亿", fundScale: "420亿", trackingIndex: "AU9999", premiumRate: 0.05 },
];

const TOP_VOLUME_ETFS = [
  { code: "510300", name: "沪深300ETF", price: 3.976, changePercent: 0.13, amount: "23.15亿", premiumRate: 0.10 },
  { code: "510050", name: "上证50ETF", price: 2.865, changePercent: 0.35, amount: "18.52亿", premiumRate: 0.08 },
  { code: "510500", name: "中证500ETF", price: 6.125, changePercent: -0.25, amount: "15.80亿", premiumRate: -0.12 },
  { code: "159919", name: "沪深300ETF", price: 4.012, changePercent: 0.15, amount: "14.25亿", premiumRate: 0.12 },
  { code: "588000", name: "科创50ETF", price: 1.024, changePercent: 1.88, amount: "12.68亿", premiumRate: 0.22 },
  { code: "159915", name: "创业板ETF", price: 2.218, changePercent: 1.64, amount: "11.95亿", premiumRate: 0.15 },
  { code: "518880", name: "黄金ETF", price: 5.428, changePercent: 0.97, amount: "11.68亿", premiumRate: 0.05 },
  { code: "513100", name: "纳指ETF", price: 1.985, changePercent: 0.79, amount: "9.45亿", premiumRate: 0.18 },
];

const TOP_GAINER_ETFS = [
  { code: "159865", name: "养殖ETF", price: 0.685, changePercent: 4.25, amount: "2.85亿", premiumRate: 0.38 },
  { code: "512880", name: "证券ETF", price: 0.982, changePercent: 3.62, amount: "8.52亿", premiumRate: 0.28 },
  { code: "159996", name: "家电ETF", price: 1.285, changePercent: 3.15, amount: "1.68亿", premiumRate: 0.20 },
  { code: "512660", name: "军工ETF", price: 1.158, changePercent: 2.88, amount: "5.42亿", premiumRate: 0.35 },
  { code: "515050", name: "AIETF", price: 0.952, changePercent: 2.65, amount: "4.15亿", premiumRate: 0.42 },
  { code: "588000", name: "科创50ETF", price: 1.024, changePercent: 1.88, amount: "12.68亿", premiumRate: 0.22 },
  { code: "159915", name: "创业板ETF", price: 2.218, changePercent: 1.64, amount: "11.95亿", premiumRate: 0.15 },
  { code: "512480", name: "半导体ETF", price: 0.885, changePercent: 5.82, amount: "8.95亿", premiumRate: 0.55 },
];

const TOP_PREMIUM_ETFS = [
  { code: "513050", name: "中概互联ETF", price: 0.825, changePercent: 1.28, amount: "6.85亿", premiumRate: 2.85 },
  { code: "159612", name: "标普500ETF", price: 1.682, changePercent: 0.68, amount: "1.25亿", premiumRate: 1.95 },
  { code: "513300", name: "日经ETF", price: 1.185, changePercent: 1.25, amount: "2.68亿", premiumRate: 1.62 },
  { code: "159688", name: "恒生医疗ETF", price: 0.528, changePercent: -1.52, amount: "0.85亿", premiumRate: 1.28 },
  { code: "513500", name: "标普ETF", price: 2.085, changePercent: 0.52, amount: "3.15亿", premiumRate: 0.95 },
  { code: "159870", name: "化工ETF", price: 0.758, changePercent: 0.42, amount: "1.45亿", premiumRate: -1.85 },
  { code: "513180", name: "恒生科技ETF", price: 0.682, changePercent: -1.16, amount: "4.28亿", premiumRate: -0.35 },
  { code: "510500", name: "中证500ETF", price: 6.125, changePercent: -0.25, amount: "15.80亿", premiumRate: -0.12 },
];

const TOP_INFLOW_ETFS = [
  { code: "510300", name: "沪深300ETF", price: 3.976, changePercent: 0.13, amount: "23.15亿", inflow: "8.52亿", consecutiveDays: 5 },
  { code: "510050", name: "上证50ETF", price: 2.865, changePercent: 0.35, amount: "18.52亿", inflow: "6.18亿", consecutiveDays: 3 },
  { code: "588000", name: "科创50ETF", price: 1.024, changePercent: 1.88, amount: "12.68亿", inflow: "5.85亿", consecutiveDays: 7 },
  { code: "512880", name: "证券ETF", price: 0.982, changePercent: 3.62, amount: "8.52亿", inflow: "4.20亿", consecutiveDays: 2 },
  { code: "512660", name: "军工ETF", price: 1.158, changePercent: 2.88, amount: "5.42亿", inflow: "3.65亿", consecutiveDays: 4 },
  { code: "515050", name: "AIETF", price: 0.952, changePercent: 2.65, amount: "4.15亿", inflow: "2.88亿", consecutiveDays: 6 },
  { code: "512480", name: "半导体ETF", price: 0.885, changePercent: 5.82, amount: "8.95亿", inflow: "2.52亿", consecutiveDays: 5 },
  { code: "518880", name: "黄金ETF", price: 5.428, changePercent: 0.97, amount: "11.68亿", inflow: "2.18亿", consecutiveDays: 8 },
];

const BROAD_BASE_ETFS = [
  { code: "510300", name: "沪深300ETF", price: 3.976, changePercent: 0.13, amount: "23.15亿", trackingIndex: "沪深300", premiumRate: 0.10, scale: "1280亿" },
  { code: "510050", name: "上证50ETF", price: 2.865, changePercent: 0.35, amount: "18.52亿", trackingIndex: "上证50", premiumRate: 0.08, scale: "860亿" },
  { code: "510500", name: "中证500ETF", price: 6.125, changePercent: -0.25, amount: "15.80亿", trackingIndex: "中证500", premiumRate: -0.12, scale: "680亿" },
  { code: "159915", name: "创业板ETF", price: 2.218, changePercent: 1.64, amount: "11.95亿", trackingIndex: "创业板指", premiumRate: 0.15, scale: "520亿" },
  { code: "588000", name: "科创50ETF", price: 1.024, changePercent: 1.88, amount: "12.68亿", trackingIndex: "科创50", premiumRate: 0.22, scale: "380亿" },
  { code: "159845", name: "中证1000ETF", price: 2.468, changePercent: 0.41, amount: "6.85亿", trackingIndex: "中证1000", premiumRate: 0.08, scale: "220亿" },
  { code: "563300", name: "中证2000ETF", price: 0.968, changePercent: 0.62, amount: "2.15亿", trackingIndex: "中证2000", premiumRate: 0.12, scale: "68亿" },
  { code: "510880", name: "红利ETF", price: 3.125, changePercent: -0.32, amount: "4.52亿", trackingIndex: "红利指数", premiumRate: -0.05, scale: "350亿" },
];

const SECTOR_ETFS = [
  { code: "512880", name: "证券ETF", price: 0.982, changePercent: 3.62, amount: "8.52亿", trackingIndex: "证券公司", premiumRate: 0.28, scale: "420亿" },
  { code: "512660", name: "军工ETF", price: 1.158, changePercent: 2.88, amount: "5.42亿", trackingIndex: "中证军工", premiumRate: 0.35, scale: "280亿" },
  { code: "512480", name: "半导体ETF", price: 0.885, changePercent: 5.82, amount: "8.95亿", trackingIndex: "中华半导体", premiumRate: 0.55, scale: "350亿" },
  { code: "515050", name: "AIETF", price: 0.952, changePercent: 2.65, amount: "4.15亿", trackingIndex: "人工智能", premiumRate: 0.42, scale: "185亿" },
  { code: "159996", name: "家电ETF", price: 1.285, changePercent: 3.15, amount: "1.68亿", trackingIndex: "家用电器", premiumRate: 0.20, scale: "95亿" },
  { code: "512010", name: "医药ETF", price: 0.528, changePercent: 0.42, amount: "3.85亿", trackingIndex: "300医药", premiumRate: 0.05, scale: "260亿" },
  { code: "159865", name: "养殖ETF", price: 0.685, changePercent: 4.25, amount: "2.85亿", trackingIndex: "中证畜牧", premiumRate: 0.38, scale: "72亿" },
  { code: "159766", name: "旅游ETF", price: 0.862, changePercent: 1.05, amount: "1.25亿", trackingIndex: "中证旅游", premiumRate: 0.15, scale: "48亿" },
];

const OVERSEAS_ETFS = [
  { code: "513100", name: "纳指ETF", price: 1.985, changePercent: 0.79, amount: "9.45亿", trackingIndex: "纳斯达克100", premiumRate: 0.18, scale: "290亿" },
  { code: "513050", name: "中概互联ETF", price: 0.825, changePercent: 1.28, amount: "6.85亿", trackingIndex: "中国互联网", premiumRate: 2.85, scale: "480亿" },
  { code: "513180", name: "恒生科技ETF", price: 0.682, changePercent: -1.16, amount: "4.28亿", trackingIndex: "恒生科技指数", premiumRate: -0.35, scale: "185亿" },
  { code: "159612", name: "标普500ETF", price: 1.682, changePercent: 0.68, amount: "1.25亿", trackingIndex: "标普500", premiumRate: 1.95, scale: "35亿" },
  { code: "513300", name: "日经ETF", price: 1.185, changePercent: 1.25, amount: "2.68亿", trackingIndex: "日经225", premiumRate: 1.62, scale: "52亿" },
  { code: "513500", name: "标普ETF", price: 2.085, changePercent: 0.52, amount: "3.15亿", trackingIndex: "标普500", premiumRate: 0.95, scale: "88亿" },
  { code: "159688", name: "恒生医疗ETF", price: 0.528, changePercent: -1.52, amount: "0.85亿", trackingIndex: "恒生医疗保健", premiumRate: 1.28, scale: "25亿" },
  { code: "513060", name: "恒生ETF", price: 1.158, changePercent: -0.42, amount: "1.52亿", trackingIndex: "恒生指数", premiumRate: -0.22, scale: "42亿" },
];

const BOND_ETFS = [
  { code: "511010", name: "国债ETF", price: 102.580, changePercent: 0.02, amount: "1.25亿", trackingIndex: "上证5年国债", premiumRate: 0.01, scale: "180亿" },
  { code: "511260", name: "十年国债ETF", price: 101.350, changePercent: -0.05, amount: "2.15亿", trackingIndex: "上证10年国债", premiumRate: -0.02, scale: "220亿" },
  { code: "511270", name: "公司债ETF", price: 100.850, changePercent: 0.03, amount: "0.68亿", trackingIndex: "中证公司债", premiumRate: 0.02, scale: "85亿" },
  { code: "511220", name: "城投债ETF", price: 101.680, changePercent: 0.05, amount: "0.42亿", trackingIndex: "中证城投债", premiumRate: 0.04, scale: "52亿" },
  { code: "511360", name: "短融ETF", price: 100.120, changePercent: 0.01, amount: "3.25亿", trackingIndex: "中证短融", premiumRate: 0.01, scale: "320亿" },
  { code: "511380", name: "可转债ETF", price: 1.125, changePercent: 0.85, amount: "5.68亿", trackingIndex: "中证转债", premiumRate: 0.15, scale: "165亿" },
];

const COMMODITY_ETFS = [
  { code: "518880", name: "黄金ETF", price: 5.428, changePercent: 0.97, amount: "11.68亿", trackingIndex: "AU9999", premiumRate: 0.05, scale: "420亿" },
  { code: "159937", name: "黄金ETF", price: 5.415, changePercent: 0.95, amount: "2.85亿", trackingIndex: "AU9999", premiumRate: 0.03, scale: "125亿" },
  { code: "518600", name: "上海金ETF", price: 5.402, changePercent: 0.92, amount: "0.85亿", trackingIndex: "上海金", premiumRate: 0.02, scale: "38亿" },
  { code: "159985", name: "豆粕ETF", price: 1.682, changePercent: -1.25, amount: "1.25亿", trackingIndex: "大商所豆粕", premiumRate: -0.28, scale: "42亿" },
  { code: "159980", name: "有色ETF", price: 1.285, changePercent: 0.52, amount: "0.68亿", trackingIndex: "上期所有色", premiumRate: 0.15, scale: "28亿" },
  { code: "159981", name: "能源化工ETF", price: 0.958, changePercent: -0.82, amount: "0.35亿", trackingIndex: "郑商所能化", premiumRate: -0.18, scale: "15亿" },
];

const MONEY_ETFS = [
  { code: "511880", name: "银华日利ETF", price: 100.058, changePercent: 0.01, amount: "18.52亿", trackingIndex: "—", premiumRate: 0.00, scale: "1280亿" },
  { code: "511990", name: "华宝添益ETF", price: 100.042, changePercent: 0.01, amount: "12.68亿", trackingIndex: "—", premiumRate: 0.00, scale: "950亿" },
  { code: "511660", name: "建信添益ETF", price: 100.038, changePercent: 0.01, amount: "5.85亿", trackingIndex: "—", premiumRate: 0.01, scale: "420亿" },
  { code: "511810", name: "理财金ETF", price: 100.045, changePercent: 0.01, amount: "3.28亿", trackingIndex: "—", premiumRate: 0.00, scale: "280亿" },
  { code: "511820", name: "鹏华添利ETF", price: 100.032, changePercent: 0.01, amount: "1.52亿", trackingIndex: "—", premiumRate: 0.00, scale: "120亿" },
  { code: "511830", name: "华泰货币ETF", price: 100.028, changePercent: 0.01, amount: "0.88亿", trackingIndex: "—", premiumRate: 0.00, scale: "65亿" },
];

type RightTab = "volume" | "gainer" | "premium" | "inflow";
type BottomTab = "broad" | "sector" | "overseas" | "bond" | "commodity" | "money";
type SortDir = "asc" | "desc";
type RightSortField = "changePercent" | "amount" | "premiumRate" | "inflow" | "price";
type ETFItem = { code: string; name: string; price: number; changePercent: number; [key: string]: any };

export default function ETFPage() {
  const [selectedETF, setSelectedETF] = useState(ETF_CARDS[0]);
  const [rightTab, setRightTab] = useState<RightTab>("volume");
  const [rightSortField, setRightSortField] = useState<RightSortField>("amount");
  const [rightSortDir, setRightSortDir] = useState<SortDir>("desc");
  const [focusedETF, setFocusedETF] = useState<ETFItem | null>(null);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [showNotificationManager, setShowNotificationManager] = useState(false);
  const [chartSettings, setChartSettings] = useState<ChartSettings>(defaultSettings);
  const [showChartSettings, setShowChartSettings] = useState(false);
  const [showIndicatorPreferences, setShowIndicatorPreferences] = useState(false);
  const [indicatorPresets, setIndicatorPresets] = useState<IndicatorPreset[]>(defaultPresets);
  const [replayCandle, setReplayCandle] = useState<Candlestick | null>(null);
  const prevPricesRef = useRef<Record<string, number>>({});

  // ── 卡片拖拽排序 ──
  const ETF_CARD_ORDER_KEY = "etf-card-order";
  const defaultEtfCodes = ETF_CARDS.map((c) => c.code);
  const [etfOrderedCodes, setEtfOrderedCodes] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(ETF_CARD_ORDER_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === defaultEtfCodes.length) return parsed;
      }
    } catch { /* ignore */ }
    return defaultEtfCodes;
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

  // ── 当前聚焦代码 ──
  const focusedCode = focusedETF?.code || null;

  // ── Supabase 投研研判数据 ──
  const { analysis, loading: analysisLoading } = useMarketAnalysis(focusedCode || selectedETF.code);

  // ── 折溢价走势 ──
  const [showPremiumChart, setShowPremiumChart] = useState(false);

  // ═══ 折溢价复盘状态 ═══
  const [premiumReplayMode, setPremiumReplayMode] = useState(false);
  const [premiumReplayStep, setPremiumReplayStep] = useState(0);
  const [premiumReplayPlaying, setPremiumReplayPlaying] = useState(false);
  const [premiumReplaySpeed, setPremiumReplaySpeed] = useState(1);
  const premiumReplayTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── 数据链：prices → mergedCards → activeETF → premiumHistory → totalPremiumSteps ──
  const { user } = useAuth();

  // ── 卡片拖拽 Supabase 持久化 ──
  const persistEtfOrder = useCallback(async (order: string[]) => {
    localStorage.setItem(ETF_CARD_ORDER_KEY, JSON.stringify(order));
    if (user) {
      try {
        const dbKey = `${ETF_CARD_ORDER_KEY}_${user.id}`;
        await supabase.from("user_preferences").upsert(
          { key: dbKey, value: order as unknown as Record<string, unknown>, updated_at: new Date().toISOString() },
          { onConflict: "key" },
        );
      } catch { /* silent fail */ }
    }
  }, [user]);

  const handleEtfCardDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setEtfOrderedCodes((prev) => {
      const oldIdx = prev.indexOf(active.id as string);
      const newIdx = prev.indexOf(over.id as string);
      if (oldIdx === -1 || newIdx === -1) return prev;
      const reordered = arrayMove(prev, oldIdx, newIdx);
      persistEtfOrder(reordered);
      return reordered;
    });
  }, [persistEtfOrder]);

  // 登录后拉取云端拖拽顺序
  useEffect(() => {
    if (!user) return;
    const dbKey = `${ETF_CARD_ORDER_KEY}_${user.id}`;
    supabase.from("user_preferences").select("value").eq("key", dbKey).maybeSingle().then(({ data }) => {
      if (data?.value && Array.isArray(data.value)) {
        const remote = data.value as string[];
        if (remote.length === defaultEtfCodes.length && remote.every((c: string) => defaultEtfCodes.includes(c))) {
          setEtfOrderedCodes(remote);
          localStorage.setItem(ETF_CARD_ORDER_KEY, JSON.stringify(remote));
        }
      }
    }).catch(() => {});
  }, [user]);

  const { prices, isConnected, tickCount } = useMarketPrices();
  const isMockMode = !user;
  const { addItem } = useWatchlist(isMockMode ? undefined : prices);

  const mergedCards = useMemo(() => ETF_CARDS.map((c) => {
    const live = prices[c.code];
    if (!isMockMode && live) return { ...c, price: live.price, change: live.change, changePercent: live.changePercent, high: live.high, low: live.low };
    return c;
  }), [prices, isMockMode]);

  const orderedCards = useMemo(() => {
    const map = new Map(mergedCards.map((c) => [c.code, c]));
    return etfOrderedCodes.map((code) => map.get(code)).filter(Boolean) as typeof mergedCards;
  }, [etfOrderedCodes, mergedCards]);

  const activeETF = useMemo(() => mergedCards.find((c) => c.code === selectedETF.code) || mergedCards[0], [mergedCards, selectedETF.code]);

  const premiumHistory = useMemo(() => {
    const baseRate = focusedETF ? (focusedETF.premiumRate ?? activeETF.premiumRate) : activeETF.premiumRate;
    const points: { date: string; rate: number }[] = [];
    let rate = baseRate * 1.6;
    const baseDate = new Date(2025, 5, 21);
    for (let i = 0; i < 60; i++) {
      const d = new Date(baseDate);
      d.setDate(d.getDate() - (59 - i));
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      rate += (Math.random() - 0.5) * 0.25;
      points.push({ date: dateStr, rate });
    }
    return points;
  }, [focusedETF?.code, activeETF.code, focusedETF?.premiumRate, activeETF.premiumRate]);

  const totalPremiumSteps = premiumHistory.length;

  // ── 折溢价复盘自动播放 ──
  useEffect(() => {
    if (premiumReplayMode && premiumReplayPlaying) {
      const intervalMs = premiumReplaySpeed === 3 ? 80 : premiumReplaySpeed === 2 ? 160 : 320;
      premiumReplayTimerRef.current = setInterval(() => {
        setPremiumReplayStep((prev) => {
          if (prev >= totalPremiumSteps - 1) {
            setPremiumReplayPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, intervalMs);
      return () => {
        if (premiumReplayTimerRef.current) clearInterval(premiumReplayTimerRef.current);
      };
    }
    return () => {
      if (premiumReplayTimerRef.current) clearInterval(premiumReplayTimerRef.current);
    };
  }, [premiumReplayMode, premiumReplayPlaying, premiumReplaySpeed, totalPremiumSteps]);

  const enterPremiumReplay = useCallback(() => {
    setPremiumReplayMode(true);
    setPremiumReplayStep(0);
    setPremiumReplayPlaying(false);
  }, []);
  const exitPremiumReplay = useCallback(() => {
    setPremiumReplayMode(false);
    setPremiumReplayStep(0);
    setPremiumReplayPlaying(false);
  }, []);
  const togglePremiumReplayPlay = useCallback(() => {
    setPremiumReplayPlaying((prev) => !prev);
  }, []);
  const stepPremiumForward = useCallback(() => {
    setPremiumReplayStep((prev) => Math.min(prev + 1, totalPremiumSteps - 1));
  }, [totalPremiumSteps]);
  const stepPremiumBack = useCallback(() => {
    setPremiumReplayStep((prev) => Math.max(prev - 1, 0));
  }, []);

  // ── 折溢价复盘 candle → RightPanel ──
  const premiumReplayCandle = useMemo(() => {
    if (!premiumReplayMode || premiumReplayStep >= totalPremiumSteps) return null;
    const t = premiumHistory[premiumReplayStep];
    return {
      date: t.date,
      open: t.rate - 0.05,
      high: t.rate + 0.08,
      low: t.rate - 0.08,
      close: t.rate,
      volume: 0,
      ma5: 0,
      ma10: 0,
      ma20: 0,
    };
  }, [premiumReplayMode, premiumReplayStep, premiumHistory, totalPremiumSteps]);

  // Combined replay candle — premium replay takes priority over chart replay
  const combinedReplayCandle = premiumReplayCandle || replayCandle;

  const showPremium = focusedCode ? (focusedETF as any)?.premiumRate !== undefined : true;

  // Build RightPanel compatible symbol
  const rightPanelSymbol = {
    code: focusedETF?.code || selectedETF.code,
    name: focusedETF?.name || selectedETF.name,
    price: focusedETF?.price || selectedETF.price,
    change: 0,
    changePercent: focusedETF?.changePercent || selectedETF.changePercent,
    prevClose: 0,
    high: 0,
    low: 0,
    volume: "",
    amount: "",
    id: 0,
    group: "etf" as const,
    addedAt: new Date().toISOString(),
  };

  const getPriceFlashClass = (code: string, price: number) => {
    const prev = prevPricesRef.current[code];
    prevPricesRef.current[code] = price;
    if (prev === undefined || prev === price) return "";
    return price > prev ? "price-flash-up" : "price-flash-down";
  };

  const mergeItem = (item: any) => {
    const live = prices[item.code];
    if (!isMockMode && live) return { ...item, price: live.price, changePercent: live.changePercent };
    return item;
  };

  const mergedVolume = useMemo(() => TOP_VOLUME_ETFS.map(mergeItem), [prices, isMockMode]);
  const mergedGainers = useMemo(() => TOP_GAINER_ETFS.map(mergeItem), [prices, isMockMode]);
  const mergedPremium = useMemo(() => TOP_PREMIUM_ETFS.map(mergeItem), [prices, isMockMode]);
  const mergedInflow = useMemo(() => TOP_INFLOW_ETFS.map(mergeItem), [prices, isMockMode]);

  const getRightData = () => {
    const raw = rightTab === "volume" ? mergedVolume : rightTab === "gainer" ? mergedGainers : rightTab === "premium" ? mergedPremium : mergedInflow;
    return [...raw].sort((a: any, b: any) => {
      let vA: number, vB: number;
      if (rightSortField === "premiumRate") { vA = a.premiumRate; vB = b.premiumRate; }
      else if (rightSortField === "inflow") { vA = parseFloat(a.inflow); vB = parseFloat(b.inflow); }
      else if (rightSortField === "amount") { vA = parseFloat(a.amount); vB = parseFloat(b.amount); }
      else if (rightSortField === "price") { vA = a.price; vB = b.price; }
      else { vA = a.changePercent; vB = b.changePercent; }
      return rightSortDir === "desc" ? vB - vA : vA - vB;
    });
  };

  const handleRightSort = (field: RightSortField) => {
    if (rightSortField === field) {
      setRightSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setRightSortField(field);
      setRightSortDir("desc");
    }
  };

  const defaultSortForTab = (tab: RightTab): RightSortField => {
    if (tab === "premium") return "premiumRate";
    if (tab === "inflow") return "inflow";
    if (tab === "volume") return "amount";
    return "changePercent";
  };

  const rightData = getRightData();

  const rightColumns: Record<RightTab, { key: string; label: string; width: number }[]> = {
    volume: [{ key: "amount", label: "成交额", width: 60 }, { key: "premiumRate", label: "折溢价", width: 55 }],
    gainer: [{ key: "amount", label: "成交额", width: 55 }, { key: "premiumRate", label: "折溢价", width: 55 }],
    premium: [{ key: "premiumRate", label: "折溢价", width: 55 }, { key: "amount", label: "成交额", width: 55 }],
    inflow: [{ key: "inflow", label: "净流入", width: 55 }, { key: "consecutiveDays", label: "连续", width: 35 }],
  };

  const handleRightItemClick = (item: any) => {
    setFocusedETF({ code: item.code, name: item.name, price: item.price, changePercent: item.changePercent });
    const match = mergedCards.find((c) => c.code === item.code);
    if (match) setSelectedETF(match);
  };

  const handleBottomSelect = (code: string) => {
    const match = mergedCards.find((c) => c.code === code);
    if (match) {
      setSelectedETF(match);
      setFocusedETF({ code: match.code, name: match.name, price: match.price, changePercent: match.changePercent });
    } else {
      const allData = [...BROAD_BASE_ETFS, ...SECTOR_ETFS, ...OVERSEAS_ETFS, ...BOND_ETFS, ...COMMODITY_ETFS, ...MONEY_ETFS, ...TOP_VOLUME_ETFS, ...TOP_GAINER_ETFS, ...TOP_PREMIUM_ETFS, ...TOP_INFLOW_ETFS];
      const found = allData.find((d) => d.code === code);
      if (found) setFocusedETF({ code: found.code, name: found.name, price: found.price, changePercent: found.changePercent });
    }
  };

  const handleCardClick = (etf: any) => { setFocusedETF(null); setSelectedETF(etf); };

  const handleAddToWatchlist = async (e: React.MouseEvent, code: string, name: string, price: number, changePercent: number) => {
    e.stopPropagation();
    if (isMockMode) {
      addToast("请先登录后再添加自选", "info");
      return;
    }
    try {
      const miniData = Array.from({ length: 30 }, () => price * (1 + (Math.random() - 0.5) * 0.02));
      await addItem(code, name, "etf", miniData);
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
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleEtfCardDragEnd}>
          <SortableContext items={etfOrderedCodes} strategy={horizontalListSortingStrategy}>
            <div style={{ display: "flex", gap: 8, padding: "10px 12px", flexShrink: 0, overflowX: "auto", borderBottom: "1px solid var(--border)" }} className="scrollbar-none">
              {orderedCards.map((etf) => {
                const isUp = etf.changePercent >= 0;
                const isSel = selectedETF.code === etf.code;
                return (
                  <SortableCardWrapper key={etf.code} id={etf.code}>
                    <button onClick={() => handleCardClick(etf)}
                      style={{ flexShrink: 0, width: 200, padding: "10px 14px", borderRadius: 6, border: isSel ? "1.5px solid var(--accent-cyan)" : "1px solid var(--border)", background: isSel ? "var(--surface-hover)" : "var(--card-bg)", cursor: "pointer", textAlign: "left" as const, transition: "all 0.15s", display: "flex", flexDirection: "column", gap: 3 }}
                      onMouseEnter={(e) => { if (!isSel) (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)"; }}
                      onMouseLeave={(e) => { if (!isSel) (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 500 }}>{etf.name}</span>
                        <span style={{ fontSize: 9, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{etf.trackingIndex}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                        <span className={getPriceFlashClass(etf.code, etf.price)} style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-mono)", lineHeight: 1 }}>{etf.price.toFixed(3)}</span>
                        <span style={{ fontSize: 12, fontWeight: 600, color: isUp ? "var(--up-color)" : "var(--down-color)", fontFamily: "var(--font-mono)", whiteSpace: "nowrap" }}>{isUp ? "+" : ""}{etf.changePercent.toFixed(2)}%</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ fontSize: 9, color: "var(--text-muted)" }}>溢价 {etf.premiumRate >= 0 ? "+" : ""}{etf.premiumRate.toFixed(2)}%</span>
                        <span style={{ fontSize: 9, color: "var(--text-muted)" }}>规模 {etf.fundScale}</span>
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
            {focusedETF && (
              <div style={{ display: "flex", alignItems: "center", padding: "3px 12px", background: "var(--surface-hover)", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0, gap: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: "var(--accent-cyan)" }}>聚焦 {focusedETF.name} ({focusedETF.code})</span>
                <button onClick={() => setFocusedETF(null)} style={{ fontSize: 9, color: "var(--text-muted)", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border)", borderRadius: 3, padding: "1px 8px", cursor: "pointer", whiteSpace: "nowrap" }}>
                  <i className="ri-arrow-go-back-line" style={{ fontSize: 9, marginRight: 3 }}></i>返回指数
                </button>
              </div>
            )}
            <ChartArea
              onAddAlert={() => {}}
              symbolCode={focusedETF?.code || selectedETF.code}
              symbolPrice={focusedETF ? {
                code: focusedETF.code, name: focusedETF.name,
                price: focusedETF.price, prevClose: focusedETF.price / (1 + focusedETF.changePercent / 100),
                change: focusedETF.price - focusedETF.price / (1 + focusedETF.changePercent / 100),
                changePercent: focusedETF.changePercent, high: focusedETF.price * 1.02, low: focusedETF.price * 0.98,
              } : {
                code: activeETF.code, name: activeETF.name,
                price: activeETF.price, prevClose: activeETF.price / (1 + activeETF.changePercent / 100),
                change: activeETF.change, changePercent: activeETF.changePercent,
                high: activeETF.high, low: activeETF.low,
              }}
              onReplayTick={setReplayCandle}
              chartSettings={chartSettings}
            />
          </div>

          {/* Right panel + Ranking */}
          <div className="w-full lg:w-[290px]" style={{ flexShrink: 0, display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--panel-bg)" }}>
            <div style={{ display: "flex", gap: 1, padding: "4px 6px", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0, alignItems: "center" }}>
              {[{ key: "volume" as const, label: "成交额榜" }, { key: "gainer" as const, label: "涨幅榜" }, { key: "premium" as const, label: "折溢价榜" }, { key: "inflow" as const, label: "资金流入" }].map((tab) => (
                <button key={tab.key} onClick={() => { setRightTab(tab.key); setRightSortField(defaultSortForTab(tab.key)); setRightSortDir("desc"); }} className="timeframe-btn" style={{ background: rightTab === tab.key ? "var(--surface-hover)" : "transparent", color: rightTab === tab.key ? "var(--text-primary)" : "var(--text-muted)", fontSize: 10, padding: "3px 7px" }}>{tab.label}</button>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", padding: "4px 10px", gap: 6, borderBottom: "1px solid var(--border-subtle)", flexShrink: 0 }}>
              <span style={{ width: 16, fontSize: 8, color: "var(--text-muted)" }}>#</span>
              <span style={{ flex: 1, fontSize: 8, color: "var(--text-muted)" }}>代码/名称</span>
              <SortableHeader label="最新价" width={52} field="price" currentField={rightSortField} sortDir={rightSortDir} fontSize={8} onClick={() => handleRightSort("price")} />
              <SortableHeader label="涨跌幅" width={45} field="changePercent" currentField={rightSortField} sortDir={rightSortDir} fontSize={8} onClick={() => handleRightSort("changePercent")} />
              {rightColumns[rightTab].map((col) => {
                const fieldMap: Record<string, RightSortField> = { amount: "amount", premiumRate: "premiumRate", inflow: "inflow" };
                const field = fieldMap[col.key];
                if (!field) return <span key={col.key} style={{ width: col.width, fontSize: 8, color: "var(--text-muted)", textAlign: "right" }}>{col.label}</span>;
                return <SortableHeader key={col.key} label={col.label} width={col.width} field={field} currentField={rightSortField} sortDir={rightSortDir} fontSize={8} onClick={() => handleRightSort(field)} />;
              })}
            </div>
            <div style={{ flex: 1, overflow: "auto", minHeight: 0 }}>
              {rightData.map((item: any, i) => {
                const isUp = item.changePercent >= 0;
                const isFocused = focusedCode === item.code;
                return (
                  <div key={item.code} onClick={() => handleRightItemClick(item)}
                    style={{ display: "flex", alignItems: "center", padding: "5px 10px", gap: 6, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                    onMouseEnter={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                    onMouseLeave={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                  >
                    <span style={{ width: 16, fontSize: 10, fontWeight: 600, color: i < 3 ? "var(--down-color)" : "var(--text-muted)", textAlign: "center" }}>{i + 1}</span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <span style={{ fontSize: 9, color: isFocused ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600, fontFamily: "var(--font-mono)", display: "block" }}>{item.code}</span>
                      <span style={{ fontSize: 9, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "block" }}>{item.name}</span>
                    </div>
                    <span style={{ width: 52, fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{item.price.toFixed(3)}</span>
                    <span style={{ width: 45, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", color: isUp ? "var(--up-color)" : "var(--down-color)", textAlign: "right" }}>{isUp ? "+" : ""}{item.changePercent.toFixed(2)}%</span>
                    {rightColumns[rightTab].map((col) => {
                      let val = item[col.key];
                      if (col.key === "premiumRate") val = `${val >= 0 ? "+" : ""}${val.toFixed(2)}%`;
                      if (col.key === "consecutiveDays") val = `${val}天`;
                      return (<span key={col.key} style={{ width: col.width, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: col.key === "premiumRate" ? (item[col.key] >= 0 ? "var(--up-color)" : "var(--down-color)") : "var(--text-primary)" }}>{val}</span>);
                    })}
                    <button
                      onClick={(e) => handleAddToWatchlist(e, item.code, item.name, item.price, item.changePercent)}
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
              onToast={addToast}
              replayCandle={combinedReplayCandle}
              analysisData={analysis}
              analysisLoading={analysisLoading}
            />
          </div>
        </div>

        {/* ── 折溢价走势 ── */}
        <div style={{ flexShrink: 0, borderTop: "1px solid var(--border)", background: "var(--panel-bg)" }}>
          <div style={{ padding: "4px 12px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}
            onClick={(e) => { if (!(e.target as HTMLElement).closest("button")) setShowPremiumChart(!showPremiumChart); }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className={showPremiumChart ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line"} style={{ fontSize: 10, color: "var(--text-muted)" }}></i>
              </div>
              <span style={{ fontSize: 10, fontWeight: 600, color: "var(--text-primary)" }}>折溢价率走势</span>
              <span style={{ fontSize: 9, color: "var(--text-muted)" }}>— ETF价格 vs IOPV净值的偏离程度</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 9, color: "var(--text-muted)" }}>
                当前 {((focusedETF as any)?.premiumRate ?? activeETF.premiumRate) >= 0 ? "+" : ""}{(focusedETF as any)?.premiumRate ?? activeETF.premiumRate}%
              </span>
              {showPremiumChart && !premiumReplayMode && (
                <button onClick={(e) => { e.stopPropagation(); enterPremiumReplay(); }}
                  style={{ fontSize: 9, fontWeight: 600, padding: "2px 8px", borderRadius: 3, border: "1px solid var(--accent-cyan)", background: "var(--accent-cyan-dim)", color: "var(--accent-cyan)", cursor: "pointer", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 3 }}
                >
                  <div style={{ width: 9, height: 9, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <i className="ri-play-circle-line" style={{ fontSize: 9 }}></i>
                  </div>
                  复盘
                </button>
              )}
              {showPremiumChart && premiumReplayMode && (
                <div style={{ display: "flex", alignItems: "center", gap: 3 }} onClick={(e) => e.stopPropagation()}>
                  <button onClick={stepPremiumBack} style={{ width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--surface-hover)", border: "1px solid var(--border)", borderRadius: 3, cursor: "pointer", color: "var(--text-secondary)" }}>
                    <i className="ri-skip-back-line" style={{ fontSize: 9 }}></i>
                  </button>
                  <button onClick={togglePremiumReplayPlay} style={{ width: 22, height: 18, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--accent-cyan)", border: "none", borderRadius: 3, cursor: "pointer", color: "var(--accent-cyan-contrast)" }}>
                    <i className={premiumReplayPlaying ? "ri-pause-fill" : "ri-play-fill"} style={{ fontSize: 9 }}></i>
                  </button>
                  <button onClick={stepPremiumForward} style={{ width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--surface-hover)", border: "1px solid var(--border)", borderRadius: 3, cursor: "pointer", color: "var(--text-secondary)" }}>
                    <i className="ri-skip-forward-line" style={{ fontSize: 9 }}></i>
                  </button>
                  <div style={{ width: 1, height: 12, background: "var(--border)", margin: "0 1px" }} />
                  <button onClick={() => setPremiumReplaySpeed(premiumReplaySpeed === 1 ? 2 : premiumReplaySpeed === 2 ? 3 : 1)}
                    style={{ fontSize: 8, fontWeight: 600, padding: "1px 5px", borderRadius: 3, border: "1px solid var(--border)", background: "var(--surface-hover)", color: "var(--text-secondary)", cursor: "pointer", whiteSpace: "nowrap", fontFamily: "var(--font-mono)", minWidth: 22 }}
                  >
                    {premiumReplaySpeed}x
                  </button>
                  <span style={{ fontSize: 8, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{premiumReplayStep + 1}/{totalPremiumSteps}</span>
                  <button onClick={exitPremiumReplay} style={{ fontSize: 8, fontWeight: 500, padding: "1px 5px", borderRadius: 3, border: "1px solid #E35D5D", background: "transparent", color: "#E35D5D", cursor: "pointer", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 1 }}>
                    <div style={{ width: 7, height: 7, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <i className="ri-close-line" style={{ fontSize: 7 }}></i>
                    </div>
                    退出
                  </button>
                </div>
              )}
            </div>
          </div>
          {showPremiumChart && (
            <div style={{ padding: "4px 12px 8px", height: 120, position: "relative" }}>
              <svg viewBox="0 0 900 100" style={{ width: "100%", height: "100%" }} preserveAspectRatio="none">
                {/* Zero line */}
                <line x1={0} y1={50} x2={900} y2={50} stroke="var(--border)" strokeWidth={0.5} strokeDasharray="3 3" />
                {/* Positive zone */}
                <rect x={0} y={0} width={900} height={50} fill="rgba(63,185,80,0.04)" />
                {/* Negative zone */}
                <rect x={0} y={50} width={900} height={50} fill="rgba(248,81,73,0.04)" />

                {/* Data line — full or partial depending on replay */}
                {(() => {
                  const allRates = premiumHistory.map((p) => p.rate);
                  const absMax = Math.max(Math.abs(Math.max(...allRates)), Math.abs(Math.min(...allRates)), 1);
                  const scale = 50 / absMax;
                  const visibleData = premiumReplayMode ? premiumHistory.slice(0, premiumReplayStep + 1) : premiumHistory;

                  if (visibleData.length < 2) {
                    const p = visibleData[0];
                    const x = 0;
                    const y = 50 - p.rate * scale;
                    return (
                      <>
                        <circle cx={x} cy={y} r="2.5" fill="var(--accent-cyan)" />
                        {premiumReplayMode && (
                          <circle cx={x} cy={y} r="5" fill="var(--accent-cyan)" stroke="var(--terminal-bg)" strokeWidth="2">
                            <animate attributeName="opacity" values="1;0.4;1" dur="1.5s" repeatCount="indefinite" />
                          </circle>
                        )}
                      </>
                    );
                  }

                  const pts = visibleData.map((p, i) => {
                    const x = premiumReplayMode
                      ? (i / Math.max(totalPremiumSteps - 1, 1)) * 900
                      : (premiumHistory.indexOf(p) / Math.max(premiumHistory.length - 1, 1)) * 900;
                    const y = 50 - p.rate * scale;
                    return `${x},${y}`;
                  }).join(" ");

                  const lastX = premiumReplayMode
                    ? ((premiumReplayStep) / Math.max(totalPremiumSteps - 1, 1)) * 900
                    : 900;

                  return (
                    <>
                      {/* Area fill */}
                      <polygon fill="rgba(63,185,80,0.12)" points={`${pts} ${lastX},50 0,50`} />
                      <polygon fill="rgba(248,81,73,0.08)" points={`${pts} ${lastX},50 0,50`} />
                      {/* Line */}
                      <polyline fill="none" stroke="var(--accent-cyan)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" points={pts} />
                      {/* Current dot in replay */}
                      {premiumReplayMode && premiumReplayStep < totalPremiumSteps && (
                        <circle cx={lastX} cy={50 - visibleData[visibleData.length - 1].rate * scale} r="5" fill="var(--accent-cyan)" stroke="var(--terminal-bg)" strokeWidth="2">
                          <animate attributeName="opacity" values="1;0.4;1" dur="1.5s" repeatCount="indefinite" />
                        </circle>
                      )}
                      {/* End dot in normal mode */}
                      {!premiumReplayMode && (
                        <circle cx={900} cy={50 - visibleData[visibleData.length - 1].rate * scale} r="3" fill="var(--accent-cyan)" stroke="var(--terminal-bg)" strokeWidth="1.5" />
                      )}
                    </>
                  );
                })()}

                {/* Y labels */}
                <text x={895} y={12} fill="var(--text-muted)" fontSize={6} textAnchor="end" fontFamily="var(--font-mono)">
                  +{Math.max(Math.abs(Math.max(...premiumHistory.map((p) => p.rate))), Math.abs(Math.min(...premiumHistory.map((p) => p.rate))), 2).toFixed(1)}%
                </text>
                <text x={895} y={48} fill="var(--text-muted)" fontSize={6} textAnchor="end" fontFamily="var(--font-mono)">0%</text>
                <text x={895} y={88} fill="var(--text-muted)" fontSize={6} textAnchor="end" fontFamily="var(--font-mono)">
                  -{Math.max(Math.abs(Math.min(...premiumHistory.map((p) => p.rate))), 1).toFixed(1)}%
                </text>

                {/* X labels */}
                {premiumHistory.filter((_, i) => i % 15 === 0 || i === premiumHistory.length - 1).map((p, idx) => (
                  <text key={idx} x={(premiumHistory.indexOf(p) / Math.max(premiumHistory.length - 1, 1)) * 900} y={98} fill="var(--text-muted)" fontSize={5} textAnchor="middle" fontFamily="var(--font-mono)">
                    {p.date.slice(5)}
                  </text>
                ))}
              </svg>
              {/* Legend */}
              <div style={{ position: "absolute", top: 4, left: 12, display: "flex", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <div style={{ width: 8, height: 3, borderRadius: 1, background: "rgba(63,185,80,0.4)" }} />
                  <span style={{ fontSize: 7, color: "var(--text-muted)" }}>溢价区</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <div style={{ width: 8, height: 3, borderRadius: 1, background: "rgba(248,81,73,0.4)" }} />
                  <span style={{ fontSize: 7, color: "var(--text-muted)" }}>折价区</span>
                </div>
              </div>
              {/* Replay overlay info */}
              {premiumReplayMode && premiumReplayStep < totalPremiumSteps && (
                <div style={{ position: "absolute", top: 4, right: 12, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 1 }}>
                  <span style={{ fontSize: 9, fontWeight: 700, color: "#F0883E", fontFamily: "var(--font-mono)" }}>{premiumHistory[premiumReplayStep].date}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, fontFamily: "var(--font-mono)", color: premiumHistory[premiumReplayStep].rate >= 0 ? "var(--up-color)" : "var(--down-color)" }}>
                    {premiumHistory[premiumReplayStep].rate >= 0 ? "+" : ""}{premiumHistory[premiumReplayStep].rate.toFixed(2)}%
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        <ETFBottomPanels prices={prices} isMockMode={isMockMode} focusedCode={focusedCode} onSelectETF={handleBottomSelect} onAddToWatchlist={handleAddToWatchlist} />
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

function ETFBottomPanels({ prices, isMockMode, focusedCode, onSelectETF, onAddToWatchlist }: { prices: Record<string, any>; isMockMode: boolean; focusedCode: string | null; onSelectETF: (code: string) => void; onAddToWatchlist: (e: React.MouseEvent, code: string, name: string, price: number, changePercent: number) => void }) {
  const [tab, setTab] = useState<BottomTab>("broad");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [sortField, setSortField] = useState<"changePercent" | "amount" | "premiumRate" | "price">("changePercent");

  const tabs: { key: BottomTab; label: string }[] = [
    { key: "broad", label: "宽基ETF" }, { key: "sector", label: "行业ETF" }, { key: "overseas", label: "跨境ETF" },
    { key: "bond", label: "债券ETF" }, { key: "commodity", label: "商品ETF" }, { key: "money", label: "货币ETF" },
  ];

  const merge = (item: any) => {
    const live = prices[item.code];
    if (!isMockMode && live) return { ...item, price: live.price, changePercent: live.changePercent };
    return item;
  };

  const dataMap: Record<BottomTab, any[]> = {
    broad: BROAD_BASE_ETFS.map(merge), sector: SECTOR_ETFS.map(merge), overseas: OVERSEAS_ETFS.map(merge),
    bond: BOND_ETFS.map(merge), commodity: COMMODITY_ETFS.map(merge), money: MONEY_ETFS.map(merge),
  };

  const data = useMemo(() => {
    const raw = dataMap[tab];
    return [...raw].sort((a: any, b: any) => {
      if (sortField === "amount") return sortDir === "desc" ? parseFloat(b.amount) - parseFloat(a.amount) : parseFloat(a.amount) - parseFloat(b.amount);
      if (sortField === "premiumRate") return sortDir === "desc" ? b.premiumRate - a.premiumRate : a.premiumRate - b.premiumRate;
      if (sortField === "price") return sortDir === "desc" ? b.price - a.price : a.price - b.price;
      return sortDir === "desc" ? b.changePercent - a.changePercent : a.changePercent - b.changePercent;
    });
  }, [tab, sortDir, sortField, prices, isMockMode]);

  const handleHeaderClick = (field: "changePercent" | "amount" | "premiumRate" | "price") => {
    if (sortField === field) {
      setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const sortHeaders = [
    { label: "代码/名称", flex: 1.5, sortable: false, field: null as null },
    { label: "最新价", width: 65, align: "right" as const, sortable: true, field: "price" as const },
    { label: "涨跌幅", width: 60, align: "right" as const, sortable: true, field: "changePercent" as const },
    { label: "成交额", width: 72, align: "right" as const, sortable: true, field: "amount" as const },
    { label: "跟踪指数", width: 100, align: "left" as const, sortable: false, field: null as null },
    { label: "折溢价率", width: 65, align: "right" as const, sortable: true, field: "premiumRate" as const },
    { label: "基金规模", width: 70, align: "right" as const, sortable: false, field: null as null },
  ];

  return (
    <div style={{ flexShrink: 0, borderTop: "1px solid var(--border)", background: "var(--panel-bg)", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", gap: 1, padding: "6px 12px", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0, overflowX: "auto", alignItems: "center" }} className="scrollbar-none">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className="timeframe-btn" style={{ background: tab === t.key ? "var(--surface-hover)" : "transparent", color: tab === t.key ? "var(--text-primary)" : "var(--text-muted)", fontSize: 10, padding: "3px 10px", whiteSpace: "nowrap" }}>{t.label}</button>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)", flexShrink: 0 }}>
        {sortHeaders.map((h) => {
          if (h.sortable && h.field) {
            return (
              <SortableHeader
                key={h.label}
                label={h.label}
                field={h.field}
                currentField={sortField}
                sortDir={sortDir}
                width={h.width}
                flex={h.flex}
                align={h.align || "left"}
                fontSize={9}
                onClick={() => handleHeaderClick(h.field!)}
              />
            );
          }
          return (
            <span key={h.label} style={{ fontSize: 9, color: "var(--text-muted)", fontWeight: 500, flex: h.flex || undefined, width: h.width || undefined, textAlign: h.align || "left", whiteSpace: "nowrap" }}>{h.label}</span>
          );
        })}
      </div>
      <div style={{ maxHeight: 220, overflow: "auto" }}>
        {data.map((etf, i) => {
          const isUp = etf.changePercent >= 0;
          const isFocused = focusedCode === etf.code;
          return (
            <div key={etf.code} onClick={() => onSelectETF(etf.code)}
              style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
              onMouseEnter={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
              onMouseLeave={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
            >
              <div style={{ flex: 1.5, display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
                <span style={{ fontSize: 9, color: i < 3 ? "var(--down-color)" : "var(--text-muted)", fontWeight: 600, width: 14, textAlign: "center", flexShrink: 0 }}>{i + 1}</span>
                <div style={{ minWidth: 0 }}>
                  <span style={{ fontSize: 10, color: isFocused ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600, fontFamily: "var(--font-mono)", display: "block", lineHeight: 1.3 }}>{etf.code}</span>
                  <span style={{ fontSize: 9, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "block", lineHeight: 1.3 }}>{etf.name}</span>
                </div>
              </div>
              <span style={{ width: 65, fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{etf.price.toFixed(3)}</span>
              <span style={{ width: 60, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: isUp ? "var(--up-color)" : "var(--down-color)" }}>{isUp ? "+" : ""}{etf.changePercent.toFixed(2)}%</span>
              <span style={{ width: 72, fontSize: 10, fontWeight: 500, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{etf.amount}</span>
              <span style={{ width: 100, fontSize: 9, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{etf.trackingIndex}</span>
              <span style={{ width: 65, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: etf.premiumRate >= 0 ? "var(--up-color)" : "var(--down-color)" }}>{etf.premiumRate >= 0 ? "+" : ""}{etf.premiumRate.toFixed(2)}%</span>
              <span style={{ width: 70, fontSize: 10, fontWeight: 500, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{etf.scale}</span>
              <button
                onClick={(e) => onAddToWatchlist(e, etf.code, etf.name, etf.price, etf.changePercent)}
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
    </div>
  );
}