import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "@/hooks/useTheme";

type LayoutMode = "single" | "dual" | "quad";

interface TopNavProps {
  layoutMode?: LayoutMode;
  onLayoutChange?: (mode: LayoutMode) => void;
  onToast?: (msg: string, type?: "success" | "info") => void;
  onOpenChartSettings?: () => void;
  onOpenIndicatorPreferences?: () => void;
  onOpenNotificationManager?: () => void;
  onRefreshData?: () => void;
  onOpenKeyboardShortcuts?: () => void;
  activeMarket?: string;
  onMarketChange?: (market: string) => void;
  onSelectSymbol?: (code: string) => void;
}

const MARKET_TABS = [
  { key: "watchlist", label: "自选", path: "/" },
  { key: "a-share", label: "A股", path: "/a-share" },
  { key: "heatmap", label: "热力图", path: "/heatmap" },
  { key: "index", label: "指数", path: "/index" },
  { key: "etf", label: "ETF", path: "/etf" },
  { key: "fund", label: "基金", path: "/fund" },
  { key: "us-stock", label: "美股", path: "/us-stock" },
  { key: "gold", label: "黄金", path: "/gold" },
];

const PATH_TO_MARKET: Record<string, string> = {
  "/": "watchlist",
  "/a-share": "a-share",
  "/heatmap": "heatmap",
  "/index": "index",
  "/etf": "etf",
  "/fund": "fund",
  "/us-stock": "us-stock",
  "/gold": "gold",
};

export default function TopNav({
  layoutMode: externalLayoutMode, onLayoutChange: externalOnLayoutChange, onToast, onOpenChartSettings,
  onOpenIndicatorPreferences, onOpenNotificationManager,
  onRefreshData, onOpenKeyboardShortcuts,
  activeMarket: _am, onMarketChange: _omc, onSelectSymbol,
}: TopNavProps) {
  const [searchValue, setSearchValue] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme, isDark } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const searchInputRef = useRef<HTMLInputElement>(null);

  // ── Ctrl+K / Cmd+K 全局搜索快捷键 ──
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const activeMarket = PATH_TO_MARKET[location.pathname] || "watchlist";
  const isDashboard = location.pathname === "/";

  // Internal layout state — used when no external props provided (sub-pages)
  const [internalLayoutMode, setInternalLayoutMode] = useState<LayoutMode>("single");
  const layoutMode = externalLayoutMode ?? internalLayoutMode;
  const onLayoutChange = externalOnLayoutChange ?? setInternalLayoutMode;

  const searchResults = [
    { code: "600519", name: "贵州茅台", type: "股票", category: "stock" },
    { code: "510300", name: "沪深300ETF", type: "ETF", category: "etf" },
    { code: "000300", name: "沪深300", type: "指数", category: "index" },
    { code: "159915", name: "创业板ETF", type: "ETF", category: "etf" },
    { code: "000001", name: "上证指数", type: "指数", category: "index" },
    { code: "000858", name: "五粮液", type: "股票", category: "stock" },
    { code: "002594", name: "比亚迪", type: "股票", category: "stock" },
    { code: "513100", name: "纳指ETF", type: "ETF", category: "etf" },
    { code: "399006", name: "创业板指", type: "指数", category: "index" },
    { code: "510500", name: "中证500ETF", type: "ETF", category: "etf" },
  ];

  const filteredResults = searchResults.filter(
    (r) =>
      searchValue === "" ||
      r.code.includes(searchValue) ||
      r.name.includes(searchValue)
  );

  const hasDashboardFeatures = !!(onOpenChartSettings);
  const hasAnySettingFeature = !!(onOpenChartSettings || onOpenIndicatorPreferences || onOpenNotificationManager || onRefreshData || onOpenKeyboardShortcuts);

  return (
    <>
      <div
        style={{
          height: 38,
          background: "var(--panel-bg)",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          padding: "0 8px",
          gap: 6,
          flexShrink: 0,
          zIndex: 50,
        }}
      >
        {/* Logo — clickable, links to home */}
        <Link
          to="/"
          style={{ display: "flex", alignItems: "center", gap: 7, flexShrink: 0, userSelect: "none", textDecoration: "none" }}
        >
          <div
            className="logo-mark"
            style={{ width: 26, height: 26, position: "relative", flexShrink: 0 }}
          >
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "2px solid var(--accent-cyan)", opacity: 0.3 }} />
            <div className="logo-diamond" style={{ position: "absolute", inset: 3, borderRadius: 4, border: "1.5px solid var(--accent-cyan)", transform: "rotate(45deg)", opacity: 0.7, transition: "opacity 0.2s" }} />
            <div style={{ position: "absolute", inset: 6, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 2, background: "var(--accent-cyan)", transform: "rotate(45deg)" }}>
              <div style={{ width: 4, height: 4, borderRadius: "50%", background: "var(--panel-bg)", position: "relative", zIndex: 1 }} />
            </div>
            <div className="logo-orbit" style={{ position: "absolute", top: 1, right: 1, width: 8, height: 8, borderRadius: "50%", border: "1.2px solid var(--accent-cyan)", borderColor: "var(--accent-cyan) transparent transparent var(--accent-cyan)", opacity: 0.8 }} />
          </div>
          <div className="hidden sm:flex" style={{ display: "none", flexDirection: "column", lineHeight: 1 }}>
            {/* hide "AlphaView" text on mobile via CSS since we can't use Tailwind responsive easily with inline styles */}
          </div>
        </Link>

        {/* Divider */}
        <div style={{ width: 1, height: 20, background: "var(--border)", flexShrink: 0 }} />

        {/* Search — visible on ALL pages */}
        <div style={{ position: "relative", flex: 1, maxWidth: 380, minWidth: 120 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "var(--terminal-bg)",
              border: searchFocused ? "1px solid var(--accent-blue)" : "1px solid var(--border)",
              borderRadius: 3,
              padding: "0 6px",
              height: 28,
              transition: "border-color 0.15s, box-shadow 0.15s",
              boxShadow: searchFocused ? "0 0 0 2px rgba(77,148,255,0.08)" : "none",
            }}
          >
            <div style={{ width: 14, height: 14, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <i className="ri-search-line" style={{ fontSize: 12, color: searchFocused ? "var(--accent-blue)" : "var(--text-muted)", transition: "color 0.15s" }}></i>
            </div>
            <input
              ref={searchInputRef}
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
              placeholder="搜索代码/名称  Ctrl+K"
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                color: "var(--text-primary)",
                fontSize: 11,
                padding: "0 6px",
                width: "100%",
              }}
            />
            {searchValue && (
              <button
                onClick={() => setSearchValue("")}
                style={{
                  width: 14, height: 14, display: "flex", alignItems: "center", justifyContent: "center",
                  background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: 0,
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; }}
              >
                <i className="ri-close-circle-fill" style={{ fontSize: 12 }}></i>
              </button>
            )}
          </div>
          {searchFocused && (
            <div
              className="animate-slide-down"
              style={{
                position: "absolute",
                top: 32,
                left: 0,
                right: 0,
                background: "var(--card-bg)",
                border: "1px solid var(--border)",
                borderRadius: 3,
                zIndex: 100,
                maxHeight: 260,
                overflow: "auto",
                boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
              }}
            >
              {filteredResults.length === 0 ? (
                <div style={{ padding: "12px 10px", fontSize: 11, color: "var(--text-muted)", textAlign: "center" }}>
                  未找到匹配结果
                </div>
              ) : (
                filteredResults.map((r, idx) => (
                  <div
                    key={r.code}
                    style={{
                      padding: "5px 10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      cursor: "pointer",
                      borderBottom: idx < filteredResults.length - 1 ? "1px solid var(--border-subtle)" : "none",
                      transition: "background 0.08s",
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                    onMouseDown={(e) => {
                      (e.currentTarget as HTMLElement).style.background = "rgba(28, 34, 41, 0.8)";
                      onSelectSymbol?.(r.code);
                      setSearchValue("");
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-primary)", minWidth: 56 }}>{r.code}</span>
                      <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>{r.name}</span>
                    </div>
                    <span style={{ fontSize: 9, color: "var(--text-muted)", background: "var(--surface-hover)", padding: "1px 5px", borderRadius: 2 }}>{r.type}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Market tabs — hidden on mobile, visible md+ */}
        <div className="hidden md:flex" style={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
          {MARKET_TABS.map((tab) => (
            <Link
              key={tab.key}
              to={tab.path}
              className="timeframe-btn"
              style={{
                fontSize: 11,
                padding: "3px 8px",
                textDecoration: "none",
                background: activeMarket === tab.key ? "var(--surface-hover)" : "transparent",
                color: activeMarket === tab.key ? "var(--text-primary)" : "var(--text-muted)",
              }}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        {/* Right section */}
        <div style={{ display: "flex", alignItems: "center", gap: 4, marginLeft: "auto", flexShrink: 0 }}>
          {/* Layout mode toggle — hidden on mobile, visible md+ */}
          <div className="hidden md:flex" style={{ display: "flex", alignItems: "center", gap: 1, marginRight: 4 }}>
            {[
              { mode: "single" as LayoutMode, icon: "ri-layout-line", label: "单屏" },
              { mode: "dual" as LayoutMode, icon: "ri-layout-row-line", label: "双屏" },
              { mode: "quad" as LayoutMode, icon: "ri-layout-grid-line", label: "四屏" },
            ].map((opt) => (
              <button
                key={opt.mode}
                onClick={() => onLayoutChange(opt.mode)}
                title={opt.label}
                style={{
                  width: 24, height: 24, borderRadius: 3,
                  border: layoutMode === opt.mode ? "1px solid var(--accent-blue)" : "1px solid transparent",
                  background: layoutMode === opt.mode ? "var(--accent-blue-dim)" : "transparent",
                  color: layoutMode === opt.mode ? "var(--accent-blue)" : "var(--text-muted)",
                  cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.12s",
                }}
                onMouseEnter={(e) => {
                  if (layoutMode !== opt.mode) {
                    (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
                    (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (layoutMode !== opt.mode) {
                    (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
                    (e.currentTarget as HTMLElement).style.background = "transparent";
                  }
                }}
              >
                <div style={{ width: 14, height: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <i className={opt.icon} style={{ fontSize: 14 }}></i>
                </div>
              </button>
            ))}
          </div>

          {/* Pro upgrade — hidden on mobile */}
          <Link
            to="/pro"
            className="hidden md:flex"
            style={{
              padding: "3px 10px",
              fontSize: 11,
              fontWeight: 600,
              borderRadius: 3,
              border: "1px solid var(--accent-cyan)",
              background: "transparent",
              color: "var(--accent-cyan)",
              cursor: "pointer",
              textDecoration: "none",
              whiteSpace: "nowrap",
              display: "flex",
              alignItems: "center",
              gap: 4,
              transition: "all 0.12s",
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--accent-cyan-dim)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
          >
            <div style={{ width: 11, height: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="ri-vip-crown-line" style={{ fontSize: 11 }}></i>
            </div>
            Pro
          </Link>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            title={isDark ? "切换到亮色主题" : "切换到暗色主题"}
            style={{
              width: 26, height: 26, borderRadius: 3,
              border: "1px solid var(--border)", background: "var(--card-bg)",
              color: "var(--text-muted)", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = "var(--accent-cyan)";
              (e.currentTarget as HTMLElement).style.color = "var(--accent-cyan)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
              (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
            }}
          >
            <div style={{ width: 14, height: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className={isDark ? "ri-sun-line" : "ri-moon-line"} style={{ fontSize: 14 }}></i>
            </div>
          </button>

          {/* User icon → /auth */}
          <Link
            to="/auth"
            style={{
              width: 26, height: 26, borderRadius: 3,
              border: "1px solid var(--border)", background: "var(--card-bg)",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", overflow: "hidden", transition: "all 0.12s", textDecoration: "none",
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; }}
          >
            <div style={{ width: 13, height: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="ri-user-3-line" style={{ fontSize: 13, color: "var(--text-muted)" }} />
            </div>
          </Link>

          {/* Hamburger menu button — visible on mobile only (md:hidden) */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden"
            style={{
              width: 26, height: 26, borderRadius: 3,
              border: mobileMenuOpen ? "1px solid var(--text-muted)" : "1px solid var(--border)",
              background: mobileMenuOpen ? "var(--surface-hover)" : "var(--card-bg)",
              color: mobileMenuOpen ? "var(--text-secondary)" : "var(--text-muted)",
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.12s", flexShrink: 0,
            }}
          >
            <div style={{ width: 14, height: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className={mobileMenuOpen ? "ri-close-line" : "ri-menu-line"} style={{ fontSize: 14 }}></i>
            </div>
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      {mobileMenuOpen && (
        <div
          className="animate-slide-down md:hidden"
          style={{
            background: "var(--card-bg)",
            borderBottom: "1px solid var(--border)",
            zIndex: 49,
            boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
          }}
        >
          {/* Market tabs */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, padding: "8px 12px", borderBottom: "1px solid var(--border-subtle)" }}>
            {MARKET_TABS.map((tab) => (
              <Link
                key={tab.key}
                to={tab.path}
                className="timeframe-btn"
                style={{
                  fontSize: 12,
                  padding: "5px 10px",
                  textDecoration: "none",
                  borderRadius: 4,
                  background: activeMarket === tab.key ? "var(--surface-hover)" : "transparent",
                  color: activeMarket === tab.key ? "var(--text-primary)" : "var(--text-muted)",
                  border: activeMarket === tab.key ? "1px solid var(--accent-cyan)" : "1px solid transparent",
                  whiteSpace: "nowrap",
                }}
              >
                {tab.label}
              </Link>
            ))}
          </div>

          {/* Action buttons */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 12px", flexWrap: "wrap" }}>
            {/* Layout modes (compact) */}
            <div style={{ display: "flex", alignItems: "center", gap: 1 }}>
              {[
                { mode: "single" as LayoutMode, icon: "ri-layout-line" },
                { mode: "dual" as LayoutMode, icon: "ri-layout-row-line" },
                { mode: "quad" as LayoutMode, icon: "ri-layout-grid-line" },
              ].map((opt) => (
                <button
                  key={opt.mode}
                  onClick={() => onLayoutChange(opt.mode)}
                  style={{
                    width: 28, height: 26, borderRadius: 3,
                    border: layoutMode === opt.mode ? "1px solid var(--accent-blue)" : "1px solid var(--border)",
                    background: layoutMode === opt.mode ? "var(--accent-blue-dim)" : "var(--card-bg)",
                    color: layoutMode === opt.mode ? "var(--accent-blue)" : "var(--text-muted)",
                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  }}
                >
                  <div style={{ width: 13, height: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <i className={opt.icon} style={{ fontSize: 13 }}></i>
                  </div>
                </button>
              ))}
            </div>

            <div style={{ width: 1, height: 20, background: "var(--border)" }} />

            {/* Chart settings */}
            {onOpenChartSettings && (
              <button onClick={() => { onOpenChartSettings(); setMobileMenuOpen(false); }}
                style={{ fontSize: 10, padding: "4px 10px", borderRadius: 4, border: "1px solid var(--border)", background: "var(--card-bg)", color: "var(--text-secondary)", cursor: "pointer", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 4 }}>
                <div style={{ width: 11, height: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <i className="ri-line-chart-line" style={{ fontSize: 11 }}></i>
                </div>
                图表设置
              </button>
            )}

            {/* Indicator preferences */}
            {onOpenIndicatorPreferences && (
              <button onClick={() => { onOpenIndicatorPreferences(); setMobileMenuOpen(false); }}
                style={{ fontSize: 10, padding: "4px 10px", borderRadius: 4, border: "1px solid var(--border)", background: "var(--card-bg)", color: "var(--text-secondary)", cursor: "pointer", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 4 }}>
                <div style={{ width: 11, height: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <i className="ri-bar-chart-horizontal-line" style={{ fontSize: 11 }}></i>
                </div>
                指标偏好
              </button>
            )}

            {/* Notification manager */}
            {onOpenNotificationManager && (
              <button onClick={() => { onOpenNotificationManager(); setMobileMenuOpen(false); }}
                style={{ fontSize: 10, padding: "4px 10px", borderRadius: 4, border: "1px solid var(--border)", background: "var(--card-bg)", color: "var(--text-secondary)", cursor: "pointer", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 4 }}>
                <div style={{ width: 11, height: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <i className="ri-notification-3-line" style={{ fontSize: 11 }}></i>
                </div>
                通知
              </button>
            )}

            {/* Pro upgrade for mobile */}
            <Link
              to="/pro"
              style={{
                fontSize: 10, fontWeight: 600, padding: "4px 12px", borderRadius: 4,
                border: "1px solid var(--accent-cyan)", background: "transparent",
                color: "var(--accent-cyan)", cursor: "pointer", whiteSpace: "nowrap",
                textDecoration: "none", display: "flex", alignItems: "center", gap: 4,
              }}
            >
              <div style={{ width: 10, height: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className="ri-vip-crown-line" style={{ fontSize: 10 }}></i>
              </div>
              Pro
            </Link>
          </div>
        </div>
      )}

      {/* Overlay when mobile menu is open */}
      {mobileMenuOpen && (
        <div
          className="md:hidden"
          style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 48 }}
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </>
  );
}