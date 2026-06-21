import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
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

const INDEX_CARDS = [
  { code: "000001", name: "上证指数", price: 3382.74, change: 12.56, changePercent: 0.37, high: 3391.52, low: 3368.30, volume: "3.82亿手", amount: "4528亿", pe: 14.2, ytd: 8.5 },
  { code: "399001", name: "深证成指", price: 10845.62, change: -28.34, changePercent: -0.26, high: 10892.17, low: 10820.55, volume: "4.51亿手", amount: "6125亿", pe: 22.8, ytd: 12.3 },
  { code: "399006", name: "创业板指", price: 2218.45, change: 35.82, changePercent: 1.64, high: 2225.30, low: 2180.12, volume: "1.68亿手", amount: "2935亿", pe: 35.6, ytd: 18.2 },
  { code: "000300", name: "沪深300", price: 3976.58, change: 5.20, changePercent: 0.13, high: 3985.44, low: 3968.10, volume: "1.95亿手", amount: "2890亿", pe: 12.8, ytd: 6.8 },
  { code: "000905", name: "中证500", price: 6125.80, change: -15.44, changePercent: -0.25, high: 6150.22, low: 6110.05, volume: "1.42亿手", amount: "1980亿", pe: 18.5, ytd: 10.1 },
  { code: "000852", name: "中证1000", price: 6820.35, change: 28.16, changePercent: 0.41, high: 6835.60, low: 6785.20, volume: "1.88亿手", amount: "2450亿", pe: 24.3, ytd: 15.6 },
  { code: "HSI", name: "恒生指数", price: 19685.42, change: -128.60, changePercent: -0.65, high: 19850.30, low: 19620.15, volume: "28.5亿股", amount: "1258亿HKD", pe: 10.2, ytd: 3.2 },
  { code: "NDX", name: "纳斯达克100", price: 19852.66, change: 156.40, changePercent: 0.79, high: 19905.20, low: 19680.50, volume: "—", amount: "—", pe: 28.4, ytd: 22.5 },
];

const CONSTITUENT_CONTRIBUTION = [
  { code: "600519", name: "贵州茅台", weight: "6.8%", contrib: 3.85 },
  { code: "601398", name: "工商银行", weight: "5.2%", contrib: 2.12 },
  { code: "601288", name: "农业银行", weight: "4.6%", contrib: 1.88 },
  { code: "600036", name: "招商银行", weight: "4.2%", contrib: -1.45 },
  { code: "601318", name: "中国平安", weight: "3.8%", contrib: -0.98 },
  { code: "600900", name: "长江电力", weight: "3.5%", contrib: 1.62 },
  { code: "601166", name: "兴业银行", weight: "3.2%", contrib: 0.75 },
  { code: "600030", name: "中信证券", weight: "3.0%", contrib: 2.18 },
];

const RELATED_ETFS = [
  { code: "510300", name: "沪深300ETF", price: 3.976, changePercent: 0.13, netValue: 3.972, scale: "1280亿" },
  { code: "510050", name: "上证50ETF", price: 2.865, changePercent: 0.35, netValue: 2.860, scale: "860亿" },
  { code: "510500", name: "中证500ETF", price: 6.125, changePercent: -0.25, netValue: 6.120, scale: "680亿" },
  { code: "159915", name: "创业板ETF", price: 2.218, changePercent: 1.64, netValue: 2.215, scale: "520亿" },
  { code: "588000", name: "科创50ETF", price: 1.024, changePercent: 1.88, netValue: 1.022, scale: "380亿" },
  { code: "513100", name: "纳指ETF", price: 1.985, changePercent: 0.79, netValue: 1.982, scale: "290亿" },
];

const CHINA_INDICES = [
  { name: "上证50", price: 2756.32, changePercent: 0.35 },
  { name: "沪深300", price: 3976.58, changePercent: 0.13 },
  { name: "中证500", price: 6125.80, changePercent: -0.25 },
  { name: "中证800", price: 4380.15, changePercent: 0.08 },
  { name: "中证1000", price: 6820.35, changePercent: 0.41 },
  { name: "中证2000", price: 2285.60, changePercent: 0.62 },
  { name: "创业板指", price: 2218.45, changePercent: 1.64 },
  { name: "科创50", price: 1024.38, changePercent: 1.88 },
  { name: "北证50", price: 1136.20, changePercent: -0.74 },
  { name: "深证100", price: 4850.22, changePercent: 0.28 },
  { name: "国证A指", price: 5620.88, changePercent: 0.18 },
  { name: "万得全A", price: 5012.35, changePercent: 0.22 },
];

const GLOBAL_INDICES = [
  { name: "标普500", price: 5985.62, changePercent: 0.68 },
  { name: "道琼斯", price: 43280.45, changePercent: 0.52 },
  { name: "纳斯达克100", price: 19852.66, changePercent: 0.79 },
  { name: "恒生指数", price: 19685.42, changePercent: -0.65 },
  { name: "国企指数", price: 6880.52, changePercent: -0.42 },
  { name: "日经225", price: 38420.35, changePercent: 1.25 },
  { name: "韩国KOSPI", price: 2685.20, changePercent: -0.38 },
  { name: "德国DAX", price: 18250.60, changePercent: 0.88 },
  { name: "英国富时100", price: 8125.40, changePercent: 0.15 },
  { name: "法国CAC40", price: 7820.35, changePercent: 0.55 },
  { name: "印度NIFTY50", price: 23450.80, changePercent: 0.95 },
  { name: "越南VNINDEX", price: 1258.60, changePercent: -0.22 },
];

const STYLE_INDICES = [
  { name: "大盘价值", price: 4850.28, changePercent: -0.15, pe: 9.8 },
  { name: "大盘成长", price: 5680.45, changePercent: 0.52, pe: 22.5 },
  { name: "中盘价值", price: 3950.62, changePercent: 0.18, pe: 12.6 },
  { name: "中盘成长", price: 4820.35, changePercent: 0.85, pe: 28.2 },
  { name: "小盘价值", price: 3280.50, changePercent: 0.42, pe: 15.8 },
  { name: "小盘成长", price: 3650.18, changePercent: 1.25, pe: 32.6 },
  { name: "红利指数", price: 3050.80, changePercent: -0.32, pe: 8.2 },
  { name: "高股息", price: 2820.15, changePercent: -0.28, pe: 7.5 },
  { name: "质量成长", price: 5180.60, changePercent: 0.68, pe: 18.9 },
  { name: "动量因子", price: 4450.35, changePercent: 1.15, pe: 20.5 },
  { name: "低波动率", price: 3580.22, changePercent: -0.08, pe: 10.2 },
  { name: "ESG优选", price: 4220.68, changePercent: 0.35, pe: 14.8 },
];

const SECTOR_INDICES = [
  { name: "中证消费", price: 15820.50, changePercent: -0.85 },
  { name: "中证医药", price: 9850.35, changePercent: 0.42 },
  { name: "中证科技", price: 6820.80, changePercent: 2.15 },
  { name: "中证金融", price: 5820.45, changePercent: -0.32 },
  { name: "中证能源", price: 3280.60, changePercent: -1.25 },
  { name: "中证材料", price: 4150.22, changePercent: 0.18 },
  { name: "中证工业", price: 4950.88, changePercent: 0.65 },
  { name: "中证可选", price: 6250.35, changePercent: 0.88 },
  { name: "中证电信", price: 3850.60, changePercent: 1.42 },
  { name: "中证公用", price: 2580.15, changePercent: -0.45 },
  { name: "中证军工", price: 6850.80, changePercent: 1.92 },
  { name: "中证半导体", price: 8250.45, changePercent: 5.82 },
];

type SortDir = "asc" | "desc";
type ConstituentSortField = "contrib" | "weight";
type ETFSortField = "changePercent" | "price";

export default function IndexPage() {
  const [selectedIndex, setSelectedIndex] = useState(INDEX_CARDS[0]);
  const [rightTab, setRightTab] = useState<"constituent" | "weight" | "etf">("constituent");
  const [constituentSortDir, setConstituentSortDir] = useState<SortDir>("desc");
  const [constituentSortField, setConstituentSortField] = useState<ConstituentSortField>("contrib");
  const [weightSortDir, setWeightSortDir] = useState<SortDir>("desc");
  const [etfSortDir, setEtfSortDir] = useState<SortDir>("desc");
  const [etfSortField, setEtfSortField] = useState<ETFSortField>("changePercent");
  const [focusedItem, setFocusedItem] = useState<{ code?: string; name: string; price?: number; changePercent?: number; label?: string } | null>(null);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [showNotificationManager, setShowNotificationManager] = useState(false);
  const [chartSettings, setChartSettings] = useState<ChartSettings>(defaultSettings);
  const [showChartSettings, setShowChartSettings] = useState(false);
  const [showIndicatorPreferences, setShowIndicatorPreferences] = useState(false);
  const [indicatorPresets, setIndicatorPresets] = useState<IndicatorPreset[]>(defaultPresets);
  const [replayCandle, setReplayCandle] = useState<Candlestick | null>(null);
  const prevPricesRef = useRef<Record<string, number>>({});

  // ── 卡片拖拽排序 (state + sensors only, handlers after useAuth) ──
  const INDEX_CARD_ORDER_KEY = "index-market-card-order";
  const defaultIdxCodes = INDEX_CARDS.map((c) => c.code);
  const [idxOrderedCodes, setIdxOrderedCodes] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(INDEX_CARD_ORDER_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === defaultIdxCodes.length) return parsed;
      }
    } catch { /* ignore */ }
    return defaultIdxCodes;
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
    code: focusedItem?.code || selectedIndex.code,
    name: focusedItem?.name || selectedIndex.name,
    price: focusedItem?.price || selectedIndex.price,
    change: 0,
    changePercent: focusedItem?.changePercent || selectedIndex.changePercent,
    prevClose: 0,
    high: 0,
    low: 0,
    volume: "",
    amount: "",
    id: 0,
    group: "index" as const,
    addedAt: new Date().toISOString(),
  };

  const { user } = useAuth();
  const { prices, isConnected, tickCount } = useMarketPrices();
  const isMockMode = !user;
  const { addItem } = useWatchlist(isMockMode ? undefined : prices);

  // ── 卡片拖拽 Supabase 持久化 ──
  const persistIdxOrder = useCallback(async (order: string[]) => {
    localStorage.setItem(INDEX_CARD_ORDER_KEY, JSON.stringify(order));
    if (user) {
      try {
        const dbKey = `${INDEX_CARD_ORDER_KEY}_${user.id}`;
        await supabase.from("user_preferences").upsert(
          { key: dbKey, value: order as unknown as Record<string, unknown>, updated_at: new Date().toISOString() },
          { onConflict: "key" },
        );
      } catch { /* silent fail */ }
    }
  }, [user]);

  const handleIdxCardDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setIdxOrderedCodes((prev) => {
      const oldIdx = prev.indexOf(active.id as string);
      const newIdx = prev.indexOf(over.id as string);
      if (oldIdx === -1 || newIdx === -1) return prev;
      const reordered = arrayMove(prev, oldIdx, newIdx);
      persistIdxOrder(reordered);
      return reordered;
    });
  }, [persistIdxOrder]);

  // 登录后拉取云端拖拽顺序
  useEffect(() => {
    if (!user) return;
    const dbKey = `${INDEX_CARD_ORDER_KEY}_${user.id}`;
    supabase.from("user_preferences").select("value").eq("key", dbKey).maybeSingle().then(({ data }) => {
      if (data?.value && Array.isArray(data.value)) {
        const remote = data.value as string[];
        if (remote.length === defaultIdxCodes.length && remote.every((c) => defaultIdxCodes.includes(c))) {
          setIdxOrderedCodes(remote);
          localStorage.setItem(INDEX_CARD_ORDER_KEY, JSON.stringify(remote));
        }
      }
    }).catch(() => {});
  }, [user]);

  const mergedIndexCards = useMemo(() => {
    return INDEX_CARDS.map((idx) => {
      const live = prices[idx.code];
      if (!isMockMode && live) {
        return { ...idx, price: live.price, change: live.change, changePercent: live.changePercent, high: live.high, low: live.low, volume: live.volume || idx.volume, amount: live.turnover || idx.amount };
      }
      return idx;
    });
  }, [prices, isMockMode]);

  const orderedIndexCards = useMemo(() => {
    const map = new Map(mergedIndexCards.map((i) => [i.code, i]));
    return idxOrderedCodes.map((code) => map.get(code)).filter(Boolean) as typeof mergedIndexCards;
  }, [idxOrderedCodes, mergedIndexCards]);

  const activeIndex = useMemo(() => {
    return mergedIndexCards.find((i) => i.code === selectedIndex.code) || mergedIndexCards[0];
  }, [mergedIndexCards, selectedIndex.code]);

  const mergeItem = (item: any) => {
    const live = prices[item.code];
    if (!isMockMode && live) {
      return { ...item, price: live.price ?? item.price, changePercent: live.changePercent ?? item.changePercent };
    }
    return item;
  };

  const mergedConstituent = useMemo(() => CONSTITUENT_CONTRIBUTION.map(mergeItem), [prices, isMockMode]);
  const mergedETFs = useMemo(() => RELATED_ETFS.map(mergeItem), [prices, isMockMode]);

  const sortedConstituent = useMemo(() => [...mergedConstituent].sort((a, b) => {
    if (constituentSortField === "weight") {
      return constituentSortDir === "desc" ? parseFloat(b.weight) - parseFloat(a.weight) : parseFloat(a.weight) - parseFloat(b.weight);
    }
    return constituentSortDir === "desc" ? b.contrib - a.contrib : a.contrib - b.contrib;
  }), [mergedConstituent, constituentSortDir, constituentSortField]);
  const sortedWeight = useMemo(() => [...mergedConstituent].sort((a, b) => { const wa = parseFloat(a.weight); const wb = parseFloat(b.weight); return weightSortDir === "desc" ? wb - wa : wa - wb; }), [mergedConstituent, weightSortDir]);
  const sortedETFs = useMemo(() => [...mergedETFs].sort((a, b) => {
    if (etfSortField === "price") {
      return etfSortDir === "desc" ? b.price - a.price : a.price - b.price;
    }
    return etfSortDir === "desc" ? b.changePercent - a.changePercent : a.changePercent - b.changePercent;
  }), [mergedETFs, etfSortDir, etfSortField]);

  const handleItemClick = (item: any) => {
    setFocusedItem({ code: item.code, name: item.name, label: rightTab === "etf" ? "ETF" : "成分股" });
    const matching = mergedIndexCards.find((idx) => idx.code === item.code);
    if (matching) setSelectedIndex(matching);
  };

  const handleAddToWatchlist = async (e: React.MouseEvent, code: string, name: string, price: number) => {
    e.stopPropagation();
    if (isMockMode) {
      addToast("请先登录后再添加自选", "info");
      return;
    }
    try {
      const miniData = Array.from({ length: 30 }, () => price * (1 + (Math.random() - 0.5) * 0.02));
      await addItem(code, name, "index", miniData);
      addToast(`已添加 ${name} 到自选列表`);
    } catch {
      addToast("添加失败，请稍后重试", "info");
    }
  };

  const handleBottomItemClick = (item: { name: string; price?: number; changePercent: number; pe?: number }) => {
    const matching = mergedIndexCards.find((idx) => idx.name === item.name);
    if (matching) {
      setSelectedIndex(matching);
      setFocusedItem(null);
    } else {
      setFocusedItem({ name: item.name, price: item.price, changePercent: item.changePercent, label: "指数" });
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

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleIdxCardDragEnd}>
          <SortableContext items={idxOrderedCodes} strategy={horizontalListSortingStrategy}>
            <div style={{ display: "flex", gap: 8, padding: "10px 12px", flexShrink: 0, overflowX: "auto", borderBottom: "1px solid var(--border)" }} className="scrollbar-none">
              {orderedIndexCards.map((idx) => {
                const isUp = idx.changePercent >= 0;
                const isSelected = selectedIndex.code === idx.code && !focusedItem;
                return (
                  <SortableCardWrapper key={idx.code} id={idx.code}>
                    <button onClick={() => { setSelectedIndex(idx); setFocusedItem(null); }}
                      style={{ width: 180, padding: "10px 14px", borderRadius: 6, border: isSelected ? "1.5px solid var(--accent-cyan)" : "1px solid var(--border)", background: isSelected ? "var(--surface-hover)" : "var(--card-bg)", cursor: "pointer", textAlign: "left" as const, transition: "all 0.15s", display: "flex", flexDirection: "column", gap: 4 }}
                      onMouseEnter={(e) => { if (!isSelected) (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)"; }}
                      onMouseLeave={(e) => { if (!isSelected) (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <span style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 500 }}>{idx.name}</span>
                        <span style={{ fontSize: 9, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>PE {idx.pe}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                        <span className={`price-val ${getPriceFlashClass(idx.code, idx.price)}`} style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-mono)", lineHeight: 1 }}>
                          {idx.price.toLocaleString("zh-CN", { minimumFractionDigits: 2 })}
                        </span>
                        <span style={{ fontSize: 12, fontWeight: 600, color: isUp ? "var(--up-color)" : "var(--down-color)", fontFamily: "var(--font-mono)", whiteSpace: "nowrap" }}>
                          {isUp ? "+" : ""}{idx.changePercent.toFixed(2)}%
                        </span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ fontSize: 9, color: "var(--text-muted)" }}>年初至今 {idx.ytd >= 0 ? "+" : ""}{idx.ytd}%</span>
                        <span style={{ fontSize: 9, color: "var(--text-muted)" }}>额 {idx.amount}</span>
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
                <span style={{ fontSize: 11, fontWeight: 600, color: "var(--accent-cyan)" }}>聚焦 {focusedItem.name} {focusedItem.code ? `(${focusedItem.code})` : ""}</span>
                {focusedItem.label && <span style={{ fontSize: 9, color: "var(--text-muted)", background: "var(--panel-bg)", padding: "1px 6px", borderRadius: 3 }}>{focusedItem.label}</span>}
                <button onClick={() => setFocusedItem(null)} style={{ fontSize: 9, color: "var(--text-muted)", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border)", borderRadius: 3, padding: "1px 8px", cursor: "pointer", whiteSpace: "nowrap" }}>
                  <i className="ri-arrow-go-back-line" style={{ fontSize: 9, marginRight: 3 }}></i>返回指数
                </button>
              </div>
            )}
            <ChartArea
              onAddAlert={() => {}}
              symbolCode={focusedItem?.code || selectedIndex.code}
              symbolPrice={focusedItem?.code ? {
                code: focusedItem.code,
                name: focusedItem.name,
                price: focusedItem.price ?? activeIndex.price,
                prevClose: activeIndex.price / (1 + activeIndex.changePercent / 100),
                change: 0,
                changePercent: focusedItem.changePercent ?? 0,
                high: (focusedItem.price ?? activeIndex.price) * 1.02,
                low: (focusedItem.price ?? activeIndex.price) * 0.98,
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

          {/* Right Panel */}
          <div className="w-full lg:w-[290px]" style={{ flexShrink: 0, display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--panel-bg)" }}>
            <div style={{ display: "flex", gap: 1, padding: "4px 6px", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0 }}>
              {[
                { key: "constituent" as const, label: "涨跌贡献" },
                { key: "weight" as const, label: "权重股" },
                { key: "etf" as const, label: "相关ETF" },
              ].map((tab) => (
                <button key={tab.key} onClick={() => { setRightTab(tab.key); setFocusedItem(null); }} className="timeframe-btn"
                  style={{ background: rightTab === tab.key ? "var(--surface-hover)" : "transparent", color: rightTab === tab.key ? "var(--text-primary)" : "var(--text-muted)", fontSize: 10, padding: "3px 8px" }}>
                  {tab.label}
                </button>
              ))}
            </div>

            <div style={{ flex: 1, overflow: "auto", minHeight: 0 }}>
              {/* ── Column Headers ── */}
              {rightTab === "constituent" && (
                  <div style={{ display: "flex", alignItems: "center", padding: "4px 10px", gap: 8, borderBottom: "1px solid var(--border-subtle)" }}>
                    <span style={{ width: 16, fontSize: 8, color: "var(--text-muted)", textAlign: "center" }}>#</span>
                    <span style={{ flex: 1, fontSize: 8, color: "var(--text-muted)" }}>代码/名称</span>
                    <SortableHeader label="权重" width={48} field="weight" currentField={constituentSortField} sortDir={constituentSortDir} fontSize={8} onClick={() => { if (constituentSortField === "weight") setConstituentSortDir(constituentSortDir === "desc" ? "asc" : "desc"); else { setConstituentSortField("weight"); setConstituentSortDir("desc"); } }} />
                    <SortableHeader label="贡献" width={45} field="contrib" currentField={constituentSortField} sortDir={constituentSortDir} fontSize={8} onClick={() => { if (constituentSortField === "contrib") setConstituentSortDir(constituentSortDir === "desc" ? "asc" : "desc"); else { setConstituentSortField("contrib"); setConstituentSortDir("desc"); } }} />
                  </div>
              )}
              {rightTab === "weight" && (
                  <div style={{ display: "flex", alignItems: "center", padding: "4px 10px", gap: 8, borderBottom: "1px solid var(--border-subtle)" }}>
                    <span style={{ width: 16, fontSize: 8, color: "var(--text-muted)", textAlign: "center" }}>#</span>
                    <span style={{ flex: 1, fontSize: 8, color: "var(--text-muted)" }}>代码/名称</span>
                    <span style={{ flex: 1 }} />
                    <SortableHeader label="权重" field="weight" currentField="weight" sortDir={weightSortDir} fontSize={8} onClick={() => setWeightSortDir(weightSortDir === "desc" ? "asc" : "desc")} />
                  </div>
              )}
              {rightTab === "etf" && (
                  <div style={{ display: "flex", alignItems: "center", padding: "4px 10px", gap: 8, borderBottom: "1px solid var(--border-subtle)" }}>
                    <span style={{ width: 16, fontSize: 8, color: "var(--text-muted)", textAlign: "center" }}>#</span>
                    <span style={{ flex: 1, fontSize: 8, color: "var(--text-muted)" }}>代码/名称</span>
                    <SortableHeader label="最新价" width={55} field="price" currentField={etfSortField} sortDir={etfSortDir} fontSize={8} onClick={() => { if (etfSortField === "price") setEtfSortDir(etfSortDir === "desc" ? "asc" : "desc"); else { setEtfSortField("price"); setEtfSortDir("desc"); } }} />
                    <SortableHeader label="涨跌幅" width={50} field="changePercent" currentField={etfSortField} sortDir={etfSortDir} fontSize={8} onClick={() => { if (etfSortField === "changePercent") setEtfSortDir(etfSortDir === "desc" ? "asc" : "desc"); else { setEtfSortField("changePercent"); setEtfSortDir("desc"); } }} />
                    <span style={{ width: 42, fontSize: 8, color: "var(--text-muted)", textAlign: "right" }}>规模</span>
                  </div>
              )}

              {rightTab === "constituent" && sortedConstituent.map((item, i) => (
                <div key={item.code} onClick={() => handleItemClick(item)}
                  style={{ display: "flex", alignItems: "center", padding: "6px 10px", gap: 8, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s", background: focusedItem?.code === item.code ? "var(--surface-hover)" : "transparent", borderLeft: focusedItem?.code === item.code ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                  onMouseEnter={(e) => { if (focusedItem?.code !== item.code) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                  onMouseLeave={(e) => { if (focusedItem?.code !== item.code) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >
                  <span style={{ width: 16, fontSize: 10, fontWeight: 600, color: i < 3 ? "var(--down-color)" : "var(--text-muted)", textAlign: "center" }}>{i + 1}</span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 10, color: focusedItem?.code === item.code ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600, fontFamily: "var(--font-mono)" }}>{item.code}</div>
                    <div style={{ fontSize: 9, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</div>
                  </div>
                  <span style={{ width: 48, fontSize: 9, color: "var(--text-muted)", fontFamily: "var(--font-mono)", whiteSpace: "nowrap", textAlign: "right" }}>{item.weight}</span>
                  <span style={{ fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", color: item.contrib >= 0 ? "var(--up-color)" : "var(--down-color)", width: 45, textAlign: "right" }}>
                    {item.contrib >= 0 ? "+" : ""}{item.contrib.toFixed(2)}
                  </span>
                </div>
              ))}

              {rightTab === "weight" && sortedWeight.map((item, i) => (
                <div key={item.code} onClick={() => handleItemClick(item)}
                  style={{ display: "flex", alignItems: "center", padding: "6px 10px", gap: 8, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s", background: focusedItem?.code === item.code ? "var(--surface-hover)" : "transparent", borderLeft: focusedItem?.code === item.code ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                  onMouseEnter={(e) => { if (focusedItem?.code !== item.code) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                  onMouseLeave={(e) => { if (focusedItem?.code !== item.code) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >
                  <span style={{ width: 16, fontSize: 10, fontWeight: 600, color: i < 3 ? "var(--down-color)" : "var(--text-muted)", textAlign: "center" }}>{i + 1}</span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 10, color: focusedItem?.code === item.code ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600, fontFamily: "var(--font-mono)" }}>{item.code}</div>
                    <div style={{ fontSize: 9, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</div>
                  </div>
                  <div style={{ flex: 1, height: 4, borderRadius: 2, background: "var(--surface-hover)", overflow: "hidden" }}>
                    <div style={{ height: "100%", borderRadius: 2, width: `${parseFloat(item.weight) * 12}%`, background: "var(--accent-cyan)", opacity: 0.5 }} />
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", width: 40, textAlign: "right" }}>{item.weight}</span>
                </div>
              ))}

              {rightTab === "etf" && sortedETFs.map((etf, i) => {
                const isUp = etf.changePercent >= 0;
                return (
                  <div key={etf.code} onClick={() => handleItemClick(etf)}
                    style={{ display: "flex", alignItems: "center", padding: "8px 10px", gap: 8, borderBottom: "1px solid var(--border-subtle)", cursor: "pointer", transition: "background 0.1s", background: focusedItem?.code === etf.code ? "var(--surface-hover)" : "transparent", borderLeft: focusedItem?.code === etf.code ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
                    onMouseEnter={(e) => { if (focusedItem?.code !== etf.code) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                    onMouseLeave={(e) => { if (focusedItem?.code !== etf.code) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                  >
                    <span style={{ width: 16, fontSize: 10, fontWeight: 600, color: i < 3 ? "var(--down-color)" : "var(--text-muted)", textAlign: "center" }}>{i + 1}</span>
                    <div style={{ minWidth: 0, flex: 1, display: "flex", flexDirection: "column" }}>
                      <span style={{ fontSize: 10, color: focusedItem?.code === etf.code ? "var(--accent-cyan)" : "var(--text-primary)", fontWeight: 600, fontFamily: "var(--font-mono)" }}>{etf.code}</span>
                      <span style={{ fontSize: 9, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{etf.name}</span>
                    </div>
                    <span style={{ width: 55, fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", textAlign: "right", flexShrink: 0 }}>{etf.price.toFixed(3)}</span>
                    <span style={{ width: 50, fontSize: 10, fontWeight: 600, fontFamily: "var(--font-mono)", textAlign: "right", flexShrink: 0, color: isUp ? "var(--up-color)" : "var(--down-color)" }}>{isUp ? "+" : ""}{etf.changePercent.toFixed(2)}%</span>
                    <span style={{ width: 42, fontSize: 9, color: "var(--text-muted)", background: "var(--surface-hover)", padding: "1px 5px", borderRadius: 2, whiteSpace: "nowrap", textAlign: "center", flexShrink: 0 }}>{etf.scale}</span>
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

        {/* BOTTOM PANELS */}
        <div className="flex flex-col lg:flex-row gap-2 lg:gap-8 scrollbar-none" style={{ padding: "10px 12px", flexShrink: 0, overflowX: "auto", borderTop: "1px solid var(--border)" }}>
          <IndexGrid title="中国指数" indices={CHINA_INDICES} focusedName={focusedItem?.name || null} onItemClick={handleBottomItemClick} />
          <IndexGrid title="全球指数" indices={GLOBAL_INDICES} focusedName={focusedItem?.name || null} onItemClick={handleBottomItemClick} />
          <StyleIndexGrid indices={STYLE_INDICES} focusedName={focusedItem?.name || null} onItemClick={handleBottomItemClick} />
          <IndexGrid title="行业指数" indices={SECTOR_INDICES} focusedName={focusedItem?.name || null} onItemClick={handleBottomItemClick} />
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

type IndexGridSortField = "changePercent" | "price";

function IndexGrid({ title, indices, focusedName, onItemClick }: { title: string; indices: Array<{ name: string; price?: number; changePercent: number; pe?: number }>; focusedName: string | null; onItemClick: (item: any) => void }) {
  const [sortField, setSortField] = useState<IndexGridSortField>("changePercent");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const sorted = useMemo(() => {
    return [...indices].sort((a, b) => {
      if (sortField === "price") return sortDir === "desc" ? (b.price ?? 0) - (a.price ?? 0) : (a.price ?? 0) - (b.price ?? 0);
      return sortDir === "desc" ? b.changePercent - a.changePercent : a.changePercent - b.changePercent;
    });
  }, [indices, sortField, sortDir]);

  const handleSort = (field: IndexGridSortField) => {
    if (sortField === field) setSortDir(sortDir === "desc" ? "asc" : "desc");
    else { setSortField(field); setSortDir("desc"); }
  };

  return (
    <div style={{ minWidth: 280, flex: 0.8, border: "1px solid var(--border)", borderRadius: 6, background: "var(--card-bg)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-subtle)" }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-primary)" }}>{title}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", padding: "4px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)" }}>
        <span style={{ flex: 1, fontSize: 8, color: "var(--text-muted)" }}>名称</span>
        <SortableHeader label="最新价" width={58} field="price" currentField={sortField} sortDir={sortDir} fontSize={8} onClick={() => handleSort("price")} />
        <SortableHeader label="涨跌幅" width={50} field="changePercent" currentField={sortField} sortDir={sortDir} fontSize={8} onClick={() => handleSort("changePercent")} />
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: "4px 0" }}>
        {sorted.map((s) => {
          const isUp = s.changePercent >= 0;
          const isFocused = focusedName === s.name;
          return (
            <div key={s.name} onClick={() => onItemClick(s)}
              style={{ display: "flex", alignItems: "center", padding: "4px 12px", gap: 8, cursor: "pointer", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
              onMouseEnter={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
              onMouseLeave={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
            >
              <span style={{ fontSize: 11, color: isFocused ? "var(--accent-cyan)" : "var(--text-secondary)", flex: 1, whiteSpace: "nowrap" }}>{s.name}</span>
              <span style={{ fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--text-muted)", width: 58, textAlign: "right" }}>
                {s.price !== undefined ? s.price.toLocaleString("zh-CN", { minimumFractionDigits: 2 }) : "—"}
              </span>
              <span style={{ fontSize: 11, fontWeight: 600, fontFamily: "var(--font-mono)", color: isUp ? "var(--up-color)" : "var(--down-color)", width: 50, textAlign: "right" }}>
                {isUp ? "+" : ""}{s.changePercent.toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

type StyleSortField = "changePercent" | "pe";

function StyleIndexGrid({ indices, focusedName, onItemClick }: { indices: typeof STYLE_INDICES; focusedName: string | null; onItemClick: (item: any) => void }) {
  const [sortField, setSortField] = useState<StyleSortField>("changePercent");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const sorted = useMemo(() => {
    return [...indices].sort((a, b) => {
      if (sortField === "pe") return sortDir === "desc" ? b.pe - a.pe : a.pe - b.pe;
      return sortDir === "desc" ? b.changePercent - a.changePercent : a.changePercent - b.changePercent;
    });
  }, [indices, sortField, sortDir]);

  const handleSort = (field: StyleSortField) => {
    if (sortField === field) setSortDir(sortDir === "desc" ? "asc" : "desc");
    else { setSortField(field); setSortDir("desc"); }
  };

  return (
    <div style={{ minWidth: 310, flex: 0.9, border: "1px solid var(--border)", borderRadius: 6, background: "var(--card-bg)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-subtle)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-primary)" }}>风格指数</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", padding: "4px 12px", gap: 8, borderBottom: "1px solid var(--border-subtle)" }}>
        <span style={{ flex: 1, fontSize: 8, color: "var(--text-muted)" }}>名称</span>
        <SortableHeader label="PE" width={36} field="pe" currentField={sortField} sortDir={sortDir} fontSize={8} onClick={() => handleSort("pe")} />
        <SortableHeader label="涨跌幅" width={50} field="changePercent" currentField={sortField} sortDir={sortDir} fontSize={8} onClick={() => handleSort("changePercent")} />
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: "4px 0" }}>
        {sorted.map((s) => {
          const isUp = s.changePercent >= 0;
          const isFocused = focusedName === s.name;
          return (
            <div key={s.name} onClick={() => onItemClick(s)}
              style={{ display: "flex", alignItems: "center", padding: "4px 12px", gap: 8, cursor: "pointer", transition: "background 0.1s", background: isFocused ? "var(--surface-hover)" : "transparent", borderLeft: isFocused ? "2px solid var(--accent-cyan)" : "2px solid transparent" }}
              onMouseEnter={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
              onMouseLeave={(e) => { if (!isFocused) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
            >
              <span style={{ fontSize: 11, color: isFocused ? "var(--accent-cyan)" : "var(--text-secondary)", flex: 1, whiteSpace: "nowrap" }}>{s.name}</span>
              <span style={{ fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--text-muted)", width: 36, textAlign: "center" }}>{s.pe}</span>
              <span style={{ fontSize: 11, fontWeight: 600, fontFamily: "var(--font-mono)", color: isUp ? "var(--up-color)" : "var(--down-color)", width: 50, textAlign: "right" }}>
                {isUp ? "+" : ""}{s.changePercent.toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}