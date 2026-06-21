import { useState, useCallback, useRef } from "react";
import TopNav from "@/components/terminal/TopNav";
import WatchlistSidebar from "@/components/terminal/WatchlistSidebar";
import ChartArea from "@/components/terminal/ChartArea";
import RightPanel from "@/components/terminal/RightPanel";
import BottomPanel from "@/components/terminal/BottomPanel";
import ChartSettingsModal, { defaultSettings, type ChartSettings } from "@/components/terminal/ChartSettingsModal";
import IndicatorPreferencesModal, { defaultPresets, type IndicatorPreset } from "@/components/terminal/IndicatorPreferencesModal";
import NotificationManagerModal from "@/components/terminal/NotificationManagerModal";
import KeyboardShortcutsModal from "@/components/terminal/KeyboardShortcutsModal";
import { useWatchlist, useAlerts } from "@/hooks/useWatchlist";
import { useMarketPrices } from "@/hooks/useMarketPrices";
import { useAuth } from "@/hooks/useAuth";

type LayoutMode = "single" | "dual" | "quad";

interface ToastItem {
  id: number;
  message: string;
  type: "success" | "info";
}

let toastIdCounter = 0;

export default function Dashboard() {
  const [selectedSymbol, setSelectedSymbol] = useState("510300");
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("single");
  const [panel2Symbol, setPanel2Symbol] = useState("600519");
  const [panel3Symbol, setPanel3Symbol] = useState("000300");
  const [panel4Symbol, setPanel4Symbol] = useState("513100");
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [chartSettings, setChartSettings] = useState<ChartSettings>(defaultSettings);
  const [showChartSettings, setShowChartSettings] = useState(false);
  const [indicatorPresets, setIndicatorPresets] = useState<IndicatorPreset[]>(defaultPresets);
  const [showIndicatorPreferences, setShowIndicatorPreferences] = useState(false);
  const [showNotificationManager, setShowNotificationManager] = useState(false);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [focusedPanel, setFocusedPanel] = useState<number>(0);
  const [activeMarket, setActiveMarket] = useState("watchlist");
  // Replay candle sync → RightPanel
  const [replayCandle, setReplayCandle] = useState<import("@/mocks/terminalData").Candlestick | null>(null);

  // Auth — determines data source
  const { user } = useAuth();

  // Realtime market prices via Supabase Realtime + Edge Function ticks
  const { prices, isConnected, tickCount, refreshNow } = useMarketPrices();

  const {
    items: watchlistItems,
    loading: watchlistLoading,
    error: watchlistError,
    refetch: watchlistRefetch,
    addItem,
    removeItem,
    reorderItems,
  } = useWatchlist(prices);

  const {
    alerts,
    loading: alertsLoading,
    error: alertsError,
    refetch: alertsRefetch,
    toggleAlert,
    addAlert,
    deleteAlert,
  } = useAlerts();

  // Auto: not logged in → mock data, logged in → realtime data
  const isMockMode = !user;

  // Mock prices derived from watchlistItems (for demo/offline mode)
  const mockPrices: Record<string, { code: string; name: string; price: number; prevClose: number; change: number; changePercent: number; high: number; low: number; }> = {};
  watchlistItems.forEach((item) => {
    mockPrices[item.code] = {
      code: item.code,
      name: item.name,
      price: item.price,
      prevClose: item.prevClose,
      change: item.change,
      changePercent: item.changePercent,
      high: item.price * 1.005,
      low: item.price * 0.995,
    };
  });

  // Use mock or real prices based on auth
  const activePrices = isMockMode ? mockPrices : prices;

  const addToast = useCallback((message: string, type: "success" | "info" = "success") => {
    const id = ++toastIdCounter;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2500);
  }, []);

  const selectedItem = watchlistItems.find((i) => i.code === selectedSymbol) || null;
  const currentPrice = activePrices[selectedSymbol] || null;

  // Build symbol price objects for multi-panel mode
  const price2 = activePrices[panel2Symbol] || null;
  const price3 = activePrices[panel3Symbol] || null;
  const price4 = activePrices[panel4Symbol] || null;

  const handleAddAlert = () => setShowAlertModal(true);
  const alertConditionRef = useRef<HTMLSelectElement>(null);
  const alertValueRef = useRef<HTMLInputElement>(null);

  const handleCreateAlert = async () => {
    const condition = alertConditionRef.current?.value || "价格突破";
    const targetValue = alertValueRef.current?.value || "0";
    const symbolName = selectedItem?.name || selectedSymbol;
    const symbolCode = selectedItem?.code || selectedSymbol;
    const label = `${symbolName} ${condition}`;
    const conditionText = `${condition} ${targetValue}`;
    setShowAlertModal(false);
    try {
      await addAlert(label, conditionText, symbolCode);
      addToast("预警已添加，条件触发时将实时通知", "success");
    } catch {
      addToast("添加预警失败，请稍后重试", "info");
    }
  };

  const handleRefresh = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    addToast("正在刷新行情数据...", "info");
    try {
      await refreshNow();
      addToast("行情数据已刷新", "success");
    } catch {
      addToast("刷新失败，请重试", "info");
    } finally {
      setIsRefreshing(false);
    }
  }, [refreshNow, addToast, isRefreshing]);

  const handleSelectSymbol = useCallback((code: string) => {
    setSelectedSymbol(code);
    if (layoutMode === "dual") setPanel2Symbol(code);
  }, [layoutMode]);

  // Map TopNav market tab keys to watchlist category keys
  const marketToGroup: Record<string, string> = {
    watchlist: "all",
    "a-share": "stock",
    index: "index",
    etf: "etf",
    fund: "fund",
    "us-stock": "us-stock",
    gold: "gold",
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        width: "100vw",
        background: "var(--terminal-bg)",
        overflow: "hidden",
      }}
    >
      {/* Toast notifications */}
      <div className="toast-container">
        {toasts.map((toast, idx) => (
          <div
            key={toast.id}
            className={`toast-item animate-toast-in`}
            style={{
              background: toast.type === "success" ? "var(--accent-cyan)" : "var(--accent-blue)",
              color: "var(--accent-cyan-contrast)",
              animationDelay: `${idx * 0.05}s`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className={toast.type === "success" ? "ri-checkbox-circle-fill" : "ri-information-fill"} style={{ fontSize: 12 }}></i>
              </div>
              {toast.message}
            </div>
          </div>
        ))}
      </div>

      {/* Top Navigation */}
      <TopNav layoutMode={layoutMode} onLayoutChange={setLayoutMode} onToast={addToast} onOpenChartSettings={() => setShowChartSettings(true)} onOpenIndicatorPreferences={() => setShowIndicatorPreferences(true)} onOpenNotificationManager={() => setShowNotificationManager(true)} onRefreshData={handleRefresh} onOpenKeyboardShortcuts={() => setShowKeyboardShortcuts(true)} onSelectSymbol={handleSelectSymbol} />

      {/* Realtime connection status bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          height: 20,
          background: isMockMode ? "rgba(240,136,62,0.06)" : (isConnected ? "var(--down-bg)" : "var(--warning-bg)"),
          borderBottom: `1px solid ${isMockMode ? "rgba(240,136,62,0.2)" : (isConnected ? "var(--down-color)" : "var(--warning)")}20`,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: isMockMode ? "#F0883E" : (isConnected ? "var(--down-color)" : "var(--warning)"),
            animation: isMockMode ? "none" : (isConnected ? "pulse-dot 1.5s ease-in-out infinite" : "none"),
          }}
        />
        <span style={{ fontSize: 9, color: isMockMode ? "#F0883E" : (isConnected ? "var(--down-color)" : "var(--warning)"), fontFamily: "var(--font-mono)", fontWeight: 500 }}>
          {isMockMode ? "离线演示模式" : (isConnected ? "行情实时推送中" : "行情连接中...")}
        </span>
        {isMockMode && (
          <span style={{ fontSize: 8, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
            登录后获取实时行情
          </span>
        )}
        {!isMockMode && (
          <span style={{ fontSize: 8, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
            TICK #{tickCount}
          </span>
        )}
      </div>

      {/* Main Content Area */}
      <div style={{ display: "flex", flex: 1, minHeight: 0, overflow: "hidden" }}>
        {/* Left Sidebar - Watchlist */}
        <WatchlistSidebar
          selectedSymbol={selectedSymbol}
          onSelectSymbol={handleSelectSymbol}
          items={watchlistItems}
          loading={watchlistLoading}
          error={watchlistError}
          onRefetch={watchlistRefetch}
          onAddItem={addItem}
          onRemoveItem={removeItem}
          onReorderItems={reorderItems}
          activeGroup={marketToGroup[activeMarket] || "all"}
          onGroupChange={(group) => {
            // Reverse map group -> market tab
            const reverseMap: Record<string, string> = { all: "watchlist", stock: "a-share", index: "index", etf: "etf", fund: "fund", "us-stock": "us-stock", gold: "gold" };
            setActiveMarket(reverseMap[group] || "watchlist");
          }}
        />

        {/* Center - Chart Area(s) */}
        {layoutMode === "single" && (
          <ChartArea onAddAlert={handleAddAlert} symbolCode={selectedSymbol} symbolPrice={currentPrice} chartSettings={chartSettings} onReplayTick={setReplayCandle} />
        )}

        {layoutMode === "dual" && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>
            <div style={{ flex: 1, minHeight: 0, overflow: "hidden", borderBottom: "1px solid var(--border)" }}>
              <ChartArea onAddAlert={handleAddAlert} symbolCode={selectedSymbol} symbolPrice={currentPrice} chartSettings={chartSettings} onReplayTick={setReplayCandle} />
            </div>
            <div style={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
              <ChartArea onAddAlert={handleAddAlert} symbolCode={panel2Symbol} symbolPrice={price2} chartSettings={chartSettings} onReplayTick={setReplayCandle} />
            </div>
          </div>
        )}

        {layoutMode === "quad" && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>
            <div style={{ flex: 1, display: "flex", minHeight: 0, overflow: "hidden", borderBottom: "1px solid var(--border)" }}>
              <div style={{ flex: 1, minWidth: 0, overflow: "hidden", borderRight: "1px solid var(--border)", outline: focusedPanel === 0 ? "1.5px solid var(--accent-cyan)" : "none", outlineOffset: -1, zIndex: focusedPanel === 0 ? 1 : 0, position: "relative" }}>
                <ChartArea onAddAlert={handleAddAlert} symbolCode={selectedSymbol} symbolPrice={currentPrice} chartSettings={chartSettings} isActivePanel={focusedPanel === 0} onFocusPanel={() => setFocusedPanel(0)} onReplayTick={setReplayCandle} />
              </div>
              <div style={{ flex: 1, minWidth: 0, overflow: "hidden", outline: focusedPanel === 1 ? "1.5px solid var(--accent-cyan)" : "none", outlineOffset: -1, zIndex: focusedPanel === 1 ? 1 : 0, position: "relative" }}>
                <ChartArea onAddAlert={handleAddAlert} symbolCode={panel2Symbol} symbolPrice={price2} chartSettings={chartSettings} isActivePanel={focusedPanel === 1} onFocusPanel={() => setFocusedPanel(1)} onReplayTick={setReplayCandle} />
              </div>
            </div>
            <div style={{ flex: 1, display: "flex", minHeight: 0, overflow: "hidden" }}>
              <div style={{ flex: 1, minWidth: 0, overflow: "hidden", borderRight: "1px solid var(--border)", outline: focusedPanel === 2 ? "1.5px solid var(--accent-cyan)" : "none", outlineOffset: -1, zIndex: focusedPanel === 2 ? 1 : 0, position: "relative" }}>
                <ChartArea onAddAlert={handleAddAlert} symbolCode={panel3Symbol} symbolPrice={price3} chartSettings={chartSettings} isActivePanel={focusedPanel === 2} onFocusPanel={() => setFocusedPanel(2)} onReplayTick={setReplayCandle} />
              </div>
              <div style={{ flex: 1, minWidth: 0, overflow: "hidden", outline: focusedPanel === 3 ? "1.5px solid var(--accent-cyan)" : "none", outlineOffset: -1, zIndex: focusedPanel === 3 ? 1 : 0, position: "relative" }}>
                <ChartArea onAddAlert={handleAddAlert} symbolCode={panel4Symbol} symbolPrice={price4} chartSettings={chartSettings} isActivePanel={focusedPanel === 3} onFocusPanel={() => setFocusedPanel(3)} onReplayTick={setReplayCandle} />
              </div>
            </div>
          </div>
        )}

        {/* Right Panel - AI Analysis (hidden in quad mode) */}
        {layoutMode !== "quad" && (
          <RightPanel
            selectedSymbol={selectedItem}
            onToast={addToast}
            alerts={alerts}
            onToggleAlert={toggleAlert}
            onAddAlert={addAlert}
            replayCandle={replayCandle}
          />
        )}
      </div>

      {/* Bottom Panel */}
      <BottomPanel />

      {/* Chart Settings Modal */}
      <ChartSettingsModal
        open={showChartSettings}
        onClose={() => setShowChartSettings(false)}
        settings={chartSettings}
        onSave={setChartSettings}
      />

      {/* Indicator Preferences Modal */}
      <IndicatorPreferencesModal
        open={showIndicatorPreferences}
        onClose={() => setShowIndicatorPreferences(false)}
        presets={indicatorPresets}
        onSave={setIndicatorPresets}
      />

      {/* Notification Manager Modal */}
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

      {/* Keyboard Shortcuts Modal */}
      <KeyboardShortcutsModal
        open={showKeyboardShortcuts}
        onClose={() => setShowKeyboardShortcuts(false)}
      />

      {/* Alert Modal */}
      {showAlertModal && (
        <div
          className="animate-fade-in"
          style={{
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
            background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
          }}
          onClick={() => setShowAlertModal(false)}
        >
          <div
            className="animate-scale-pulse"
            style={{
              background: "var(--card-bg)", border: "1px solid var(--border)", borderRadius: 6, padding: 20, width: 340, maxWidth: "90vw",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 14, height: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <i className="ri-alarm-warning-line" style={{ fontSize: 14, color: "var(--accent-cyan)" }}></i>
                </div>
                <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>加入预警</span>
              </div>
              <button onClick={() => setShowAlertModal(false)} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: 16 }}>
                <i className="ri-close-line"></i>
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <label style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4, display: "block" }}>当前标的</label>
                <div style={{ fontSize: 13, color: "var(--text-primary)", fontWeight: 500, fontFamily: "var(--font-mono)" }}>
                  {selectedItem?.code} {selectedItem?.name}
                </div>
              </div>
              <div>
                <label style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4, display: "block" }}>预警条件</label>
                <select ref={alertConditionRef} style={{ width: "100%", padding: "8px", fontSize: 12, background: "var(--panel-bg)", border: "1px solid var(--border)", color: "var(--text-primary)", borderRadius: 4, outline: "none", cursor: "pointer" }}>
                  <option>价格突破</option>
                  <option>价格跌破</option>
                  <option>涨跌幅超过</option>
                  <option>成交量放大</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4, display: "block" }}>目标值</label>
                <input ref={alertValueRef} type="number" step={0.01} defaultValue={selectedItem?.price || 3.842} style={{ width: "100%", padding: "8px", fontSize: 12, background: "var(--panel-bg)", border: "1px solid var(--border)", color: "var(--text-primary)", borderRadius: 4, outline: "none", fontFamily: "var(--font-mono)" }} />
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                <button onClick={() => setShowAlertModal(false)} style={{ flex: 1, padding: "8px", fontSize: 12, borderRadius: 4, border: "1px solid var(--border)", background: "var(--panel-bg)", color: "var(--text-secondary)", cursor: "pointer", whiteSpace: "nowrap" }}>取消</button>
                <button onClick={handleCreateAlert} style={{ flex: 1, padding: "8px", fontSize: 12, borderRadius: 4, border: "1px solid var(--accent-cyan)", background: "var(--accent-cyan)", color: "var(--accent-cyan-contrast)", cursor: "pointer", fontWeight: 500, whiteSpace: "nowrap" }}>添加</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}