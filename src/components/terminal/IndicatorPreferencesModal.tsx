import { useState, useEffect } from "react";

export interface IndicatorParam {
  key: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
}

export interface IndicatorPreset {
  key: string;
  name: string;
  icon: string;
  enabled: boolean;
  params: IndicatorParam[];
}

const defaultPresets: IndicatorPreset[] = [
  {
    key: "MA",
    name: "MA 均线",
    icon: "ri-line-chart-line",
    enabled: true,
    params: [
      { key: "ma5", label: "MA5", value: 5, min: 2, max: 250, step: 1 },
      { key: "ma10", label: "MA10", value: 10, min: 2, max: 250, step: 1 },
      { key: "ma20", label: "MA20", value: 20, min: 2, max: 250, step: 1 },
      { key: "ma60", label: "MA60", value: 60, min: 2, max: 250, step: 1 },
    ],
  },
  {
    key: "EMA",
    name: "EMA 指数均线",
    icon: "ri-pulse-line",
    enabled: false,
    params: [
      { key: "ema12", label: "EMA12", value: 12, min: 2, max: 250, step: 1 },
      { key: "ema26", label: "EMA26", value: 26, min: 2, max: 250, step: 1 },
    ],
  },
  {
    key: "MACD",
    name: "MACD",
    icon: "ri-bar-chart-grouped-line",
    enabled: true,
    params: [
      { key: "macdFast", label: "快线 (DIF)", value: 12, min: 2, max: 100, step: 1 },
      { key: "macdSlow", label: "慢线 (DEA)", value: 26, min: 2, max: 100, step: 1 },
      { key: "macdSignal", label: "信号线", value: 9, min: 2, max: 50, step: 1 },
    ],
  },
  {
    key: "RSI",
    name: "RSI 相对强弱",
    icon: "ri-scales-3-line",
    enabled: true,
    params: [
      { key: "rsi6", label: "RSI6", value: 6, min: 2, max: 100, step: 1 },
      { key: "rsi14", label: "RSI14", value: 14, min: 2, max: 100, step: 1 },
      { key: "rsi24", label: "RSI24", value: 24, min: 2, max: 100, step: 1 },
    ],
  },
  {
    key: "BOLL",
    name: "BOLL 布林带",
    icon: "ri-donut-chart-line",
    enabled: false,
    params: [
      { key: "bollPeriod", label: "周期", value: 20, min: 2, max: 100, step: 1 },
      { key: "bollDeviation", label: "标准差倍数", value: 2, min: 1, max: 5, step: 0.5 },
    ],
  },
  {
    key: "KDJ",
    name: "KDJ 随机指标",
    icon: "ri-stock-line",
    enabled: false,
    params: [
      { key: "kdjK", label: "K值周期", value: 9, min: 2, max: 50, step: 1 },
      { key: "kdjD", label: "D值周期", value: 3, min: 2, max: 20, step: 1 },
      { key: "kdjJ", label: "J值周期", value: 3, min: 2, max: 20, step: 1 },
    ],
  },
  {
    key: "WR",
    name: "WR 威廉指标",
    icon: "ri-water-flash-line",
    enabled: false,
    params: [
      { key: "wr10", label: "WR10", value: 10, min: 2, max: 100, step: 1 },
      { key: "wr6", label: "WR6", value: 6, min: 2, max: 100, step: 1 },
    ],
  },
  {
    key: "VOL",
    name: "VOL 成交量",
    icon: "ri-bar-chart-2-line",
    enabled: true,
    params: [
      { key: "volMa5", label: "VOL MA5", value: 5, min: 2, max: 60, step: 1 },
      { key: "volMa10", label: "VOL MA10", value: 10, min: 2, max: 60, step: 1 },
    ],
  },
];

export { defaultPresets };
export type { IndicatorPreset, IndicatorParam };

interface IndicatorPreferencesModalProps {
  open: boolean;
  onClose: () => void;
  presets: IndicatorPreset[];
  onSave: (presets: IndicatorPreset[]) => void;
}

export default function IndicatorPreferencesModal({ open, onClose, presets, onSave }: IndicatorPreferencesModalProps) {
  const [draft, setDraft] = useState<IndicatorPreset[]>(presets);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    setDraft(presets);
  }, [presets, open]);

  if (!open) return null;

  const toggleEnabled = (key: string) => {
    setDraft((prev) =>
      prev.map((ind) =>
        ind.key === key ? { ...ind, enabled: !ind.enabled } : ind
      )
    );
  };

  const updateParam = (indKey: string, paramKey: string, value: number) => {
    setDraft((prev) =>
      prev.map((ind) =>
        ind.key === indKey
          ? {
              ...ind,
              params: ind.params.map((p) =>
                p.key === paramKey ? { ...p, value: Math.min(p.max, Math.max(p.min, value)) } : p
              ),
            }
          : ind
      )
    );
  };

  const handleSave = () => {
    onSave(draft);
    onClose();
  };

  const handleReset = () => {
    setDraft(defaultPresets);
    setExpanded(null);
  };

  const enabledCount = draft.filter((ind) => ind.enabled).length;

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
          width: 480,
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
              <i className="ri-bar-chart-horizontal-line" style={{ fontSize: 16, color: "var(--accent-cyan)" }}></i>
            </div>
            <div>
              <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>指标偏好</span>
              <span style={{ fontSize: 10, color: "var(--text-muted)", marginLeft: 6 }}>
                已启用 {enabledCount}/{draft.length}
              </span>
            </div>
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
        <div style={{ padding: "10px 18px", display: "flex", flexDirection: "column", gap: 6 }}>

          {/* Quick info */}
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
            <div style={{ width: 16, height: 16, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <i className="ri-information-line" style={{ fontSize: 14, color: "var(--accent-cyan)" }}></i>
            </div>
            <span style={{ color: "var(--text-secondary)" }}>
              开启指标后可在图表区域叠加显示。点击指标展开可调整各参数值，修改立即生效。
            </span>
          </div>

          {/* Indicator list */}
          {draft.map((indicator) => {
            const isOpen = expanded === indicator.key;
            return (
              <div
                key={indicator.key}
                style={{
                  border: indicator.enabled ? "1px solid var(--accent-cyan)" : "1px solid var(--border)",
                  borderRadius: 6,
                  overflow: "hidden",
                  transition: "border-color 0.15s",
                  background: indicator.enabled ? "var(--accent-cyan-dim)" : "transparent",
                }}
              >
                {/* Indicator header row */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "8px 12px",
                    cursor: "pointer",
                    userSelect: "none",
                  }}
                  onClick={() => setExpanded(isOpen ? null : indicator.key)}
                  onMouseEnter={(e) => {
                    if (!indicator.enabled) {
                      (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!indicator.enabled) {
                      (e.currentTarget as HTMLElement).style.background = "transparent";
                    }
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {/* Enable toggle */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleEnabled(indicator.key);
                      }}
                      style={{
                        width: 32,
                        height: 18,
                        borderRadius: 9,
                        border: "none",
                        background: indicator.enabled ? "var(--accent-cyan)" : "var(--border)",
                        cursor: "pointer",
                        position: "relative",
                        transition: "background 0.2s",
                        padding: 0,
                        flexShrink: 0,
                      }}
                    >
                      <div
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: "50%",
                          background: "var(--card-bg)",
                          position: "absolute",
                          top: 2,
                          left: indicator.enabled ? 16 : 2,
                          transition: "left 0.2s",
                          boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
                        }}
                      />
                    </button>

                    {/* Icon + Name */}
                    <div style={{ width: 16, height: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <i
                        className={indicator.icon}
                        style={{
                          fontSize: 14,
                          color: indicator.enabled ? "var(--accent-cyan)" : "var(--text-muted)",
                          transition: "color 0.15s",
                        }}
                      ></i>
                    </div>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: indicator.enabled ? 600 : 400,
                        color: indicator.enabled ? "var(--accent-cyan)" : "var(--text-secondary)",
                        transition: "color 0.15s",
                      }}
                    >
                      {indicator.name}
                    </span>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    {/* Parameter preview */}
                    {indicator.enabled && (
                      <span
                        style={{
                          fontSize: 9,
                          color: "var(--text-muted)",
                          fontFamily: "var(--font-mono)",
                          background: "var(--panel-bg)",
                          padding: "1px 6px",
                          borderRadius: 3,
                        }}
                      >
                        {indicator.params.map((p) => p.value).join(" / ")}
                      </span>
                    )}
                    {/* Expand chevron */}
                    <div style={{ width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <i
                        className="ri-arrow-down-s-line"
                        style={{
                          fontSize: 12,
                          color: "var(--text-muted)",
                          transition: "transform 0.2s",
                          transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                        }}
                      ></i>
                    </div>
                  </div>
                </div>

                {/* Expanded params area */}
                {isOpen && (
                  <div
                    className="animate-slide-down"
                    style={{
                      borderTop: "1px solid var(--border-subtle)",
                      padding: "10px 12px 10px 48px",
                      background: "var(--panel-bg)",
                    }}
                  >
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {indicator.params.map((param) => (
                        <div key={param.key} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span
                            style={{
                              fontSize: 11,
                              color: "var(--text-secondary)",
                              fontFamily: "var(--font-mono)",
                              width: 70,
                              flexShrink: 0,
                            }}
                          >
                            {param.label}
                          </span>
                          <input
                            type="range"
                            min={param.min}
                            max={param.max}
                            step={param.step}
                            value={param.value}
                            onChange={(e) => updateParam(indicator.key, param.key, parseFloat(e.target.value))}
                            style={{
                              flex: 1,
                              height: 4,
                              accentColor: "var(--accent-cyan)",
                              cursor: "pointer",
                            }}
                          />
                          <input
                            type="number"
                            min={param.min}
                            max={param.max}
                            step={param.step}
                            value={param.value}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              if (!isNaN(v)) updateParam(indicator.key, param.key, v);
                            }}
                            style={{
                              width: 52,
                              height: 24,
                              fontSize: 11,
                              fontFamily: "var(--font-mono)",
                              textAlign: "center",
                              background: "var(--card-bg)",
                              border: "1px solid var(--border)",
                              borderRadius: 3,
                              color: "var(--text-primary)",
                              outline: "none",
                              flexShrink: 0,
                            }}
                            onFocus={(e) => (e.target as HTMLInputElement).select()}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "12px 18px",
            borderTop: "1px solid var(--border-subtle)",
            marginTop: 4,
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
            恢复默认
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
              应用
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}