import { useState, useEffect } from "react";

export interface ChartSettings {
  candleStyle: "filled" | "hollow";
  showCrosshair: boolean;
  upColorPreset: "red-up" | "green-up";
  defaultIndicators: string[];
}

const defaultSettings: ChartSettings = {
  candleStyle: "filled",
  showCrosshair: true,
  upColorPreset: "red-up",
  defaultIndicators: ["MA", "MACD", "RSI", "VOL"],
};

interface ChartSettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: ChartSettings;
  onSave: (s: ChartSettings) => void;
}

export { defaultSettings };
export type { ChartSettings };

export default function ChartSettingsModal({ open, onClose, settings, onSave }: ChartSettingsModalProps) {
  const [draft, setDraft] = useState<ChartSettings>(settings);

  useEffect(() => {
    setDraft(settings);
  }, [settings, open]);

  if (!open) return null;

  const handleSave = () => {
    onSave(draft);
    onClose();
  };

  const handleReset = () => {
    setDraft(defaultSettings);
  };

  const toggleIndicator = (key: string) => {
    setDraft((prev) => ({
      ...prev,
      defaultIndicators: prev.defaultIndicators.includes(key)
        ? prev.defaultIndicators.filter((k) => k !== key)
        : [...prev.defaultIndicators, key],
    }));
  };

  const allIndicators = [
    { key: "MA", label: "MA 均线" },
    { key: "EMA", label: "EMA" },
    { key: "MACD", label: "MACD" },
    { key: "RSI", label: "RSI" },
    { key: "BOLL", label: "BOLL 布林带" },
    { key: "KDJ", label: "KDJ" },
    { key: "WR", label: "WR" },
    { key: "VOL", label: "成交量" },
  ];

  return (
    <div
      className="animate-fade-in"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        className="animate-scale-pulse"
        style={{
          background: "var(--card-bg)",
          border: "1px solid var(--border)",
          borderRadius: 8,
          width: 420,
          maxWidth: "92vw",
          maxHeight: "85vh",
          overflow: "auto",
          boxShadow: "0 12px 40px rgba(0,0,0,0.4)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 18px",
            borderBottom: "1px solid var(--border-subtle)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="ri-line-chart-line" style={{ fontSize: 16, color: "var(--accent-cyan)" }}></i>
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>图表设置</span>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 26,
              height: 26,
              borderRadius: 4,
              border: "none",
              background: "transparent",
              color: "var(--text-muted)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)";
              (e.currentTarget as HTMLElement).style.color = "var(--text-primary)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "transparent";
              (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
            }}
          >
            <i className="ri-close-line"></i>
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: 18 }}>

          {/* Section: 显示设置 */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>
              显示设置
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>

              {/* K线样式 */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>K线样式</span>
                <div style={{ display: "flex", gap: 4 }}>
                  <button
                    onClick={() => setDraft((prev) => ({ ...prev, candleStyle: "filled" }))}
                    style={{
                      padding: "4px 14px",
                      fontSize: 11,
                      borderRadius: 4,
                      border: draft.candleStyle === "filled" ? "1px solid var(--accent-cyan)" : "1px solid var(--border)",
                      background: draft.candleStyle === "filled" ? "var(--accent-cyan-dim)" : "transparent",
                      color: draft.candleStyle === "filled" ? "var(--accent-cyan)" : "var(--text-muted)",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      transition: "all 0.12s",
                    }}
                  >
                    实心蜡烛
                  </button>
                  <button
                    onClick={() => setDraft((prev) => ({ ...prev, candleStyle: "hollow" }))}
                    style={{
                      padding: "4px 14px",
                      fontSize: 11,
                      borderRadius: 4,
                      border: draft.candleStyle === "hollow" ? "1px solid var(--accent-cyan)" : "1px solid var(--border)",
                      background: draft.candleStyle === "hollow" ? "var(--accent-cyan-dim)" : "transparent",
                      color: draft.candleStyle === "hollow" ? "var(--accent-cyan)" : "var(--text-muted)",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      transition: "all 0.12s",
                    }}
                  >
                    空心蜡烛
                  </button>
                </div>
              </div>

              {/* 十字光标 */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>十字光标</span>
                <button
                  onClick={() => setDraft((prev) => ({ ...prev, showCrosshair: !prev.showCrosshair }))}
                  style={{
                    width: 36,
                    height: 20,
                    borderRadius: 10,
                    border: "none",
                    background: draft.showCrosshair ? "var(--accent-cyan)" : "var(--border)",
                    cursor: "pointer",
                    position: "relative",
                    transition: "background 0.2s",
                    padding: 0,
                  }}
                >
                  <div
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      background: "var(--card-bg)",
                      position: "absolute",
                      top: 2,
                      left: draft.showCrosshair ? 18 : 2,
                      transition: "left 0.2s",
                      boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
                    }}
                  />
                </button>
              </div>

              {/* 涨跌配色 */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>涨跌配色</span>
                <div style={{ display: "flex", gap: 4 }}>
                  <button
                    onClick={() => setDraft((prev) => ({ ...prev, upColorPreset: "red-up" }))}
                    style={{
                      padding: "4px 12px",
                      fontSize: 11,
                      borderRadius: 4,
                      border: draft.upColorPreset === "red-up" ? "1px solid var(--accent-cyan)" : "1px solid var(--border)",
                      background: draft.upColorPreset === "red-up" ? "var(--accent-cyan-dim)" : "transparent",
                      color: draft.upColorPreset === "red-up" ? "var(--accent-cyan)" : "var(--text-muted)",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                      transition: "all 0.12s",
                    }}
                  >
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: "#F85149", display: "inline-block" }}></span>
                    红涨
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: "#3FB950", display: "inline-block" }}></span>
                    绿跌
                  </button>
                  <button
                    onClick={() => setDraft((prev) => ({ ...prev, upColorPreset: "green-up" }))}
                    style={{
                      padding: "4px 12px",
                      fontSize: 11,
                      borderRadius: 4,
                      border: draft.upColorPreset === "green-up" ? "1px solid var(--accent-cyan)" : "1px solid var(--border)",
                      background: draft.upColorPreset === "green-up" ? "var(--accent-cyan-dim)" : "transparent",
                      color: draft.upColorPreset === "green-up" ? "var(--accent-cyan)" : "var(--text-muted)",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                      transition: "all 0.12s",
                    }}
                  >
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: "#3FB950", display: "inline-block" }}></span>
                    绿涨
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: "#F85149", display: "inline-block" }}></span>
                    红跌
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: "var(--border-subtle)" }} />

          {/* Section: 默认指标 */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>
              默认指标 <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0, color: "var(--text-muted)", opacity: 0.6 }}>（切换标的时自动加载）</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {allIndicators.map((ind) => {
                const active = draft.defaultIndicators.includes(ind.key);
                return (
                  <button
                    key={ind.key}
                    onClick={() => toggleIndicator(ind.key)}
                    style={{
                      padding: "3px 10px",
                      fontSize: 11,
                      borderRadius: 4,
                      border: active ? "1px solid var(--accent-cyan)" : "1px solid var(--border)",
                      background: active ? "var(--accent-cyan-dim)" : "transparent",
                      color: active ? "var(--accent-cyan)" : "var(--text-muted)",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      transition: "all 0.12s",
                    }}
                    onMouseEnter={(e) => {
                      if (!active) {
                        (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
                        (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!active) {
                        (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
                        (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
                      }
                    }}
                  >
                    {ind.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: "var(--border-subtle)" }} />

          {/* Preview hints */}
          <div
            style={{
              background: "var(--panel-bg)",
              borderRadius: 6,
              padding: "8px 12px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 11,
            }}
          >
            <div style={{ width: 16, height: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="ri-information-line" style={{ fontSize: 14, color: "var(--accent-cyan)" }}></i>
            </div>
            <div>
              <span style={{ color: "var(--text-secondary)" }}>
                设置保存后将立即应用到当前图表。
                {" "}K线样式和十字光标设置即时生效，默认指标在下次切换标的时生效。
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "12px 18px",
            borderTop: "1px solid var(--border-subtle)",
          }}
        >
          <button
            onClick={handleReset}
            style={{
              padding: "6px 14px",
              fontSize: 11,
              borderRadius: 4,
              border: "1px solid var(--border)",
              background: "transparent",
              color: "var(--text-muted)",
              cursor: "pointer",
              whiteSpace: "nowrap",
              display: "flex",
              alignItems: "center",
              gap: 4,
              transition: "all 0.12s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
              (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
              (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
            }}
          >
            <div style={{ width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="ri-refresh-line" style={{ fontSize: 11 }}></i>
            </div>
            重置默认
          </button>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              onClick={onClose}
              style={{
                padding: "6px 16px",
                fontSize: 11,
                borderRadius: 4,
                border: "1px solid var(--border)",
                background: "var(--panel-bg)",
                color: "var(--text-secondary)",
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 0.12s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)";
                (e.currentTarget as HTMLElement).style.color = "var(--text-primary)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
                (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
              }}
            >
              取消
            </button>
            <button
              onClick={handleSave}
              style={{
                padding: "6px 20px",
                fontSize: 11,
                fontWeight: 600,
                borderRadius: 4,
                border: "1px solid var(--accent-cyan)",
                background: "var(--accent-cyan)",
                color: "var(--accent-cyan-contrast)",
                cursor: "pointer",
                whiteSpace: "nowrap",
                display: "flex",
                alignItems: "center",
                gap: 4,
                transition: "all 0.12s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.opacity = "0.9";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.opacity = "1";
              }}
            >
              <div style={{ width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className="ri-check-line" style={{ fontSize: 12 }}></i>
              </div>
              保存设置
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}