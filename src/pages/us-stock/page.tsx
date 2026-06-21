import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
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
import type React from "react";
import { DndContext, closestCenter, PointerSensor, KeyboardSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import SortableCardWrapper from "@/components/base/SortableCardWrapper";
import NotificationManagerModal from "@/components/terminal/NotificationManagerModal";
import { supabase } from "@/lib/supabase";

const US_INDEX_CARDS = [
  { code: "DJI", name: "道琼斯", price: 42580.50, change: 285.30, changePercent: 0.67, high: 42650.00, low: 42280.00, type: "工业指数", label: "DJI" },
  { code: "SPX", name: "标普500", price: 5872.30, change: 42.15, changePercent: 0.72, high: 5885.00, low: 5828.00, type: "大盘指数", label: "SPX" },
  { code: "IXIC", name: "纳斯达克", price: 18850.20, change: 168.40, changePercent: 0.90, high: 18920.00, low: 18680.00, type: "科技指数", label: "IXIC" },
  { code: "NDX", name: "纳斯达克100", price: 20780.50, change: 195.20, changePercent: 0.95, high: 20850.00, low: 20580.00, type: "科技蓝筹", label: "NDX" },
  { code: "RUT", name: "罗素2000", price: 2158.40, change: -12.60, changePercent: -0.58, high: 2180.00, low: 2145.00, type: "小盘指数", label: "RUT" },
  { code: "VIX", name: "VIX恐慌", price: 14.25, change: -0.85, changePercent: -5.63, high: 15.50, low: 13.80, type: "波动率", label: "VIX", isVIX: true },
];

const MAGNIFICENT_SEVEN = [
  { code: "AAPL", name: "Apple", price: 228.50, changePercent: 1.25, marketCap: "3.52万亿", sector: "消费电子", pe: 32.5, employees: "16.1万" },
  { code: "MSFT", name: "Microsoft", price: 452.80, changePercent: 0.85, marketCap: "3.36万亿", sector: "软件/云", pe: 36.2, employees: "22.8万" },
  { code: "NVDA", name: "NVIDIA", price: 128.50, changePercent: 3.20, marketCap: "3.18万亿", sector: "AI芯片", pe: 52.8, employees: "2.9万" },
  { code: "GOOGL", name: "Alphabet", price: 188.20, changePercent: 1.05, marketCap: "2.32万亿", sector: "互联网", pe: 25.8, employees: "18.2万" },
  { code: "AMZN", name: "Amazon", price: 225.80, changePercent: 1.52, marketCap: "2.35万亿", sector: "电商/云", pe: 42.5, employees: "152.5万" },
  { code: "META", name: "Meta", price: 585.40, changePercent: 2.15, marketCap: "1.48万亿", sector: "社交/广告", pe: 28.5, employees: "7.2万" },
  { code: "TSLA", name: "Tesla", price: 252.80, changePercent: -1.85, marketCap: "0.80万亿", sector: "电动车", pe: 58.2, employees: "12.5万" },
];

const HOT_GAINERS = [
  { code: "SMCI", name: "Super Micro", price: 885.20, changePercent: 8.52, amount: "85.2亿", sector: "AI服务器" },
  { code: "PLTR", name: "Palantir", price: 42.80, changePercent: 6.35, amount: "42.5亿", sector: "AI/大数据" },
  { code: "AMD", name: "AMD", price: 168.50, changePercent: 5.20, amount: "68.5亿", sector: "芯片" },
  { code: "ARM", name: "ARM Holdings", price: 145.80, changePercent: 4.85, amount: "25.8亿", sector: "芯片设计" },
  { code: "SNOW", name: "Snowflake", price: 168.20, changePercent: 4.15, amount: "18.2亿", sector: "数据平台" },
  { code: "CRWD", name: "CrowdStrike", price: 385.50, changePercent: 3.80, amount: "32.5亿", sector: "网络安全" },
  { code: "UBER", name: "Uber", price: 78.50, changePercent: 3.25, amount: "28.5亿", sector: "出行" },
  { code: "DDOG", name: "Datadog", price: 128.50, changePercent: 2.95, amount: "15.8亿", sector: "监控平台" },
];

const HOT_LOSERS = [
  { code: "INTC", name: "Intel", price: 32.50, changePercent: -4.25, amount: "28.5亿", sector: "芯片制造" },
  { code: "NKE", name: "Nike", price: 75.20, changePercent: -3.85, amount: "22.8亿", sector: "运动品牌" },
  { code: "BA", name: "Boeing", price: 168.50, changePercent: -3.20, amount: "35.2亿", sector: "航空航天" },
  { code: "PFE", name: "Pfizer", price: 25.80, changePercent: -2.85, amount: "18.5亿", sector: "制药" },
  { code: "CVX", name: "Chevron", price: 148.50, changePercent: -2.50, amount: "25.8亿", sector: "能源" },
  { code: "DIS", name: "Disney", price: 95.20, changePercent: -2.15, amount: "20.5亿", sector: "娱乐" },
  { code: "SBUX", name: "Starbucks", price: 88.50, changePercent: -1.95, amount: "15.2亿", sector: "餐饮" },
  { code: "KO", name: "Coca-Cola", price: 62.80, changePercent: -1.25, amount: "12.8亿", sector: "消费品" },
];

const TOP_VOLUME_US = [
  { code: "NVDA", name: "NVIDIA", price: 128.50, changePercent: 3.20, amount: "285.5亿" },
  { code: "TSLA", name: "Tesla", price: 252.80, changePercent: -1.85, amount: "225.8亿" },
  { code: "AAPL", name: "Apple", price: 228.50, changePercent: 1.25, amount: "185.2亿" },
  { code: "AMD", name: "AMD", price: 168.50, changePercent: 5.20, amount: "168.5亿" },
  { code: "SMCI", name: "Super Micro", price: 885.20, changePercent: 8.52, amount: "152.8亿" },
  { code: "AMZN", name: "Amazon", price: 225.80, changePercent: 1.52, amount: "142.5亿" },
  { code: "MSFT", name: "Microsoft", price: 452.80, changePercent: 0.85, amount: "128.5亿" },
  { code: "META", name: "Meta", price: 585.40, changePercent: 2.15, amount: "115.2亿" },
];

const US_ETFS = [
  { code: "QQQ", name: "纳指100ETF", price: 495.80, changePercent: 0.95, amount: "285亿", expenseRatio: "0.20%", aum: "2580亿", premiumRate: 0.15 },
  { code: "SPY", name: "标普500ETF", price: 585.20, changePercent: 0.72, amount: "320亿", expenseRatio: "0.09%", aum: "5280亿", premiumRate: 0.08 },
  { code: "IWM", name: "罗素2000ETF", price: 215.80, changePercent: -0.58, amount: "68亿", expenseRatio: "0.19%", aum: "680亿", premiumRate: -0.22 },
  { code: "DIA", name: "道指ETF", price: 425.50, changePercent: 0.65, amount: "15亿", expenseRatio: "0.16%", aum: "350亿", premiumRate: 0.12 },
  { code: "VTI", name: "全市场ETF", price: 288.50, changePercent: 0.70, amount: "42亿", expenseRatio: "0.03%", aum: "1.68万亿", premiumRate: 0.05 },
  { code: "SOXX", name: "半导体ETF", price: 628.50, changePercent: 2.85, amount: "52亿", expenseRatio: "0.35%", aum: "185亿", premiumRate: 0.42 },
  { code: "XLK", name: "科技板块ETF", price: 228.50, changePercent: 1.15, amount: "38亿", expenseRatio: "0.09%", aum: "720亿", premiumRate: 0.10 },
  { code: "TQQQ", name: "三倍做多纳指", price: 85.20, changePercent: 2.85, amount: "95亿", expenseRatio: "0.88%", aum: "280亿", premiumRate: 0.55 },
];

const US_FLOW = [
  { code: "NVDA", name: "NVIDIA", price: 128.50, changePercent: 3.20, flowNet: "+28.5亿", flowMain: "+18.2亿", flowRetail: "+10.3亿" },
  { code: "AMD", name: "AMD", price: 168.50, changePercent: 5.20, flowNet: "+15.8亿", flowMain: "+11.5亿", flowRetail: "+4.3亿" },
  { code: "SMCI", name: "Super Micro", price: 885.20, changePercent: 8.52, flowNet: "+12.2亿", flowMain: "+8.8亿", flowRetail: "+3.4亿" },
  { code: "AAPL", name: "Apple", price: 228.50, changePercent: 1.25, flowNet: "+8.5亿", flowMain: "+5.2亿", flowRetail: "+3.3亿" },
  { code: "MSFT", name: "Microsoft", price: 452.80, changePercent: 0.85, flowNet: "+6.8亿", flowMain: "+4.5亿", flowRetail: "+2.3亿" },
  { code: "META", name: "Meta", price: 585.40, changePercent: 2.15, flowNet: "+5.2亿", flowMain: "+3.8亿", flowRetail: "+1.4亿" },
  { code: "AMZN", name: "Amazon", price: 225.80, changePercent: 1.52, flowNet: "+4.8亿", flowMain: "+3.2亿", flowRetail: "+1.6亿" },
  { code: "TSLA", name: "Tesla", price: 252.80, changePercent: -1.85, flowNet: "-8.2亿", flowMain: "-5.8亿", flowRetail: "-2.4亿" },
  { code: "INTC", name: "Intel", price: 32.50, changePercent: -4.25, flowNet: "-6.5亿", flowMain: "-4.2亿", flowRetail: "-2.3亿" },
  { code: "BA", name: "Boeing", price: 168.50, changePercent: -3.20, flowNet: "-4.8亿", flowMain: "-3.5亿", flowRetail: "-1.3亿" },
  { code: "NKE", name: "Nike", price: 75.20, changePercent: -3.85, flowNet: "-3.8亿", flowMain: "-2.8亿", flowRetail: "-1.0亿" },
  { code: "PFE", name: "Pfizer", price: 25.80, changePercent: -2.85, flowNet: "-2.2亿", flowMain: "-1.5亿", flowRetail: "-0.7亿" },
];

const TECH_STOCKS = [
  { code: "AAPL", name: "Apple", price: 228.50, changePercent: 1.25, marketCap: "3.52万亿", sector: "消费电子" },
  { code: "MSFT", name: "Microsoft", price: 452.80, changePercent: 0.85, marketCap: "3.36万亿", sector: "软件/云服务" },
  { code: "GOOGL", name: "Alphabet", price: 188.20, changePercent: 1.05, marketCap: "2.32万亿", sector: "互联网/搜索" },
  { code: "AMZN", name: "Amazon", price: 225.80, changePercent: 1.52, marketCap: "2.35万亿", sector: "电商/云计算" },
  { code: "META", name: "Meta", price: 585.40, changePercent: 2.15, marketCap: "1.48万亿", sector: "社交/广告" },
  { code: "TSLA", name: "Tesla", price: 252.80, changePercent: -1.85, marketCap: "0.80万亿", sector: "电动车/AI" },
  { code: "AVGO", name: "Broadcom", price: 182.50, changePercent: 1.68, marketCap: "0.85万亿", sector: "网络芯片" },
  { code: "ORCL", name: "Oracle", price: 158.50, changePercent: 0.95, marketCap: "0.44万亿", sector: "企业软件/云" },
];

const AI_STOCKS = [
  { code: "NVDA", name: "NVIDIA", price: 128.50, changePercent: 3.20, marketCap: "3.18万亿", sector: "AI芯片" },
  { code: "SMCI", name: "Super Micro", price: 885.20, changePercent: 8.52, marketCap: "0.52万亿", sector: "AI服务器" },
  { code: "PLTR", name: "Palantir", price: 42.80, changePercent: 6.35, marketCap: "0.10万亿", sector: "AI/大数据" },
  { code: "AMD", name: "AMD", price: 168.50, changePercent: 5.20, marketCap: "0.27万亿", sector: "AI芯片" },
  { code: "ARM", name: "ARM Holdings", price: 145.80, changePercent: 4.85, marketCap: "0.15万亿", sector: "芯片设计" },
  { code: "MRVL", name: "Marvell", price: 88.50, changePercent: 3.50, marketCap: "0.08万亿", sector: "数据中心芯片" },
  { code: "DELL", name: "Dell", price: 128.50, changePercent: 2.85, marketCap: "0.09万亿", sector: "AI基础设施" },
  { code: "ANET", name: "Arista", price: 385.20, changePercent: 2.50, marketCap: "0.12万亿", sector: "AI网络" },
];

const CHIP_STOCKS = [
  { code: "NVDA", name: "NVIDIA", price: 128.50, changePercent: 3.20, marketCap: "3.18万亿", sector: "GPU" },
  { code: "AMD", name: "AMD", price: 168.50, changePercent: 5.20, marketCap: "0.27万亿", sector: "CPU/GPU" },
  { code: "AVGO", name: "Broadcom", price: 182.50, changePercent: 1.68, marketCap: "0.85万亿", sector: "网络芯片" },
  { code: "INTC", name: "Intel", price: 32.50, changePercent: -4.25, marketCap: "0.14万亿", sector: "CPU/代工" },
  { code: "QCOM", name: "Qualcomm", price: 188.50, changePercent: 1.50, marketCap: "0.21万亿", sector: "移动芯片" },
  { code: "TXN", name: "Texas Instruments", price: 198.50, changePercent: 0.85, marketCap: "0.18万亿", sector: "模拟芯片" },
  { code: "MU", name: "Micron", price: 128.50, changePercent: 2.50, marketCap: "0.14万亿", sector: "存储芯片" },
  { code: "ADI", name: "Analog Devices", price: 228.50, changePercent: 1.25, marketCap: "0.11万亿", sector: "模拟芯片" },
];

const CHINA_ADRS = [
  { code: "BABA", name: "阿里巴巴", price: 85.20, changePercent: 2.15, marketCap: "0.21万亿", sector: "电商/云" },
  { code: "JD", name: "京东", price: 35.80, changePercent: 1.85, marketCap: "0.06万亿", sector: "电商" },
  { code: "PDD", name: "拼多多", price: 148.50, changePercent: 3.25, marketCap: "0.20万亿", sector: "电商" },
  { code: "BIDU", name: "百度", price: 98.50, changePercent: 1.50, marketCap: "0.03万亿", sector: "AI/搜索" },
  { code: "NIO", name: "蔚来", price: 5.85, changePercent: -2.50, marketCap: "0.01万亿", sector: "电动车" },
  { code: "LI", name: "理想汽车", price: 28.50, changePercent: 1.25, marketCap: "0.03万亿", sector: "电动车" },
  { code: "XPEV", name: "小鹏汽车", price: 12.80, changePercent: 0.85, marketCap: "0.01万亿", sector: "电动车" },
  { code: "TME", name: "腾讯音乐", price: 14.50, changePercent: 2.50, marketCap: "0.02万亿", sector: "流媒体" },
];

type RightTab = "mag7" | "gainers" | "losers" | "volume";
type BottomTab = "us-etfs" | "tech" | "ai" | "chips" | "china" | "flow";
type SortDir = "asc" | "desc";

export default function USStockPage() {
  const [selectedIndex, setSelectedIndex] = useState(US_INDEX_CARDS[3]);
  const [rightTab, setRightTab] = useState<RightTab>("mag7");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [rightSortField, setRightSortField] = useState<"changePercent" | "price" | "marketCap" | "amount">("changePercent");
  const [stockFocus, setStockFocus] = useState<{ code: string; name: string; price: number; changePercent: number; sector?: string } | null>(null);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [showNotificationManager, setShowNotificationManager] = useState(false);
  const [chartSettings, setChartSettings] = useState<ChartSettings>(defaultSettings);
  const [showChartSettings, setShowChartSettings] = useState(false);
  const [showIndicatorPreferences, setShowIndicatorPreferences] = useState(false);
  const [indicatorPresets, setIndicatorPresets] = useState<IndicatorPreset[]>(defaultPresets);
  const [replayCandle, setReplayCandle] = useState<Candlestick | null>(null);
  const prevPricesRef = useRef<Record<string, number>>({});

  // ── 卡片拖拽排序 ──
  const US_CARD_ORDER_KEY = "us-stock-card-order";
  const defaultUsCodes = US_INDEX_CARDS.map((c) => c.code);
  const [usOrderedCodes, setUsOrderedCodes] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(US_CARD_ORDER_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === defaultUsCodes.length) return parsed;
      }
    } catch { /* ignore */ }
    return defaultUsCodes;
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
    code: stockFocus?.code || selectedIndex.code,
    name: stockFocus?.name || selectedIndex.name,
    price: stockFocus?.price || selectedIndex.price,
    change: 0,
    changePercent: stockFocus?.changePercent || selectedIndex.changePercent,
    prevClose: 0,
    high: 0,
    low: 0,
    volume: "",
    amount: "",
    id: 0,
    group: "us-stock" as const,
    addedAt: new Date().toISOString(),
  };

  const { user } = useAuth();
  const { prices, isConnected, tickCount } = useMarketPrices();
  const isMockMode = !user;
  const { addItem } = useWatchlist(isMockMode ? undefined : prices);

  // ── 卡片拖拽 Supabase 持久化 ──
  const persistUsOrder = useCallback(async (order: string[]) => {
    localStorage.setItem(US_CARD_ORDER_KEY, JSON.stringify(order));
    if (user) {
      try {
        const dbKey = `${US_CARD_ORDER_KEY}_${user.id}`;
        await supabase.from("user_preferences").upsert(
          { key: dbKey, value: order as unknown as Record<string, unknown>, updated_at: new Date().toISOString() },
          { onConflict: "key" },
        );
      } catch { /* silent fail */ }
    }
  }, [user]);

  const handleUsCardDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setUsOrderedCodes((prev) => {
      const oldIdx = prev.indexOf(active.id as string);
      const newIdx = prev.indexOf(over.id as string);
      if (oldIdx === -1 || newIdx === -1) return prev;
      const reordered = arrayMove(prev, oldIdx, newIdx);
      persistUsOrder(reordered);
      return reordered;
    });
  }, [persistUsOrder]);

  // 登录后拉取云端拖拽顺序
  useEffect(() => {
    if (!user) return;
    const dbKey = `${US_CARD_ORDER_KEY}_${user.id}`;
    supabase.from("user_preferences").select("value").eq("key", dbKey).maybeSingle().then(({ data }) => {
      if (data?.value && Array.isArray(data.value)) {
        const remote = data.value as string[];
        if (remote.length === defaultUsCodes.length && remote.every((c) => defaultUsCodes.includes(c))) {
          setUsOrderedCodes(remote);
          localStorage.setItem(US_CARD_ORDER_KEY, JSON.stringify(remote));
        }
      }
    }).catch(() => {});
  }, [user]);

  const mergeItem = (item: any) => {
    const live = prices[item.code];
    if (!isMockMode && live) return { ...item, price: live.price, changePercent: live.changePercent };
    return item;
  };

  const mergedIndices = useMemo(() => US_INDEX_CARDS.map((idx) => {
    const live = prices[idx.code];
    if (!isMockMode && live) return { ...idx, price: live.price, change: live.change, changePercent: live.changePercent, high: live.high, low: live.low };
    return idx;
  }), [prices, isMockMode]);

  const orderedIndices = useMemo(() => {
    const map = new Map(mergedIndices.map((i) => [i.code, i]));
    return usOrderedCodes.map((code) => map.get(code)).filter(Boolean) as typeof mergedIndices;
  }, [usOrderedCodes, mergedIndices]);

  const activeIndex = useMemo(() => mergedIndices.find((i) => i.code === selectedIndex.code) || mergedIndices[0], [mergedIndices, selectedIndex.code]);

  const mergedMag7 = useMemo(() => MAGNIFICENT_SEVEN.map(mergeItem), [prices, isMockMode]);
  const mergedGainers = useMemo(() => HOT_GAINERS.map(mergeItem), [prices, isMockMode]);
  const mergedLosers = useMemo(() => HOT_LOSERS.map(mergeItem), [prices, isMockMode]);
  const mergedVolume = useMemo(() => TOP_VOLUME_US.map(mergeItem), [prices, isMockMode]);

  const getRightData = () => {
    const raw = rightTab === "mag7" ? mergedMag7 : rightTab === "gainers" ? mergedGainers : rightTab === "losers" ? mergedLosers : mergedVolume;
    return [...raw].sort((a: any, b: any) => {
      if (rightSortField === "price") return sortDir === "desc" ? b.price - a.price : a.price - b.price;
      if (rightSortField === "marketCap") return sortDir === "desc" ? parseFloat(b.marketCap) - parseFloat(a.marketCap) : parseFloat(a.marketCap) - parseFloat(b.marketCap);
      if (rightSortField === "amount") return sortDir === "desc" ? parseFloat(b.amount) - parseFloat(a.amount) : parseFloat(a.amount) - parseFloat(b.amount);
      return sortDir === "desc" ? b.changePercent - a.changePercent : a.changePercent - b.changePercent;
    });
  };

  const rightData = getRightData();

  const handleRightHeaderClick = (field: typeof rightSortField) => {
    if (rightSortField === field) {
      setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setRightSortField(field);
      setSortDir("desc");
    }
  };

  // Reset right sort field when switching tabs to an incompatible field
  useEffect(() => {
    if (rightTab !== "mag7" && rightSortField === "marketCap") {
      setRightSortField("changePercent");
    } else if (rightTab !== "volume" && rightSortField === "amount") {
      setRightSortField("changePercent");
    }
  }, [rightTab]);

  const handleStockClick = (item: any) => {
    setStockFocus({ code: item.code, name: item.name, price: item.price, changePercent: item.changePercent, sector: item.sector });
  };

  const handleAddToWatchlist = async (e: React.MouseEvent, code: string, name: string, price: number, changePercent: number, group: string = "us-stock") => {
    e.stopPropagation();
    if (isMockMode) {
      addToast("请先登录后再添加自选", "info");
      return;
    }
    try {
      const miniData = Array.from({ length: 30 }, () => price * (1 + (Math.random() - 0.5) * 0.02));
      await addItem(code, name, group, miniData);
      addToast(`已添加 ${name} 到自选列表`);
    } catch {
      addToast("添加失败，请稍后重试", "info");
    }
  };

  const getPriceFlashClass = (code: string, price: number) => {
    const prev = prevPricesRef.current[code];
    prevPricesRef.current[code] = price;
    if (prev === undefined || prev === price) return "";
    return price > prev ? "price-flash-up" : "price-flash-down";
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
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleUsCardDragEnd}>
          <SortableContext items={usOrderedCodes} strategy={horizontalListSortingStrategy}>
            <div style={{ display: "flex", gap: 8, padding: "10px 12px", flexShrink: 0, overflowX: "auto", borderBottom: "1px solid var(--border)" }} className="scrollbar-none">
              {orderedIndices.map((idx) => {
                const iUp = idx.code === "VIX" ? idx.changePercent < 0 : idx.changePercent >= 0;
                const isSel = selectedIndex.code === idx.code && !stockFocus;
                return (
                  <SortableCardWrapper key={idx.code} id={idx.code}>
                    <button onClick={() => { setSelectedIndex(idx); setStockFocus(null); }}
                      style={{ width: 200, padding: "10px 14px", borderRadius: 6, border: isSel ? "1.5px solid var(--accent-cyan)" : "1px solid var(--border)", background: isSel ? "var(--surface-hover)" : "var(--card-bg)", cursor: "pointer", textAlign: "left" as const, transition: "all 0.15s", display: "flex", flexDirection: "column", gap: 3 }}
                      onMouseEnter={(e) => { if (!isSel) (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)"; }}
                      onMouseLeave={(e) => { if (!isSel) (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 11, color: "var(--text-primary)", fontWeight: 600 }}>{idx.name}</span>
                        <span style={{ fontSize: 9, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{idx.label}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                        <span className={`price-val ${getPriceFlashClass(idx.code, idx.price)}`} style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-mono)", lineHeight: 1 }}>{idx.code === "VIX" ? idx.price.toFixed(2) : idx.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        <span style={{ fontSize: 12, fontWeight: 600, color: idx.code === "VIX" ? (idx.changePercent < 0 ? "var(--down-color)" : "var(--up-color)") : (iUp ? "var(--down-color)" : "var(--up-color)"), fontFamily: "var(--font-mono)", whiteSpace: "nowrap" }}>{idx.code === "VIX" ? (idx.changePercent >= 0 ? "+" : "") : (iUp ? "+" : "")}{idx.changePercent.toFixed(2)}%</span>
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
            {stockFocus && (
              <div style={{ display: "flex", alignItems: "center", padding: "3px 12px", background: "var(--surface-hover)", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0, gap: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: "var(--accent-cyan)" }}>聚焦 {stockFocus.name} ({stockFocus.code})</span>
                {stockFocus.sector && <span style={{ fontSize: 9, color: "var(--text-muted)", background: "var(--panel-bg)", padding: "1px 6px", borderRadius: 3 }}>{stockFocus.sector}</span>}
                <button onClick={() => setStockFocus(null)} style={{ fontSize: 9, color: "var(--text-muted)", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border)", borderRadius: 3, padding: "1px 8px", cursor: "pointer", whiteSpace: "nowrap" }}>
                  <i className="ri-arrow-go-back-line" style={{ fontSize: 9, marginRight: 3 }}></i>返回指数
                </button>
              </div>
            )}
            <ChartArea
              onAddAlert={() => {}}
              symbolCode={stockFocus?.code || selectedIndex.code}
              symbolPrice={stockFocus ? {
                code: stockFocus.code, name: stockFocus.name,
                price: stockFocus.price, prevClose: stockFocus.price / (1 + stockFocus.changePercent / 100),
                change: stockFocus.price - stockFocus.price / (1 + stockFocus.changePercent / 100),
                changePercent: stockFocus.changePercent, high: stockFocus.price * 1.02, low: stockFocus.price * 0.98,
              } : {
                code: activeIndex.code, name: activeIndex.name,
                price: activeIndex.price, prevClose: activeIndex.price / (1 + activeIndex.changePercent / 100),
                change: activeIndex.change, changePercent: activeIndex.changePercent,
                high: activeIndex.high, low: activeIndex.low,
              }}
              onReplayTick={setReplayCandle}
              chartSettings={chartSettings}
            />
          </div>

          {/* Right */}
          <div className="w-full lg:w-[310px]" style={{ flexShrink: 0, display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--panel-bg)" }}>
            <div style={{ display: "flex", gap: 1, padding: "4px 6px", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0, alignItems: "center" }}>
              {[{ key: "mag7" as const, label: "科技七巨头" }, { key: "gainers" as const, label: "涨幅榜" }, { key: "losers" as const, label: "跌幅榜" }, { key: "volume" as const, label: "成交额榜" }].map((tab) => (
                <button key={tab.key} onClick={() => { setRightTab(tab.key); setStockFocus(null); }} className="timeframe-btn" style={{ background: rightTab === tab.key ? "var(--surface-hover)" : "transparent", color: rightTab === tab.key ? "var(--text-primary)" : "var(--text-muted)", fontSize: 10, padding: "3px 7px", whiteSpace: "nowrap" }}>{tab.label}</button>
              ))}
            </div>
            {/* Column headers */}
            {rightTab === "mag7" ? (
              <div style={{ display: "flex", alignItems: "center", padding: "3px 10px", gap: 8, borderBottom: "1px solid var(--border-subtle)", flexShrink: 0 }}>
                <span style={{ width: 18, fontSize: 9, color: "var(--text-muted)", textAlign: "center" }}>#</span>
                <div style={{ flex: 1, minWidth: 0 }}><span style={{ fontSize: 9, color: "var(--text-muted)" }}>名称/代码</span></div>
                {[{ field: "price" as const, label: "最新价", w: 55 }, { field: "changePercent" as const, label: "涨跌幅", w: 50 }, { field: "marketCap" as const, label: "市值", w: 65 }].map((col) => (
                  <SortableHeader key={col.field} label={col.label} width={col.w} field={col.field} currentField={rightSortField} sortDir={sortDir} fontSize={9} onClick={() => handleRightHeaderClick(col.field)} />
                ))}
                <span style={{ width: 20 }} />
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", padding: "3px 10px", gap: 6, borderBottom: "1px solid var(--border-subtle)", flexShrink: 0 }}>
                <span style={{ width: 16, fontSize: 9, color: "var(--text-muted)", textAlign: "center" }}>#</span>
                <div style={{ flex: 1, minWidth: 0 }}><span style={{ fontSize: 9, color: "var(--text-muted)" }}>代码/名称</span></div>
                {[{ field: "price" as const, label: "最新价", w: 52 }, { field: "changePercent" as const, label: "涨跌幅", w: 48 }].map((col) => (
                  <SortableHeader key={col.field} label={col.label} width={col.w} field={col.field} currentField={rightSortField} sortDir={sortDir} fontSize={9} onClick={() => handleRightHeaderClick(col.field)} />
                ))}
                {rightTab === "volume" ? (
                  <SortableHeader label="成交额" width={60} field="amount" currentField={rightSortField} sortDir={sortDir} fontSize={9} onClick={() => handleRightHeaderClick("amount")} />
                ) : (
                  <span style={{ width: 52, fontSize: 9, color: "var(--text-muted)", textAlign: "right" }}>行业</span>
                )}
                <span style={{ width: 18 }} />
              </div>
            )}
            <div style={{ flex: 1, overflow: "auto", minHeight: 0 }}>
              {rightTab === "mag7" ? rightData.map((stock: any, i) => {
                const sUp = stock.changePercent >= 0;
                const isFocused = stockFocus?.code === stock.code;
                return (
                  <div key={stock.code} onClick={() => handleStockClick(stock)}
                    style={{ display: "flex", alignItems: "center", padding: "7px 10px", gap: 8, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                    onMouseEnter={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                    onMouseLeave={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                  >
                    <span style={{ width: 18, fontSize: 10, fontWeight: 700, color: i < 3 ? "var(--down-color)" : "var(--text-muted)", textAlign: "center" }}>{i + 1}</span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ fontSize: 10, color: isFocused ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600 }}>{stock.name}</span>
                        <span style={{ fontSize: 8, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{stock.code}</span>
                      </div>
                      <span style={{ fontSize: 8, color: "var(--text-muted)" }}>{stock.sector} · PE {stock.pe}</span>
                    </div>
                    <span style={{ width: 55, fontSize: 12, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right", flexShrink: 0 }}>${stock.price.toFixed(2)}</span>
                    <span style={{ width: 50, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", flexShrink: 0, color: sUp ? "var(--down-color)" : "var(--up-color)" }}>{sUp ? "+" : ""}{stock.changePercent.toFixed(2)}%</span>
                    <span style={{ width: 65, fontSize: 9, color: "var(--text-muted)", textAlign: "right", flexShrink: 0 }}>{stock.marketCap}</span>
                    <button
                      onClick={(e) => handleAddToWatchlist(e, stock.code, stock.name, stock.price, stock.changePercent, "stock")}
                      style={{ width: 20, height: 20, borderRadius: 3, border: "none", background: "transparent", color: "var(--text-muted)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.12s" }}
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
              }) : rightData.map((item: any, i) => {
                const iUp = item.changePercent >= 0;
                const isFocused = stockFocus?.code === item.code;
                return (
                  <div key={item.code} onClick={() => handleStockClick(item)}
                    style={{ display: "flex", alignItems: "center", padding: "5px 10px", gap: 6, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                    onMouseEnter={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                    onMouseLeave={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                  >
                    <span style={{ width: 16, fontSize: 10, fontWeight: 600, color: i < 3 ? "var(--down-color)" : "var(--text-muted)", textAlign: "center" }}>{i + 1}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ fontSize: 10, color: isFocused ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600, fontFamily: "var(--font-mono)", display: "block" }}>{item.code}</span>
                      <span style={{ fontSize: 9, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "block" }}>{item.name}</span>
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right", width: 52 }}>${item.price.toFixed(2)}</span>
                    <span style={{ fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", color: iUp ? "var(--down-color)" : "var(--up-color)", textAlign: "right", width: 48 }}>{iUp ? "+" : ""}{item.changePercent.toFixed(2)}%</span>
                    {rightTab === "volume" ? (
                      <span style={{ fontSize: 10, fontWeight: 500, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right", width: 60 }}>{item.amount}</span>
                    ) : (
                      <span style={{ fontSize: 9, color: "var(--text-muted)", textAlign: "right", width: 52, whiteSpace: "nowrap" }}>{item.sector}</span>
                    )}
                    <button
                      onClick={(e) => handleAddToWatchlist(e, item.code, item.name, item.price, item.changePercent, "stock")}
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
            <div style={{ padding: "5px 10px", borderTop: "1px solid var(--border)", background: "var(--surface-hover)", display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#F5A623", flexShrink: 0 }} />
              <span style={{ fontSize: 9, color: "#F5A623" }}>盘前交易进行中</span>
              <span style={{ fontSize: 9, color: "var(--text-muted)" }}>NVDA +1.25% | TSLA -0.52% | AAPL +0.35%</span>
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

        <USBottomPanels stockFocusCode={stockFocus?.code || null} onStockClick={handleStockClick} onAddToWatchlist={handleAddToWatchlist} isMockMode={isMockMode} addToast={addToast} />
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

function USBottomPanels({ stockFocusCode, onStockClick, onAddToWatchlist, isMockMode, addToast }: { stockFocusCode: string | null; onStockClick: (item: any) => void; onAddToWatchlist: (e: React.MouseEvent, code: string, name: string, price: number, changePercent: number, group?: string) => void; isMockMode: boolean; addToast: (message: string, type: "success" | "info") => void }) {
  const [tab, setTab] = useState<BottomTab>("us-etfs");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [sortField, setSortField] = useState<"changePercent" | "price" | "amount" | "aum" | "marketCap" | "premiumRate" | "expenseRatio" | "flowNet" | "flowMain" | "flowRetail">("changePercent");

  const tabs: { key: BottomTab; label: string }[] = [
    { key: "us-etfs", label: "美股ETF" }, { key: "tech", label: "科技股" }, { key: "ai", label: "AI概念" }, { key: "chips", label: "芯片股" }, { key: "china", label: "中概股" }, { key: "flow", label: "资金流向" },
  ];

  const dataMap: Record<BottomTab, any[]> = {
    "us-etfs": US_ETFS, tech: TECH_STOCKS, ai: AI_STOCKS, chips: CHIP_STOCKS, china: CHINA_ADRS, flow: US_FLOW,
  };

  const data = useMemo(() => {
    const raw = dataMap[tab];
    return [...raw].sort((a: any, b: any) => {
      const parseNum = (v: string) => parseFloat(v.replace(/[^\d.-]/g, "")) || 0;
      if (sortField === "price") return sortDir === "desc" ? b.price - a.price : a.price - b.price;
      if (sortField === "amount") return sortDir === "desc" ? parseNum(b.amount) - parseNum(a.amount) : parseNum(a.amount) - parseNum(b.amount);
      if (sortField === "aum") return sortDir === "desc" ? parseNum(b.aum) - parseNum(a.aum) : parseNum(a.aum) - parseNum(b.aum);
      if (sortField === "marketCap") return sortDir === "desc" ? parseNum(b.marketCap) - parseNum(a.marketCap) : parseNum(a.marketCap) - parseNum(b.marketCap);
      if (sortField === "premiumRate") return sortDir === "desc" ? b.premiumRate - a.premiumRate : a.premiumRate - b.premiumRate;
      if (sortField === "expenseRatio") return sortDir === "desc" ? parseNum(b.expenseRatio) - parseNum(a.expenseRatio) : parseNum(a.expenseRatio) - parseNum(b.expenseRatio);
      if (sortField === "flowNet") return sortDir === "desc" ? parseNum(b.flowNet) - parseNum(a.flowNet) : parseNum(a.flowNet) - parseNum(b.flowNet);
      if (sortField === "flowMain") return sortDir === "desc" ? parseNum(b.flowMain) - parseNum(a.flowMain) : parseNum(a.flowMain) - parseNum(b.flowMain);
      if (sortField === "flowRetail") return sortDir === "desc" ? parseNum(b.flowRetail) - parseNum(a.flowRetail) : parseNum(a.flowRetail) - parseNum(b.flowRetail);
      return sortDir === "desc" ? b.changePercent - a.changePercent : a.changePercent - b.changePercent;
    });
  }, [tab, sortDir, sortField]);

  const handleHeaderClick = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const isEtfTab = tab === "us-etfs";
  const isFlowTab = tab === "flow";

  const sortHeaders = isEtfTab
    ? [
        { label: "代码/名称", flex: 1.3, sortable: false, field: null as null, align: "left" as const },
        { label: "最新价", width: 65, sortable: true, field: "price" as const, align: "right" as const },
        { label: "涨跌幅", width: 52, sortable: true, field: "changePercent" as const, align: "right" as const },
        { label: "成交额", width: 58, sortable: true, field: "amount" as const, align: "right" as const },
        { label: "费率", width: 46, sortable: true, field: "expenseRatio" as const, align: "right" as const },
        { label: "折溢价", width: 50, sortable: true, field: "premiumRate" as const, align: "right" as const },
        { label: "规模", width: 62, sortable: true, field: "aum" as const, align: "right" as const },
      ]
    : isFlowTab
    ? [
        { label: "代码/名称", flex: 1.4, sortable: false, field: null as null, align: "left" as const },
        { label: "最新价", width: 62, sortable: true, field: "price" as const, align: "right" as const },
        { label: "涨跌幅", width: 52, sortable: true, field: "changePercent" as const, align: "right" as const },
        { label: "净流入", width: 68, sortable: true, field: "flowNet" as const, align: "right" as const },
        { label: "主力净流入", width: 72, sortable: true, field: "flowMain" as const, align: "right" as const },
        { label: "散户净流入", width: 72, sortable: true, field: "flowRetail" as const, align: "right" as const },
      ]
    : [
        { label: "代码/名称", flex: 1.4, sortable: false, field: null as null, align: "left" as const },
        { label: "最新价", width: 70, sortable: true, field: "price" as const, align: "right" as const },
        { label: "涨跌幅", width: 58, sortable: true, field: "changePercent" as const, align: "right" as const },
        { label: "市值", width: 80, sortable: true, field: "marketCap" as const, align: "right" as const },
        { label: "行业", width: 90, sortable: false, field: null as null, align: "left" as const },
      ];

  // Reset sort field when switching to a tab that doesn't have the current field
  useEffect(() => {
    if (isEtfTab) {
      if (sortField === "marketCap" || sortField === "flowNet" || sortField === "flowMain" || sortField === "flowRetail") setSortField("changePercent");
    } else if (isFlowTab) {
      if (sortField === "marketCap" || sortField === "amount" || sortField === "aum" || sortField === "premiumRate" || sortField === "expenseRatio") setSortField("changePercent");
    } else {
      if (sortField === "amount" || sortField === "aum" || sortField === "premiumRate" || sortField === "expenseRatio" || sortField === "flowNet" || sortField === "flowMain" || sortField === "flowRetail") setSortField("changePercent");
    }
  }, [tab]);

  const handleBottomAdd = async (e: React.MouseEvent, code: string, name: string, price: number, changePercent: number, category: string) => {
    e.stopPropagation();
    if (isMockMode) {
      addToast("请先登录后再添加自选", "info");
      return;
    }
    try {
      const miniData = Array.from({ length: 30 }, () => price * (1 + (Math.random() - 0.5) * 0.02));
      await onAddToWatchlist(e, code, name, price, changePercent, category);
    } catch {
      addToast("添加失败，请稍后重试", "info");
    }
  };

  return (
    <div style={{ flexShrink: 0, borderTop: "1px solid var(--border)", background: "var(--panel-bg)", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", gap: 1, padding: "6px 12px", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0, overflowX: "auto" }} className="scrollbar-none">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className="timeframe-btn" style={{ background: tab === t.key ? "var(--surface-hover)" : "transparent", color: tab === t.key ? "var(--text-primary)" : "var(--text-muted)", fontSize: 10, padding: "3px 10px", whiteSpace: "nowrap" }}>{t.label}</button>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)" }}>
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
                align={h.align}
                fontSize={9}
                onClick={() => handleHeaderClick(h.field!)}
              />
            );
          }
          return (
            <span key={h.label} style={{ fontSize: 9, color: "var(--text-muted)", fontWeight: 500, flex: h.flex || undefined, width: h.width || undefined, textAlign: h.align, whiteSpace: "nowrap" }}>{h.label}</span>
          );
        })}
      </div>
      <div style={{ maxHeight: 220, overflow: "auto" }}>
        {data.map((item: any, i) => {
          const iUp = item.changePercent >= 0;
          const isFocused = stockFocusCode === item.code;
          return (
            <div key={item.code} onClick={() => onStockClick(item)}
              style={{ display: "flex", alignItems: "center", padding: "5px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
              onMouseEnter={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
              onMouseLeave={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
            >
              <div style={{ flex: isEtfTab ? 1.3 : 1.4, display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
                <span style={{ fontSize: 9, color: i < 3 ? "var(--down-color)" : "var(--text-muted)", fontWeight: 600, width: 14, textAlign: "center", flexShrink: 0 }}>{i + 1}</span>
                <div style={{ minWidth: 0 }}>
                  <span style={{ fontSize: 10, color: isFocused ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600, fontFamily: "var(--font-mono)", display: "block", lineHeight: 1.3 }}>{item.code}</span>
                  <span style={{ fontSize: 9, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "block", lineHeight: 1.3 }}>{item.name}</span>
                </div>
              </div>
              <span style={{ width: isEtfTab ? 65 : isFlowTab ? 62 : 70, fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>${item.price.toFixed(2)}</span>
              <span style={{ width: isEtfTab ? 52 : isFlowTab ? 52 : 58, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: iUp ? "var(--down-color)" : "var(--up-color)" }}>{iUp ? "+" : ""}{item.changePercent.toFixed(2)}%</span>
              {isEtfTab ? (
                <>
                  <span style={{ width: 58, fontSize: 10, fontWeight: 500, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{item.amount}</span>
                  <span style={{ width: 46, fontSize: 10, fontWeight: 500, color: "var(--text-muted)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{item.expenseRatio}</span>
                  <span style={{ width: 50, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: item.premiumRate >= 0 ? "var(--down-color)" : "var(--up-color)" }}>{item.premiumRate >= 0 ? "+" : ""}{item.premiumRate.toFixed(2)}%</span>
                  <span style={{ width: 62, fontSize: 10, fontWeight: 500, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{item.aum}</span>
                </>
              ) : isFlowTab ? (
                <>
                  <span style={{ width: 68, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: item.flowNet.startsWith("+") ? "var(--down-color)" : "var(--up-color)" }}>{item.flowNet}</span>
                  <span style={{ width: 72, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: item.flowMain.startsWith("+") ? "var(--down-color)" : "var(--up-color)" }}>{item.flowMain}</span>
                  <span style={{ width: 72, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", color: item.flowRetail.startsWith("+") ? "var(--down-color)" : "var(--up-color)" }}>{item.flowRetail}</span>
                </>
              ) : (
                <>
                  <span style={{ width: 80, fontSize: 10, fontWeight: 500, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>{item.marketCap}</span>
                  <span style={{ width: 90, fontSize: 9, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.sector}</span>
                </>
              )}
              <button
                onClick={(e) => onAddToWatchlist(e, item.code, item.name, item.price, item.changePercent, isEtfTab ? "etf" : "stock")}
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