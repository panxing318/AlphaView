import { useMemo, useEffect, useState, useCallback, useRef } from "react";
import {
  allKLines,
  allMACD,
  allRSI,
  allKDJ,
  allBOLL,
  allWR,
  supportResistance,
  watchlistItems,
  type Candlestick,
  type MacdData,
  type KdjData,
  type BollData,
} from "@/mocks/terminalData";
import type { ChartSettings } from "@/components/terminal/ChartSettingsModal";

interface SymbolPrice {
  code: string;
  name: string;
  price: number;
  prevClose: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
}

interface ChartAreaProps {
  onAddAlert: () => void;
  symbolCode: string;
  symbolPrice?: SymbolPrice | null;
  chartSettings?: ChartSettings;
  isActivePanel?: boolean;
  onFocusPanel?: () => void;
  onReplayTick?: (candle: Candlestick | null) => void;
}

const timeframes = ["分时", "5分", "15分", "30分", "60分", "日线", "周线", "月线"];
const indicators = [
  { key: "MA", label: "MA" },
  { key: "EMA", label: "EMA" },
  { key: "MACD", label: "MACD" },
  { key: "RSI", label: "RSI" },
  { key: "BOLL", label: "BOLL" },
  { key: "KDJ", label: "KDJ" },
  { key: "WR", label: "WR" },
  { key: "VOL", label: "成交量" },
];

type DrawMode = "none" | "trendline" | "horizontal" | "fibonacci";

interface TrendLine {
  type: "trendline";
  x1: number; y1: number;
  x2: number; y2: number;
}

interface HorizontalLine {
  type: "horizontal";
  y: number;
}

interface FibonacciLine {
  type: "fibonacci";
  x1: number; y1: number;
  x2: number; y2: number;
}

type Drawing = TrendLine | HorizontalLine | FibonacciLine;

function getSymbolInfo(code: string) {
  return watchlistItems.find((i) => i.code === code) || watchlistItems[2];
}

export default function ChartArea({ onAddAlert, symbolCode, symbolPrice, chartSettings, isActivePanel, onFocusPanel, onReplayTick }: ChartAreaProps) {
  const [activeTimeframe, setActiveTimeframe] = useState("日线");
  const [activeIndicators, setActiveIndicators] = useState<string[]>(["MA", "MACD", "RSI", "VOL"]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const [drawMode, setDrawMode] = useState<DrawMode>("none");
  const [drawings, setDrawings] = useState<Drawing[]>([]);
  const [activeDrawing, setActiveDrawing] = useState<{ startX: number; startY: number; currentX: number; currentY: number } | null>(null);
  const drawingRef = useRef<{ startX: number; startY: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // ────── 复盘模式状态 ──────
  const [replayMode, setReplayMode] = useState(false);
  const [replayIndex, setReplayIndex] = useState(0);
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState<0.5 | 1 | 2 | 4>(1);
  const replayTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const symbolInfo = symbolPrice
    ? { ...getSymbolInfo(symbolCode), price: symbolPrice.price, prevClose: symbolPrice.prevClose, change: symbolPrice.change, changePercent: symbolPrice.changePercent, name: symbolPrice.name || getSymbolInfo(symbolCode).name }
    : getSymbolInfo(symbolCode);
  const kLineData = allKLines[symbolCode] || allKLines["510300"];
  const macdArr = allMACD[symbolCode] || allMACD["510300"];
  const rsiArr = allRSI[symbolCode] || allRSI["510300"];
  const kdjArr = allKDJ[symbolCode] || allKDJ["510300"];
  const bollArr = allBOLL[symbolCode] || allBOLL["510300"];
  const wrArr = allWR[symbolCode] || allWR["510300"];

  const toggleIndicator = (key: string) => {
    setActiveIndicators((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const showMA = activeIndicators.includes("MA");
  const showBOLL = activeIndicators.includes("BOLL");
  const showMACD = activeIndicators.includes("MACD");
  const showRSI = activeIndicators.includes("RSI");
  const showKDJ = activeIndicators.includes("KDJ");
  const showWR = activeIndicators.includes("WR");
  const showVolume = activeIndicators.includes("VOL");

  const isUp = symbolInfo.changePercent >= 0;
  const settingsGreenUp = chartSettings?.upColorPreset === "green-up";
  const priceColor = isUp
    ? (settingsGreenUp ? "#3FB950" : "#F85149")
    : (settingsGreenUp ? "#F85149" : "#3FB950");

  const subPanelList = useMemo(() => {
    const list: string[] = [];
    if (showVolume) list.push("VOL");
    if (showMACD) list.push("MACD");
    if (showRSI) list.push("RSI");
    if (showKDJ) list.push("KDJ");
    if (showWR) list.push("WR");
    return list;
  }, [showVolume, showMACD, showRSI, showKDJ, showWR]);

  const subPanelCount = subPanelList.length;

  // Compute dynamic sub-panel height: main chart gets ≥55% of available space
  const [containerHeight, setContainerHeight] = useState(600);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerHeight(entry.contentRect.height);
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const subPanelHeight = useMemo(() => {
    if (subPanelCount === 0) return 0;
    // Main chart gets at least 55%
    const mainHeight = Math.max(containerHeight * 0.55, containerHeight - subPanelCount * 48);
    const remaining = containerHeight - mainHeight;
    return Math.floor(remaining / subPanelCount);
  }, [containerHeight, subPanelCount]);

  // ────── 复盘模式逻辑 ──────
  // 进入复盘时从第一个蜡烛开始
  const enterReplayMode = () => {
    setReplayMode(true);
    setReplayIndex(0);
    setReplayPlaying(false);
    setHoveredIndex(null);
  };

  // 复盘 tick → 外部同步 (右侧面板)
  useEffect(() => {
    if (replayMode && onReplayTick) {
      onReplayTick(kLineData[replayIndex]);
    }
  }, [replayMode, replayIndex, kLineData, onReplayTick]);

  // 退出复盘时清除外部同步
  const exitReplayMode = () => {
    if (replayTimerRef.current) clearInterval(replayTimerRef.current);
    replayTimerRef.current = null;
    setReplayMode(false);
    setReplayPlaying(false);
    onReplayTick?.(null);
  };

  // 自动播放
  useEffect(() => {
    if (!replayMode || !replayPlaying) {
      if (replayTimerRef.current) {
        clearInterval(replayTimerRef.current);
        replayTimerRef.current = null;
      }
      return;
    }
    const speedMap = { 0.5: 320, 1: 160, 2: 75, 4: 35 };
    replayTimerRef.current = setInterval(() => {
      setReplayIndex((prev) => {
        if (prev >= kLineData.length - 1) {
          setReplayPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedMap[replaySpeed]);
    return () => {
      if (replayTimerRef.current) clearInterval(replayTimerRef.current);
    };
  }, [replayMode, replayPlaying, replaySpeed, kLineData.length]);

  // 复盘键盘快捷键: 空格 播放/暂停, ← 后退, → 前进, Esc 退出
  // 四屏模式下只响应当前聚焦面板
  useEffect(() => {
    if (!replayMode) return;
    if (isActivePanel !== undefined && !isActivePanel) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === " ") {
        e.preventDefault();
        setReplayPlaying((prev) => !prev);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setReplayIndex((prev) => Math.max(0, prev - 1));
        setReplayPlaying(false);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setReplayIndex((prev) => Math.min(kLineData.length - 1, prev + 1));
        setReplayPlaying(false);
      } else if (e.key === "Escape") {
        e.preventDefault();
        exitReplayMode();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [replayMode, kLineData.length, isActivePanel]);

  // 回放时裁剪数据：只展示 [max(0, replayIndex-59), replayIndex] 的窗口
  const VISIBLE = 60;
  const displayKLineData = useMemo(() => {
    if (!replayMode) return kLineData;
    const end = replayIndex + 1;
    const start = Math.max(0, end - VISIBLE);
    return kLineData.slice(start, end);
  }, [replayMode, replayIndex, kLineData]);

  const displayMacdArr = useMemo(() => {
    if (!replayMode) return macdArr;
    const end = replayIndex + 1;
    const start = Math.max(0, end - VISIBLE);
    return macdArr.slice(start, end);
  }, [replayMode, replayIndex, macdArr]);

  const displayRsiArr = useMemo(() => {
    if (!replayMode) return rsiArr;
    const end = replayIndex + 1;
    const start = Math.max(0, end - VISIBLE);
    return rsiArr.slice(start, end);
  }, [replayMode, replayIndex, rsiArr]);

  const displayKdjArr = useMemo(() => {
    if (!replayMode) return kdjArr;
    const end = replayIndex + 1;
    const start = Math.max(0, end - VISIBLE);
    return kdjArr.slice(start, end);
  }, [replayMode, replayIndex, kdjArr]);

  const displayBollArr = useMemo(() => {
    if (!replayMode) return bollArr;
    const end = replayIndex + 1;
    const start = Math.max(0, end - VISIBLE);
    return bollArr.slice(start, end);
  }, [replayMode, replayIndex, bollArr]);

  const displayWrArr = useMemo(() => {
    if (!replayMode) return wrArr;
    const end = replayIndex + 1;
    const start = Math.max(0, end - VISIBLE);
    return wrArr.slice(start, end);
  }, [replayMode, replayIndex, wrArr]);

  const currentReplayCandle = replayMode ? kLineData[replayIndex] : null;

  const handleStepBack = () => {
    setReplayIndex((prev) => Math.max(0, prev - 1));
    setReplayPlaying(false);
  };

  const handleStepForward = () => {
    setReplayIndex((prev) => Math.min(kLineData.length - 1, prev + 1));
    setReplayPlaying(false);
  };

  const handleReplaySlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    setReplayPlaying(false);
    setReplayIndex(parseInt(e.target.value, 10));
  };

  // Drawing handlers
  const handleDrawingMouseDown = useCallback((e: React.MouseEvent, chartW: number, chartH: number) => {
    if (drawMode === "none") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * chartW;
    const y = ((e.clientY - rect.top) / rect.height) * chartH;
    drawingRef.current = { startX: x, startY: y };
    setActiveDrawing({ startX: x, startY: y, currentX: x, currentY: y });
  }, [drawMode]);

  const handleDrawingMouseMove = useCallback((e: React.MouseEvent, chartW: number, chartH: number) => {
    if (!drawingRef.current || drawMode === "none") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * chartW;
    const y = ((e.clientY - rect.top) / rect.height) * chartH;
    setActiveDrawing({ startX: drawingRef.current.startX, startY: drawingRef.current.startY, currentX: x, currentY: y });
  }, [drawMode]);

  const handleDrawingMouseUp = useCallback(() => {
    if (!drawingRef.current || !activeDrawing || drawMode === "none") return;
    if (drawMode === "horizontal") {
      setDrawings((prev) => [...prev, { type: "horizontal", y: activeDrawing.currentY }]);
    } else if (drawMode === "trendline") {
      const dx = Math.abs(activeDrawing.currentX - activeDrawing.startX);
      const dy = Math.abs(activeDrawing.currentY - activeDrawing.startY);
      if (dx > 2 || dy > 2) {
        setDrawings((prev) => [...prev, {
          type: "trendline",
          x1: activeDrawing.startX, y1: activeDrawing.startY,
          x2: activeDrawing.currentX, y2: activeDrawing.currentY,
        }]);
      }
    } else if (drawMode === "fibonacci") {
      setDrawings((prev) => [...prev, {
        type: "fibonacci",
        x1: activeDrawing.startX, y1: activeDrawing.startY,
        x2: activeDrawing.currentX, y2: activeDrawing.currentY,
      }]);
    }
    drawingRef.current = null;
    setActiveDrawing(null);
    setDrawMode("none");
  }, [drawMode, activeDrawing]);

  const clearDrawings = () => {
    setDrawings([]);
    setActiveDrawing(null);
    drawingRef.current = null;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0, overflow: "hidden" }} onClick={onFocusPanel ? () => onFocusPanel() : undefined}>
      {/* Symbol Info Bar */}
      <div
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "2px 10px", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0, height: 32,
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-mono)" }}>
            {symbolInfo.code}
          </span>
          <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>{symbolInfo.name}</span>
          <span style={{ fontSize: 18, fontWeight: 700, color: priceColor, fontFamily: "var(--font-mono)", lineHeight: 1 }}>
            {symbolInfo.price.toFixed(symbolInfo.price < 10 ? 3 : 2)}
          </span>
          <span style={{ fontSize: 12, color: priceColor, fontWeight: 500, fontFamily: "var(--font-mono)" }}>
            {isUp ? "+" : ""}{symbolInfo.change.toFixed(symbolInfo.price < 10 ? 3 : 2)}
            {" "}
            <span style={{ fontSize: 11 }}>({isUp ? "+" : ""}{symbolInfo.changePercent.toFixed(2)}%)</span>
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 10, color: "var(--text-muted)" }}>
            高 <span style={{ color: "#F85149" }}>{(replayMode && currentReplayCandle ? currentReplayCandle.high : displayKLineData[displayKLineData.length - 1]?.high)?.toFixed(3)}</span>
            {" "}低 <span style={{ color: "#3FB950" }}>{(replayMode && currentReplayCandle ? currentReplayCandle.low : displayKLineData[displayKLineData.length - 1]?.low)?.toFixed(3)}</span>
            {" "}昨收 <span style={{ color: "var(--text-secondary)" }}>{symbolInfo.prevClose.toFixed(3)}</span>
          </span>
          <div style={{ display: "flex", gap: 4 }}>
            <button onClick={onAddAlert} style={{ padding: "2px 7px", fontSize: 10, borderRadius: 3, border: "1px solid var(--border)", background: "var(--card-bg)", color: "var(--text-muted)", cursor: "pointer", display: "flex", alignItems: "center", gap: 3, whiteSpace: "nowrap" }}>
              <i className="ri-alarm-warning-line" style={{ fontSize: 10 }}></i>预警
            </button>
            <button
              onClick={enterReplayMode}
              style={{
                padding: "2px 7px", fontSize: 10, borderRadius: 3,
                border: replayMode ? "1px solid #F0883E" : "1px solid var(--border)",
                background: replayMode ? "rgba(240,136,62,0.12)" : "var(--card-bg)",
                color: replayMode ? "#F0883E" : "var(--text-muted)",
                cursor: "pointer", display: "flex", alignItems: "center", gap: 3, whiteSpace: "nowrap",
                transition: "all 0.12s",
              }}
            >
              <i className="ri-sparkling-line" style={{ fontSize: 10 }}></i>复盘
            </button>
            <button onClick={() => setIsFullscreen(!isFullscreen)} style={{ padding: "2px 5px", fontSize: 10, borderRadius: 3, border: "1px solid var(--border)", background: "var(--card-bg)", color: "var(--text-muted)", cursor: "pointer", display: "flex", alignItems: "center" }}>
              <i className={isFullscreen ? "ri-fullscreen-exit-fill" : "ri-fullscreen-fill"} style={{ fontSize: 12 }}></i>
            </button>
          </div>
        </div>
      </div>

      {/* Timeframe + Indicator bar + Drawing tools */}
      <div
        style={{
          display: "flex", alignItems: "center", padding: "1px 8px", gap: 6,
          borderBottom: "1px solid var(--border-subtle)", flexShrink: 0, height: 27,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 1 }}>
          {timeframes.map((tf) => (
            <button
              key={tf}
              onClick={() => setActiveTimeframe(tf)}
              className="timeframe-btn"
              style={{
                fontSize: 10,
                padding: "1px 7px",
                background: activeTimeframe === tf ? "var(--surface-hover)" : "transparent",
                color: activeTimeframe === tf ? "var(--text-primary)" : "var(--text-muted)",
              }}
            >{tf}</button>
          ))}
        </div>
        <div style={{ width: 1, height: 14, background: "var(--border)" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
          {indicators.map((ind) => {
            const isActive = activeIndicators.includes(ind.key);
            return (
              <button key={ind.key} onClick={() => toggleIndicator(ind.key)}
                style={{
                  padding: "1px 6px", fontSize: 10, borderRadius: 2,
                  border: isActive ? "1px solid var(--accent-cyan)" : "1px solid transparent",
                  background: isActive ? "var(--accent-cyan-dim)" : "transparent",
                  color: isActive ? "var(--accent-cyan)" : "var(--text-muted)",
                  cursor: "pointer", transition: "all 0.12s", whiteSpace: "nowrap",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
                    (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
                    (e.currentTarget as HTMLElement).style.background = "transparent";
                  }
                }}
              >{ind.label}</button>
            );
          })}
        </div>
        <div style={{ width: 1, height: 14, background: "var(--border)" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
          {[
            { mode: "trendline" as DrawMode, icon: "ri-slash-commands", label: "趋势线" },
            { mode: "horizontal" as DrawMode, icon: "ri-subtract-line", label: "水平线" },
            { mode: "fibonacci" as DrawMode, icon: "ri-stack-line", label: "斐波那契" },
          ].map((tool) => (
            <button key={tool.mode} onClick={() => setDrawMode(drawMode === tool.mode ? "none" : tool.mode)}
              style={{
                padding: "1px 6px", fontSize: 10, borderRadius: 2,
                border: drawMode === tool.mode ? "1px solid #F0883E" : "1px solid transparent",
                background: drawMode === tool.mode ? "rgba(240,136,62,0.12)" : "transparent",
                color: drawMode === tool.mode ? "#F0883E" : "var(--text-muted)",
                cursor: "pointer", display: "flex", alignItems: "center", gap: 3, whiteSpace: "nowrap",
              }}
            >
              <i className={tool.icon} style={{ fontSize: 9 }}></i>
              {tool.label}
            </button>
          ))}
          {drawings.length > 0 && (
            <button onClick={clearDrawings}
              style={{
                padding: "1px 5px", fontSize: 10, borderRadius: 2, border: "1px solid var(--border)",
                background: "transparent", color: "var(--text-muted)", cursor: "pointer", whiteSpace: "nowrap",
              }}
            >清除</button>
          )}
          {drawMode !== "none" && (
            <span style={{ fontSize: 9, color: "#F0883E", whiteSpace: "nowrap" }}>
              {drawMode === "trendline" ? "拖拽画线" : drawMode === "horizontal" ? "点击放置" : "拖拽两点"}
            </span>
          )}
        </div>
      </div>

      {/* Replay Control Bar */}
      {replayMode && (
        <div
          className="animate-slide-down"
          style={{
            display: "flex",
            alignItems: "center",
            padding: "3px 8px",
            gap: 8,
            borderBottom: "1px solid var(--border-subtle)",
            flexShrink: 0,
            height: 32,
            background: "rgba(240,136,62,0.04)",
          }}
        >
          {/* Play / Pause */}
          <button
            onClick={() => setReplayPlaying(!replayPlaying)}
            title={replayPlaying ? "暂停" : "播放"}
            style={{
              width: 24, height: 24, borderRadius: 3,
              border: "1px solid #F0883E",
              background: replayPlaying ? "rgba(240,136,62,0.15)" : "transparent",
              color: "#F0883E",
              cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <div style={{ width: 13, height: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className={replayPlaying ? "ri-pause-fill" : "ri-play-fill"} style={{ fontSize: 13 }}></i>
            </div>
          </button>

          {/* Step Back */}
          <button
            onClick={handleStepBack}
            disabled={replayIndex <= 0}
            title="后退一根"
            style={{
              width: 22, height: 22, borderRadius: 3,
              border: "1px solid var(--border)",
              background: "var(--card-bg)",
              color: replayIndex <= 0 ? "var(--border)" : "var(--text-muted)",
              cursor: replayIndex <= 0 ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0, opacity: replayIndex <= 0 ? 0.4 : 1,
            }}
          >
            <div style={{ width: 11, height: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="ri-skip-back-line" style={{ fontSize: 11 }}></i>
            </div>
          </button>

          {/* Step Forward */}
          <button
            onClick={handleStepForward}
            disabled={replayIndex >= kLineData.length - 1}
            title="前进一根"
            style={{
              width: 22, height: 22, borderRadius: 3,
              border: "1px solid var(--border)",
              background: "var(--card-bg)",
              color: replayIndex >= kLineData.length - 1 ? "var(--border)" : "var(--text-muted)",
              cursor: replayIndex >= kLineData.length - 1 ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0, opacity: replayIndex >= kLineData.length - 1 ? 0.4 : 1,
            }}
          >
            <div style={{ width: 11, height: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="ri-skip-forward-line" style={{ fontSize: 11 }}></i>
            </div>
          </button>

          {/* Progress Slider */}
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, minWidth: 80 }}>
            <input
              type="range"
              min={0}
              max={kLineData.length - 1}
              value={replayIndex}
              onChange={handleReplaySlider}
              style={{
                flex: 1,
                height: 3,
                WebkitAppearance: "none",
                appearance: "none",
                background: `linear-gradient(to right, #F0883E ${(replayIndex / (kLineData.length - 1)) * 100}%, var(--border) ${(replayIndex / (kLineData.length - 1)) * 100}%)`,
                borderRadius: 1.5,
                outline: "none",
                cursor: "pointer",
              }}
            />
            <span style={{ fontSize: 9, color: "var(--text-muted)", fontFamily: "var(--font-mono)", whiteSpace: "nowrap", minWidth: 52, textAlign: "right" }}>
              {replayIndex + 1} / {kLineData.length}
            </span>
          </div>

          {/* Current Candle Info */}
          {currentReplayCandle && (
            <div style={{ display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}>
              <span style={{ fontSize: 9, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                {currentReplayCandle.date}
              </span>
              <span style={{ fontSize: 10, fontWeight: 600, color: currentReplayCandle.close >= currentReplayCandle.open ? "#F85149" : "#3FB950", fontFamily: "var(--font-mono)" }}>
                {currentReplayCandle.close.toFixed(3)}
              </span>
            </div>
          )}

          {/* Speed Selector */}
          <div style={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
            {([0.5, 1, 2, 4] as const).map((s) => (
              <button
                key={s}
                onClick={() => setReplaySpeed(s)}
                style={{
                  padding: "1px 5px",
                  fontSize: 9,
                  borderRadius: 2,
                  border: replaySpeed === s ? "1px solid #F0883E" : "1px solid transparent",
                  background: replaySpeed === s ? "rgba(240,136,62,0.12)" : "transparent",
                  color: replaySpeed === s ? "#F0883E" : "var(--text-muted)",
                  cursor: "pointer",
                  fontFamily: "var(--font-mono)",
                  whiteSpace: "nowrap",
                  transition: "all 0.1s",
                }}
              >
                {s}x
              </button>
            ))}
          </div>

          {/* Exit */}
          <button
            onClick={exitReplayMode}
            title="退出复盘 (Esc)"
            style={{
              padding: "2px 8px",
              fontSize: 10,
              borderRadius: 3,
              border: "1px solid var(--border)",
              background: "var(--card-bg)",
              color: "var(--text-muted)",
              cursor: "pointer",
              whiteSpace: "nowrap",
              display: "flex",
              alignItems: "center",
              gap: 3,
              flexShrink: 0,
              transition: "all 0.12s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.color = "#F85149";
              (e.currentTarget as HTMLElement).style.borderColor = "#F85149";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
              (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
            }}
          >
            <div style={{ width: 10, height: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="ri-close-line" style={{ fontSize: 10 }}></i>
            </div>
            退出
          </button>

          {/* Keyboard shortcut hints */}
          <div style={{ display: "flex", alignItems: "center", gap: 3, flexShrink: 0, marginLeft: 4 }}>
            <span style={{ fontSize: 8, color: "var(--text-muted)", opacity: 0.6, whiteSpace: "nowrap" }}>
              Space 暂停
            </span>
            <span style={{ fontSize: 8, color: "var(--text-muted)", opacity: 0.6, whiteSpace: "nowrap" }}>
              ← → 步进
            </span>
          </div>
        </div>
      )}

      {/* Chart Body */}
      <div ref={containerRef} style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0, overflow: "hidden" }}>
        {/* Main Candlestick Chart - gets majority of space */}
        <div style={{ flex: 1, position: "relative", minHeight: 150 }}>
          <CandlestickChart
            data={displayKLineData}
            showMA={showMA}
            showBOLL={showBOLL}
            bollData={displayBollArr}
            hoveredIndex={hoveredIndex}
            onHover={setHoveredIndex}
            drawings={drawings}
            activeDrawing={activeDrawing}
            drawMode={drawMode}
            onDrawingMouseDown={handleDrawingMouseDown}
            onDrawingMouseMove={handleDrawingMouseMove}
            onDrawingMouseUp={handleDrawingMouseUp}
            chartSettings={chartSettings}
          />
        </div>

        {/* Sub-panels */}
        {subPanelList.map((panel) => (
          <div key={panel} style={{ height: subPanelHeight, borderTop: "1px solid var(--border-subtle)", position: "relative", flexShrink: 0, minHeight: 40 }}>
            {panel === "VOL" && <VolumeChart data={displayKLineData} hoveredIndex={hoveredIndex} onHover={setHoveredIndex} />}
            {panel === "MACD" && <MACDChart data={displayMacdArr} hoveredIndex={hoveredIndex} onHover={setHoveredIndex} />}
            {panel === "RSI" && <RSIChart data={displayRsiArr} hoveredIndex={hoveredIndex} onHover={setHoveredIndex} />}
            {panel === "KDJ" && <KDJChart data={displayKdjArr} hoveredIndex={hoveredIndex} onHover={setHoveredIndex} />}
            {panel === "WR" && <WRChart data={displayWrArr} hoveredIndex={hoveredIndex} onHover={setHoveredIndex} />}
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// CANDLESTICK CHART - The Core
// ═══════════════════════════════════════════
function CandlestickChart({
  data, showMA, showBOLL, bollData, hoveredIndex, onHover,
  drawings, activeDrawing, drawMode, onDrawingMouseDown, onDrawingMouseMove, onDrawingMouseUp,
  chartSettings,
}: {
  data: Candlestick[];
  showMA: boolean;
  showBOLL: boolean;
  bollData: BollData[];
  hoveredIndex: number | null;
  onHover: (i: number | null) => void;
  drawings: Drawing[];
  activeDrawing: { startX: number; startY: number; currentX: number; currentY: number } | null;
  drawMode: DrawMode;
  onDrawingMouseDown: (e: React.MouseEvent, chartW: number, chartH: number) => void;
  onDrawingMouseMove: (e: React.MouseEvent, chartW: number, chartH: number) => void;
  onDrawingMouseUp: () => void;
  chartSettings?: ChartSettings;
}) {
  const N = Math.min(60, data.length);
  const visible = data.slice(-N);
  const minPrice = Math.min(...visible.map((d) => d.low)) * 0.997;
  const maxPrice = Math.max(...visible.map((d) => d.high)) * 1.003;
  const priceRange = maxPrice - minPrice;

  // High-resolution coordinates
  const CHART_W = 200;
  // Chart body area (leaving room for axes)
  const X_AXIS_PAD = 6;    // bottom padding for time labels
  const Y_AXIS_PAD = 22;   // right padding for price labels
  const TOP_PAD = 4;
  const chartBodyX = 0;
  const chartBodyY = TOP_PAD;
  const chartBodyW = CHART_W - Y_AXIS_PAD;
  const chartBodyH = CHART_W - X_AXIS_PAD - TOP_PAD; // using CHART_W for square-ish ratio

  const spacing = chartBodyW / N;
  const candleWidth = Math.max(0.25, spacing * 0.62);
  const wickWidth = 0.5;

  // Chart settings derived values
  const isGreenUp = chartSettings?.upColorPreset === "green-up";
  const upColor = isGreenUp ? "#3FB950" : "#F85149";
  const downColor = isGreenUp ? "#F85149" : "#3FB950";
  const showCrosshairSetting = chartSettings?.showCrosshair ?? true;
  const isHollowCandle = chartSettings?.candleStyle === "hollow";

  const toY = (price: number) => chartBodyY + chartBodyH - ((price - minPrice) / priceRange) * chartBodyH;

  // Tick levels for price axis (6-7 ticks)
  const tickCount = 6;
  const tickLevels = Array.from({ length: tickCount }, (_, i) => minPrice + (priceRange * i) / (tickCount - 1));

  // Time labels — evenly spaced, clamped to visible range
  const timeLabels = (() => {
    if (N <= 1) return [0];
    const count = Math.max(2, Math.floor(N / 10));
    const labels: number[] = [];
    for (let i = 0; i <= count; i++) {
      const idx = Math.round(i * (N - 1) / count);
      if (labels.length === 0 || idx !== labels[labels.length - 1]) {
        labels.push(idx);
      }
    }
    return labels;
  })();

  const handleMouseDown = (e: React.MouseEvent) => {
    if (drawMode !== "none") {
      onDrawingMouseDown(e, chartBodyW, chartBodyH);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * CHART_W - chartBodyX;
      const idx = Math.round(x / spacing);
      if (idx >= 0 && idx < visible.length) {
        onHover(data.indexOf(visible[idx]));
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (drawMode !== "none") {
      onDrawingMouseMove(e, chartBodyW, chartBodyH);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * CHART_W - chartBodyX;
      const idx = Math.round(x / spacing);
      if (idx >= 0 && idx < visible.length) {
        onHover(data.indexOf(visible[idx]));
      }
    }
  };

  const handleMouseUp = () => {
    if (drawMode !== "none") onDrawingMouseUp();
  };

  const handleMouseLeave = () => {
    if (drawMode === "none") onHover(null);
  };

  const getCrosshairInfo = () => {
    if (hoveredIndex === null || drawMode !== "none") return null;
    const h = data[hoveredIndex];
    if (!h) return null;
    const relIdx = hoveredIndex - (data.length - N);
    if (relIdx < 0 || relIdx >= N) return null;
    return {
      cx: chartBodyX + relIdx * spacing + spacing / 2,
      cy: toY(h.close),
      data: h,
      relIdx,
    };
  };

  const crosshair = getCrosshairInfo();

  return (
    <svg
      style={{ width: "100%", height: "100%", display: "block", cursor: drawMode !== "none" ? "crosshair" : "crosshair" }}
      viewBox={`0 0 ${CHART_W} ${CHART_W}`}
      preserveAspectRatio="none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
    >
      <defs>
        <clipPath id="chartClip">
          <rect x={chartBodyX} y={chartBodyY} width={chartBodyW} height={chartBodyH} />
        </clipPath>
      </defs>

      {/* ═══ Chart Background ═══ */}
      <rect x={chartBodyX} y={chartBodyY} width={chartBodyW} height={chartBodyH} fill="var(--terminal-bg)" />

      {/* ═══ Horizontal Grid Lines with price labels ═══ */}
      {tickLevels.map((price, i) => {
        const y = toY(price);
        const isMajor = i % 2 === 0;
        return (
          <g key={`hgrid-${i}`}>
            {/* Grid line */}
            <line
              x1={chartBodyX} y1={y}
              x2={chartBodyX + chartBodyW} y2={y}
              stroke={isMajor ? "var(--grid-line-major)" : "var(--grid-line)"}
              strokeWidth={isMajor ? 0.4 : 0.2}
              strokeDasharray={isMajor ? "none" : "2,3"}
            />
            {/* Price label on right axis */}
            <text
              x={chartBodyX + chartBodyW + 2} y={y + 1}
              fill="var(--text-muted)"
              fontSize={isMajor ? 3.2 : 2.6}
              fontFamily="var(--font-mono)"
              textAnchor="start"
            >
              {price.toFixed(3)}
            </text>
            {/* Tick mark */}
            <line
              x1={chartBodyX + chartBodyW} y1={y}
              x2={chartBodyX + chartBodyW + 1.5} y2={y}
              stroke="var(--text-muted)" strokeWidth={0.4}
            />
          </g>
        );
      })}

      {/* ═══ Vertical Grid Lines ═══ */}
      {timeLabels.map((idx) => {
        if (idx >= visible.length) return null;
        const x = chartBodyX + idx * spacing + spacing / 2;
        return (
          <g key={`vgrid-${idx}`}>
            <line
              x1={x} y1={chartBodyY}
              x2={x} y2={chartBodyY + chartBodyH}
              stroke="var(--grid-line)"
              strokeWidth={0.15}
            />
          </g>
        );
      })}

      {/* ═══ Chart Body Border ═══ */}
      <rect
        x={chartBodyX} y={chartBodyY}
        width={chartBodyW} height={chartBodyH}
        fill="none" stroke="var(--border)" strokeWidth={0.5}
      />

      {/* Clipped content (candles, lines stay within chart body) */}
      <g clipPath="url(#chartClip)">
        {/* ═══ BOLL Bands ═══ */}
        {showBOLL && (() => {
          const bVisible = bollData.slice(-N);
          return (
            <g>
              <polyline fill="none" stroke="rgba(139,92,246,0.45)" strokeWidth={0.5} strokeDasharray="2,3"
                points={bVisible.map((d, i) => `${chartBodyX + i * spacing + spacing / 2},${toY(d.upper)}`).join(" ")} />
              <polyline fill="none" stroke="rgba(139,92,246,0.65)" strokeWidth={0.55}
                points={bVisible.map((d, i) => `${chartBodyX + i * spacing + spacing / 2},${toY(d.mid)}`).join(" ")} />
              <polyline fill="none" stroke="rgba(139,92,246,0.45)" strokeWidth={0.5} strokeDasharray="2,3"
                points={bVisible.map((d, i) => `${chartBodyX + i * spacing + spacing / 2},${toY(d.lower)}`).join(" ")} />
            </g>
          );
        })()}

        {/* ═══ Support / Resistance Zones ═══ */}
        <g>
          {/* Resistance zone */}
          <rect
            x={chartBodyX} y={toY(supportResistance.resistance) - 0.8}
            width={chartBodyW} height={1.6}
            fill="rgba(248,81,73,0.12)"
          />
          <line
            x1={chartBodyX} y1={toY(supportResistance.resistance)}
            x2={chartBodyX + chartBodyW} y2={toY(supportResistance.resistance)}
            stroke="#F85149" strokeWidth={0.55} strokeDasharray="4,2"
          />
          <rect x={chartBodyX + 1} y={toY(supportResistance.resistance) - 5} width={28} height={5} rx={1.5}
            fill="rgba(248,81,73,0.15)" stroke="#F85149" strokeWidth={0.3} />
          <text x={chartBodyX + 15} y={toY(supportResistance.resistance) - 1.5}
            fill="#F85149" fontSize={3} textAnchor="middle" fontWeight={600} fontFamily="var(--font-mono)">
            压力 {supportResistance.resistance}
          </text>

          {/* Support zone */}
          <rect
            x={chartBodyX} y={toY(supportResistance.support) - 0.8}
            width={chartBodyW} height={1.6}
            fill="rgba(63,185,80,0.12)"
          />
          <line
            x1={chartBodyX} y1={toY(supportResistance.support)}
            x2={chartBodyX + chartBodyW} y2={toY(supportResistance.support)}
            stroke="#3FB950" strokeWidth={0.55} strokeDasharray="4,2"
          />
          <rect x={chartBodyX + 1} y={toY(supportResistance.support) + 1} width={28} height={5} rx={1.5}
            fill="rgba(63,185,80,0.15)" stroke="#3FB950" strokeWidth={0.3} />
          <text x={chartBodyX + 15} y={toY(supportResistance.support) + 4}
            fill="#3FB950" fontSize={3} textAnchor="middle" fontWeight={600} fontFamily="var(--font-mono)">
            支撑 {supportResistance.support}
          </text>
        </g>

        {/* ═══ CANDLESTICKS ═══ */}
        {visible.map((d, i) => {
          const cx = chartBodyX + i * spacing + spacing / 2;
          const openY = toY(d.open);
          const closeY = toY(d.close);
          const highY = toY(d.high);
          const lowY = toY(d.low);
          const isUp = d.close >= d.open;
          const color = isUp ? upColor : downColor;
          const bodyTop = Math.min(openY, closeY);
          const bodyH = Math.max(0.5, Math.abs(openY - closeY));
          // Hollow mode: up candles are hollow, down candles are filled
          const bodyFill = isHollowCandle
            ? (isUp ? "var(--terminal-bg)" : downColor)
            : (isUp ? upColor : "var(--terminal-bg)");

          return (
            <g key={`c-${i}`}>
              {/* Wick (shadow) */}
              <line x1={cx} y1={highY} x2={cx} y2={lowY}
                stroke={color} strokeWidth={wickWidth} />
              {/* Body */}
              <rect
                x={cx - candleWidth / 2}
                y={bodyTop}
                width={candleWidth}
                height={bodyH}
                fill={bodyFill}
                stroke={color}
                strokeWidth={0.5}
              />
            </g>
          );
        })}

        {/* ═══ MA Lines ═══ */}
        {showMA && (
          <g>
            <polyline fill="none" stroke="#FFD700" strokeWidth={0.55} opacity={0.85}
              points={visible.map((d, i) => `${chartBodyX + i * spacing + spacing / 2},${toY(d.ma5)}`).join(" ")} />
            <polyline fill="none" stroke="#A78BFA" strokeWidth={0.55} opacity={0.85}
              points={visible.map((d, i) => `${chartBodyX + i * spacing + spacing / 2},${toY(d.ma10)}`).join(" ")} />
            <polyline fill="none" stroke="#22D3EE" strokeWidth={0.65} opacity={0.85}
              points={visible.map((d, i) => `${chartBodyX + i * spacing + spacing / 2},${toY(d.ma20)}`).join(" ")} />
          </g>
        )}

        {/* ═══ Signal Annotation ═══ */}
        <g>
          <line
            x1={chartBodyX + chartBodyW * 0.68}
            y1={toY(visible[Math.floor(N * 0.7)]?.close || minPrice)}
            x2={chartBodyX + chartBodyW * 0.82}
            y2={chartBodyY + chartBodyH * 0.08}
            stroke="var(--accent-cyan)" strokeWidth={0.35} strokeDasharray="2,2"
          />
          <rect
            x={chartBodyX + chartBodyW * 0.68}
            y={chartBodyY + chartBodyH * 0.03}
            width={chartBodyW * 0.15}
            height={6}
            rx={2}
            fill="rgba(57,208,216,0.12)"
            stroke="var(--accent-cyan)"
            strokeWidth={0.3}
          />
          <text
            x={chartBodyX + chartBodyW * 0.755}
            y={chartBodyY + chartBodyH * 0.03 + 4}
            fill="var(--accent-cyan)"
            fontSize={3.2}
            textAnchor="middle"
            fontWeight={700}
            fontFamily="var(--font-mono)"
          >
            {supportResistance.recentSignal}
          </text>
        </g>

        {/* ═══ Completed Drawings ═══ */}
        {drawings.map((drawing, idx) => {
          if (drawing.type === "horizontal") {
            const price = ((1 - (drawing.y / chartBodyH)) * priceRange + minPrice);
            return (
              <g key={`d${idx}`}>
                <line x1={chartBodyX} y1={chartBodyY + drawing.y} x2={chartBodyX + chartBodyW} y2={chartBodyY + drawing.y}
                  stroke="#F0883E" strokeWidth={0.5} strokeDasharray="3,2.5" />
                <rect x={chartBodyX + 2} y={chartBodyY + drawing.y - 3.5} width={22} height={7} rx={2}
                  fill="rgba(240,136,62,0.18)" stroke="#F0883E" strokeWidth={0.3} />
                <text x={chartBodyX + 13} y={chartBodyY + drawing.y + 1.5}
                  fill="#F0883E" fontSize={2.8} textAnchor="middle" fontFamily="var(--font-mono)">{price.toFixed(3)}</text>
              </g>
            );
          }
          if (drawing.type === "trendline") {
            const dx = drawing.x2 - drawing.x1;
            if (Math.abs(dx) < 0.001) {
              return (
                <line key={`d${idx}`}
                  x1={chartBodyX + drawing.x1} y1={chartBodyY}
                  x2={chartBodyX + drawing.x1} y2={chartBodyY + chartBodyH}
                  stroke="#F0883E" strokeWidth={0.55} strokeDasharray="4,4"
                />
              );
            }
            const slope = (drawing.y2 - drawing.y1) / dx;
            const y0 = drawing.y1 - slope * drawing.x1;
            const yW = drawing.y1 + slope * (chartBodyW - drawing.x1);
            return (
              <line key={`d${idx}`}
                x1={chartBodyX} y1={chartBodyY + y0}
                x2={chartBodyX + chartBodyW} y2={chartBodyY + yW}
                stroke="#F0883E" strokeWidth={0.6}
              />
            );
          }
          if (drawing.type === "fibonacci") {
            const price1 = ((1 - drawing.y1 / chartBodyH) * priceRange + minPrice);
            const price2 = ((1 - drawing.y2 / chartBodyH) * priceRange + minPrice);
            const diff = price2 - price1;
            const levels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
            return (
              <g key={`d${idx}`}>
                {levels.map((lvl) => {
                  const p = price1 + diff * lvl;
                  const y = toY(p);
                  const isMain = lvl === 0 || lvl === 0.5 || lvl === 1;
                  return (
                    <g key={lvl}>
                      <line x1={chartBodyX + 4} y1={y} x2={chartBodyX + chartBodyW - 4} y2={y}
                        stroke={isMain ? "#F0883E" : "rgba(240,136,62,0.4)"}
                        strokeWidth={isMain ? 0.4 : 0.25}
                        strokeDasharray={isMain ? "none" : "2.5,2"}
                      />
                      <text x={chartBodyX + 6} y={y - 1.2}
                        fill={isMain ? "#F0883E" : "rgba(240,136,62,0.6)"}
                        fontSize={isMain ? 2.8 : 2.2} fontFamily="var(--font-mono)">
                        {lvl.toFixed(3)} ({p.toFixed(3)})
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          }
          return null;
        })}

        {/* ═══ Active Drawing Preview ═══ */}
        {activeDrawing && drawMode === "horizontal" && (
          <g>
            <line x1={chartBodyX} y1={chartBodyY + activeDrawing.currentY}
              x2={chartBodyX + chartBodyW} y2={chartBodyY + activeDrawing.currentY}
              stroke="#F0883E" strokeWidth={0.6} strokeDasharray="6,3" opacity={0.9} />
          </g>
        )}
        {activeDrawing && drawMode === "trendline" && (
          <line
            x1={chartBodyX + activeDrawing.startX} y1={chartBodyY + activeDrawing.startY}
            x2={chartBodyX + activeDrawing.currentX} y2={chartBodyY + activeDrawing.currentY}
            stroke="#F0883E" strokeWidth={0.7} strokeDasharray="5,4" opacity={0.75}
          />
        )}
        {activeDrawing && drawMode === "fibonacci" && (
          <rect
            x={chartBodyX + Math.min(activeDrawing.startX, activeDrawing.currentX)}
            y={chartBodyY + Math.min(activeDrawing.startY, activeDrawing.currentY)}
            width={Math.abs(activeDrawing.currentX - activeDrawing.startX) || 0.5}
            height={Math.abs(activeDrawing.currentY - activeDrawing.startY) || 0.5}
            fill="none" stroke="#F0883E" strokeWidth={0.4} strokeDasharray="4,3" opacity={0.6}
          />
        )}
      </g>

      {/* ═══ Crosshair ═══ */}
      {crosshair && drawMode === "none" && showCrosshairSetting && (
        <g>
          {/* Vertical crosshair line */}
          <line x1={crosshair.cx} y1={chartBodyY} x2={crosshair.cx} y2={chartBodyY + chartBodyH}
            stroke="var(--text-muted)" strokeWidth={0.25} strokeDasharray="2,2" opacity={0.6} />
          {/* Horizontal crosshair line */}
          <line x1={chartBodyX} y1={crosshair.cy} x2={chartBodyX + chartBodyW} y2={crosshair.cy}
            stroke="var(--text-muted)" strokeWidth={0.25} strokeDasharray="2,2" opacity={0.6} />

          {/* Tooltip box */}
          {(() => {
            const tooltipX = crosshair.cx > chartBodyX + chartBodyW / 2
              ? crosshair.cx - 19
              : crosshair.cx + 3;
            const tooltipY = chartBodyY + 2;
            return (
              <g>
                <rect x={tooltipX} y={tooltipY} width={17} height={11} rx={2}
                  fill="var(--card-bg)" stroke="var(--border)" strokeWidth={0.3} opacity={0.95} />
                <text x={tooltipX + 8.5} y={tooltipY + 3.5}
                  fill="var(--text-primary)" fontSize={2.8} textAnchor="middle" fontFamily="var(--font-mono)">
                  O:{crosshair.data.open.toFixed(3)}
                </text>
                <text x={tooltipX + 8.5} y={tooltipY + 7}
                  fill="var(--text-primary)" fontSize={2.8} textAnchor="middle" fontFamily="var(--font-mono">
                  H:{crosshair.data.high.toFixed(3)}
                </text>
                <text x={tooltipX + 8.5} y={tooltipY + 10.5}
                  fill="var(--text-primary)" fontSize={2.8} textAnchor="middle" fontFamily="var(--font-mono">
                  L:{crosshair.data.low.toFixed(3)} C:{crosshair.data.close.toFixed(3)}
                </text>
              </g>
            );
          })()}
        </g>
      )}

      {/* ═══ Time Axis Labels ═══ */}
      {timeLabels.map((i) => {
        if (i >= visible.length) return null;
        const x = chartBodyX + i * spacing + spacing / 2;
        return (
          <text key={`tl-${i}`}
            x={x} y={chartBodyY + chartBodyH + 4.5}
            fill="var(--text-muted)" fontSize={2.6} textAnchor="middle" fontFamily="var(--font-mono)">
            {visible[i].date.slice(5)}
          </text>
        );
      })}

      {/* ═══ MA Legend (top-left) ═══ */}
      {showMA && (
        <g>
          <text x={chartBodyX + 1} y={chartBodyY + 5} fill="#FFD700" fontSize={3} fontFamily="var(--font-mono)" fontWeight={600}>MA5</text>
          <text x={chartBodyX + 12} y={chartBodyY + 5} fill="#A78BFA" fontSize={3} fontFamily="var(--font-mono)" fontWeight={600}>MA10</text>
          <text x={chartBodyX + 23} y={chartBodyY + 5} fill="#22D3EE" fontSize={3} fontFamily="var(--font-mono)" fontWeight={600}>MA20</text>
        </g>
      )}

      {/* ═══ BOLL Legend ═══ */}
      {showBOLL && (
        <text x={chartBodyX + 35} y={chartBodyY + 5} fill="rgba(139,92,246,0.7)" fontSize={3} fontFamily="var(--font-mono)" fontWeight={600}>BOLL</text>
      )}
    </svg>
  );
}

// ═══════════════════════════════════════════
// VOLUME CHART
// ═══════════════════════════════════════════
function VolumeChart({ data, hoveredIndex, onHover }: { data: Candlestick[]; hoveredIndex: number | null; onHover: (i: number | null) => void; }) {
  const visible = data.slice(-60);
  const maxVol = Math.max(...visible.map((d) => d.volume));
  const CHART_W = 200;
  const CHART_H = 100;
  const barW = (CHART_W / visible.length) * 0.55;
  const spacing = CHART_W / visible.length;
  const chartH = CHART_H - 12; // leave room for label

  return (
    <svg style={{ width: "100%", height: "100%", display: "block" }} viewBox={`0 0 ${CHART_W} ${CHART_H}`} preserveAspectRatio="none"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const idx = Math.floor(((e.clientX - rect.left) / rect.width) * visible.length);
        if (idx >= 0 && idx < visible.length) onHover(data.indexOf(visible[idx]));
      }}
      onMouseLeave={() => onHover(null)}
    >
      <rect x={0} y={0} width={CHART_W} height={chartH} fill="var(--terminal-bg)" />
      <text x={3} y={7} fill="var(--text-muted)" fontSize={4} fontWeight={600} fontFamily="var(--font-mono)">VOL</text>

      {/* Volume bars */}
      {visible.map((d, i) => {
        const x = i * spacing + spacing / 2;
        const h = (d.volume / maxVol) * (chartH - 6);
        const isUp = d.close >= d.open;
        return (
          <rect key={i}
            x={x - barW / 2} y={chartH - h} width={barW} height={h}
            fill={isUp ? "var(--up-color)" : "var(--down-color)"}
            opacity={isUp ? 0.55 : 0.5}
          />
        );
      })}

      {/* Grid lines */}
      {[0, 0.5, 1].map((pct) => (
        <line key={`vgl-${pct}`}
          x1={0} y1={chartH * (1 - pct)}
          x2={CHART_W} y2={chartH * (1 - pct)}
          stroke="var(--grid-line)" strokeWidth={0.2} strokeDasharray="2,2"
        />
      ))}

      {/* Hover tooltip */}
      {hoveredIndex !== null && data[hoveredIndex] && (
        <text x={CHART_W - 3} y={9} fill="var(--text-secondary)" fontSize={3.5} textAnchor="end" fontFamily="var(--font-mono)">
          {(data[hoveredIndex].volume / 100000000).toFixed(2)}亿
        </text>
      )}
    </svg>
  );
}

// ═══════════════════════════════════════════
// MACD CHART
// ═══════════════════════════════════════════
function MACDChart({ data, hoveredIndex, onHover }: { data: MacdData[]; hoveredIndex: number | null; onHover: (i: number | null) => void; }) {
  const visible = data.slice(-60);
  const maxAbs = Math.max(...visible.map((d) => Math.max(Math.abs(d.dif), Math.abs(d.dea), Math.abs(d.bar)))) || 0.001;
  const CHART_W = 200;
  const CHART_H = 100;
  const chartH = CHART_H - 12;
  const spacing = CHART_W / visible.length;
  const zeroY = chartH / 2;
  const scale = chartH / 2 / maxAbs;

  return (
    <svg style={{ width: "100%", height: "100%", display: "block" }} viewBox={`0 0 ${CHART_W} ${CHART_H}`} preserveAspectRatio="none"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const idx = Math.floor(((e.clientX - rect.left) / rect.width) * visible.length);
        if (idx >= 0 && idx < visible.length) onHover(data.indexOf(visible[idx]));
      }}
      onMouseLeave={() => onHover(null)}
    >
      <rect x={0} y={0} width={CHART_W} height={chartH} fill="var(--terminal-bg)" />
      <text x={3} y={7} fill="var(--text-muted)" fontSize={4} fontWeight={600} fontFamily="var(--font-mono)">MACD(12,26,9)</text>

      {/* Zero line */}
      <line x1={0} y1={zeroY} x2={CHART_W} y2={zeroY} stroke="var(--border)" strokeWidth={0.3} />

      {/* Histogram bars */}
      {visible.map((d, i) => {
        const x = i * spacing + spacing / 2;
        const h = Math.abs(d.bar) * scale;
        const y = d.bar >= 0 ? zeroY - h : zeroY;
        const bw = Math.max(0.5, spacing * 0.45);
        return (
          <rect key={`mh-${i}`} x={x - bw / 2} y={y} width={bw} height={h}
            fill={d.bar >= 0 ? "var(--up-color)" : "var(--down-color)"} opacity={0.55}
          />
        );
      })}

      {/* DIF line */}
      <polyline fill="none" stroke="#FFD700" strokeWidth={0.45}
        points={visible.map((d, i) => `${i * spacing + spacing / 2},${zeroY - d.dif * scale}`).join(" ")} />
      {/* DEA line */}
      <polyline fill="none" stroke="#A78BFA" strokeWidth={0.45}
        points={visible.map((d, i) => `${i * spacing + spacing / 2},${zeroY - d.dea * scale}`).join(" ")} />

      {/* Legend */}
      <text x={90} y={7} fill="#FFD700" fontSize={3.5} fontFamily="var(--font-mono)">DIF</text>
      <text x={106} y={7} fill="#A78BFA" fontSize={3.5} fontFamily="var(--font-mono)">DEA</text>

      {hoveredIndex !== null && data[hoveredIndex] && (
        <text x={CHART_W - 3} y={9} fill="var(--text-secondary)" fontSize={3.5} textAnchor="end" fontFamily="var(--font-mono">
          DIF:{data[hoveredIndex].dif.toFixed(3)} DEA:{data[hoveredIndex].dea.toFixed(3)}
        </text>
      )}
    </svg>
  );
}

// ═══════════════════════════════════════════
// RSI CHART
// ═══════════════════════════════════════════
function RSIChart({ data, hoveredIndex, onHover }: { data: number[]; hoveredIndex: number | null; onHover: (i: number | null) => void; }) {
  const visible = data.slice(-60);
  const CHART_W = 200;
  const CHART_H = 100;
  const chartH = CHART_H - 12;
  const spacing = CHART_W / visible.length;

  return (
    <svg style={{ width: "100%", height: "100%", display: "block" }} viewBox={`0 0 ${CHART_W} ${CHART_H}`} preserveAspectRatio="none"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const idx = Math.floor(((e.clientX - rect.left) / rect.width) * visible.length);
        if (idx >= 0 && idx < visible.length) onHover(data.indexOf(visible[idx]));
      }}
      onMouseLeave={() => onHover(null)}
    >
      <rect x={0} y={0} width={CHART_W} height={chartH} fill="var(--terminal-bg)" />
      <text x={3} y={7} fill="var(--text-muted)" fontSize={4} fontWeight={600} fontFamily="var(--font-mono)">RSI(14)</text>

      {/* 70 overbought line */}
      <line x1={0} y1={chartH * 0.3} x2={CHART_W} y2={chartH * 0.3} stroke="#F85149" strokeWidth={0.3} strokeDasharray="2,3" opacity={0.6} />
      <text x={CHART_W - 2} y={chartH * 0.3 - 1.5} fill="#F85149" fontSize={2.5} textAnchor="end" fontFamily="var(--font-mono)">70</text>
      {/* 30 oversold line */}
      <line x1={0} y1={chartH * 0.7} x2={CHART_W} y2={chartH * 0.7} stroke="#3FB950" strokeWidth={0.3} strokeDasharray="2,3" opacity={0.6} />
      <text x={CHART_W - 2} y={chartH * 0.7 + 4} fill="#3FB950" fontSize={2.5} textAnchor="end" fontFamily="var(--font-mono)">30</text>

      {/* RSI line */}
      <polyline fill="none" stroke="var(--accent-blue)" strokeWidth={0.55}
        points={visible.map((v, i) => `${i * spacing + spacing / 2},${chartH - (v / 100) * chartH}`).join(" ")} />

      {/* Fill below line */}
      <polygon
        fill="rgba(77,148,255,0.06)"
        points={visible.map((v, i) => `${i * spacing + spacing / 2},${chartH - (v / 100) * chartH}`).join(" ") + ` ${CHART_W},${chartH} 0,${chartH}`}
      />

      {hoveredIndex !== null && data[hoveredIndex] !== undefined && (
        <text x={CHART_W - 3} y={9} fill="var(--text-secondary)" fontSize={3.5} textAnchor="end" fontFamily="var(--font-mono">
          RSI:{data[hoveredIndex]}
        </text>
      )}
    </svg>
  );
}

// ═══════════════════════════════════════════
// KDJ CHART
// ═══════════════════════════════════════════
function KDJChart({ data, hoveredIndex, onHover }: { data: KdjData[]; hoveredIndex: number | null; onHover: (i: number | null) => void; }) {
  const visible = data.slice(-60);
  const CHART_W = 200;
  const CHART_H = 100;
  const chartH = CHART_H - 12;
  const spacing = CHART_W / visible.length;

  return (
    <svg style={{ width: "100%", height: "100%", display: "block" }} viewBox={`0 0 ${CHART_W} ${CHART_H}`} preserveAspectRatio="none"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const idx = Math.floor(((e.clientX - rect.left) / rect.width) * visible.length);
        if (idx >= 0 && idx < visible.length) onHover(data.indexOf(visible[idx]));
      }}
      onMouseLeave={() => onHover(null)}
    >
      <rect x={0} y={0} width={CHART_W} height={chartH} fill="var(--terminal-bg)" />
      <text x={3} y={7} fill="var(--text-muted)" fontSize={4} fontWeight={600} fontFamily="var(--font-mono)">KDJ(9,3,3)</text>

      <line x1={0} y1={chartH * 0.2} x2={CHART_W} y2={chartH * 0.2} stroke="var(--border)" strokeWidth={0.2} strokeDasharray="2,3" />
      <line x1={0} y1={chartH * 0.8} x2={CHART_W} y2={chartH * 0.8} stroke="var(--border)" strokeWidth={0.2} strokeDasharray="2,3" />

      <polyline fill="none" stroke="#FFD700" strokeWidth={0.5}
        points={visible.map((d, i) => `${i * spacing + spacing / 2},${chartH - (d.k / 100) * chartH}`).join(" ")} />
      <polyline fill="none" stroke="#A78BFA" strokeWidth={0.5}
        points={visible.map((d, i) => `${i * spacing + spacing / 2},${chartH - (d.d / 100) * chartH}`).join(" ")} />
      <polyline fill="none" stroke="#22D3EE" strokeWidth={0.4} strokeDasharray="2,2"
        points={visible.map((d, i) => `${i * spacing + spacing / 2},${chartH - (Math.min(Math.max(d.j, 0), 100) / 100) * chartH}`).join(" ")} />

      <text x={4} y={chartH - 2} fill="#FFD700" fontSize={3} fontFamily="var(--font-mono)">K</text>
      <text x={14} y={chartH - 2} fill="#A78BFA" fontSize={3} fontFamily="var(--font-mono)">D</text>
      <text x={24} y={chartH - 2} fill="#22D3EE" fontSize={3} fontFamily="var(--font-mono)">J</text>

      {hoveredIndex !== null && data[hoveredIndex] && (
        <text x={CHART_W - 3} y={9} fill="var(--text-secondary)" fontSize={3.5} textAnchor="end" fontFamily="var(--font-mono">
          K:{data[hoveredIndex].k} D:{data[hoveredIndex].d} J:{data[hoveredIndex].j.toFixed(1)}
        </text>
      )}
    </svg>
  );
}

// ═══════════════════════════════════════════
// WR CHART
// ═══════════════════════════════════════════
function WRChart({ data, hoveredIndex, onHover }: { data: number[]; hoveredIndex: number | null; onHover: (i: number | null) => void; }) {
  const visible = data.slice(-60);
  const CHART_W = 200;
  const CHART_H = 100;
  const chartH = CHART_H - 12;
  const spacing = CHART_W / visible.length;

  return (
    <svg style={{ width: "100%", height: "100%", display: "block" }} viewBox={`0 0 ${CHART_W} ${CHART_H}`} preserveAspectRatio="none"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const idx = Math.floor(((e.clientX - rect.left) / rect.width) * visible.length);
        if (idx >= 0 && idx < visible.length) onHover(data.indexOf(visible[idx]));
      }}
      onMouseLeave={() => onHover(null)}
    >
      <rect x={0} y={0} width={CHART_W} height={chartH} fill="var(--terminal-bg)" />
      <text x={3} y={7} fill="var(--text-muted)" fontSize={4} fontWeight={600} fontFamily="var(--font-mono)">WR(14)</text>

      <line x1={0} y1={chartH * 0.2} x2={CHART_W} y2={chartH * 0.2} stroke="#F85149" strokeWidth={0.25} strokeDasharray="2,3" opacity={0.6} />
      <text x={CHART_W - 2} y={chartH * 0.2 - 1.5} fill="#F85149" fontSize={2.5} textAnchor="end" fontFamily="var(--font-mono)">-20</text>
      <line x1={0} y1={chartH * 0.8} x2={CHART_W} y2={chartH * 0.8} stroke="#3FB950" strokeWidth={0.25} strokeDasharray="2,3" opacity={0.6} />
      <text x={CHART_W - 2} y={chartH * 0.8 + 4} fill="#3FB950" fontSize={2.5} textAnchor="end" fontFamily="var(--font-mono)">-80</text>

      <polygon
        fill="rgba(77,148,255,0.07)"
        points={visible.map((v, i) => `${i * spacing + spacing / 2},${chartH - ((v + 100) / 100) * chartH}`).join(" ") + ` ${CHART_W},${chartH} 0,${chartH}`}
      />
      <polyline fill="none" stroke="var(--accent-blue)" strokeWidth={0.55}
        points={visible.map((v, i) => `${i * spacing + spacing / 2},${chartH - ((v + 100) / 100) * chartH}`).join(" ")} />

      {hoveredIndex !== null && data[hoveredIndex] !== undefined && (
        <text x={CHART_W - 3} y={9} fill="var(--text-secondary)" fontSize={3.5} textAnchor="end" fontFamily="var(--font-mono">
          WR:{data[hoveredIndex]}
        </text>
      )}
    </svg>
  );
}