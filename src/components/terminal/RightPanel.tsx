import { useState } from "react";
import { aiAnalysis, type WatchlistItem, type Candlestick } from "@/mocks/terminalData";
import type { AlertRule } from "@/hooks/useWatchlist";
import type { AnalysisData } from "@/hooks/useMarketAnalysis";

interface RightPanelProps {
  selectedSymbol: WatchlistItem | null;
  onToast?: (msg: string, type?: "success" | "info") => void;
  alerts: AlertRule[];
  onToggleAlert: (id: number, enabled: boolean) => Promise<void>;
  onAddAlert: (label: string, conditionText: string, symbolCode: string) => Promise<void>;
  replayCandle?: Candlestick | null;
  analysisData?: AnalysisData | null;
  analysisLoading?: boolean;
}

export default function RightPanel({ selectedSymbol, onToast, alerts, onToggleAlert, onAddAlert, replayCandle, analysisData, analysisLoading }: RightPanelProps) {
  const [showCreateAlert, setShowCreateAlert] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [newAlertLabel, setNewAlertLabel] = useState("");
  const [newAlertCondition, setNewAlertCondition] = useState("价格向上突破");
  const [newAlertValue, setNewAlertValue] = useState("3.95");
  const [adding, setAdding] = useState(false);

  const toggleAlert = async (id: number) => {
    const alert = alerts.find((a) => a.id === id);
    if (!alert) return;
    setTogglingId(id);
    const newEnabled = !alert.enabled;
    try {
      await onToggleAlert(id, newEnabled);
    } catch {
      // silently fail
    }
    setTimeout(() => setTogglingId(null), 200);
  };

  const handleCreateAlert = async () => {
    if (!newAlertLabel.trim()) return;
    setAdding(true);
    const conditionText = newAlertCondition === "价格向上突破" || newAlertCondition === "价格向下突破"
      ? `${newAlertCondition} ${newAlertValue}`
      : newAlertCondition;
    try {
      await onAddAlert(newAlertLabel.trim(), conditionText, symbol.code);
      setShowCreateAlert(false);
      setNewAlertLabel("");
      onToast?.("预警规则已创建", "success");
    } catch {
      // silently fail
    } finally {
      setAdding(false);
    }
  };

  const symbol = selectedSymbol || { code: "510300", name: "沪深300ETF", price: 3.842 };
  const analysis = analysisData || aiAnalysis;
  const sr = analysis.supportResistance;
  const range = sr.resistance - sr.support;
  const posPct = ((sr.current - sr.support) / range) * 100;

  return (
    <div
      style={{
        width: 280,
        minWidth: 280,
        background: "var(--panel-bg)",
        borderLeft: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        overflow: "auto",
        flexShrink: 0,
      }}
    >
      {/* ═══ HEADER ═══ */}
      <div
        style={{
          padding: "6px 10px",
          borderBottom: "1px solid var(--border-subtle)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 3, height: 16, background: "var(--accent-cyan)", borderRadius: 1.5 }} />
          <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-primary)", letterSpacing: 0.3 }}>
            投研引擎
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ fontSize: 9, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
            {analysis.updateTime.slice(11, 16)}
          </span>
          <span
            style={{
              fontSize: 9,
              color: "var(--accent-cyan)",
              background: "var(--accent-cyan-dim)",
              padding: "1px 5px",
              borderRadius: 2,
              fontFamily: "var(--font-mono)",
              fontWeight: 500,
            }}
          >
            {symbol.code}
          </span>
        </div>
      </div>

      {/* ═══ REPLAY OVERLAY ═══ */}
      {replayCandle && (
        <div
          className="animate-slide-down"
          style={{
            padding: "8px 10px",
            borderBottom: "1px solid var(--border-subtle)",
            background: "rgba(240,136,62,0.06)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
            <div style={{ width: 10, height: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="ri-sparkling-line" style={{ fontSize: 10, color: "#F0883E" }}></i>
            </div>
            <span style={{ fontSize: 9, fontWeight: 700, color: "#F0883E", textTransform: "uppercase", letterSpacing: 0.8 }}>
              复盘模式
            </span>
            <span style={{ fontSize: 10, color: "var(--text-primary)", fontFamily: "var(--font-mono)", marginLeft: "auto" }}>
              {replayCandle.date}
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 4 }}>
            {[
              { label: "开盘", value: replayCandle.open.toFixed(3), color: "var(--text-primary)" },
              { label: "最高", value: replayCandle.high.toFixed(3), color: "#F85149" },
              { label: "最低", value: replayCandle.low.toFixed(3), color: "#3FB950" },
              { label: "收盘", value: replayCandle.close.toFixed(3), color: replayCandle.close >= replayCandle.open ? "#F85149" : "#3FB950" },
              { label: "涨跌", value: `${replayCandle.close >= replayCandle.open ? "+" : ""}${(replayCandle.close - replayCandle.open).toFixed(3)}`, color: replayCandle.close >= replayCandle.open ? "#F85149" : "#3FB950" },
              { label: "成交量", value: `${(replayCandle.volume / 100000000).toFixed(2)}亿`, color: "var(--text-secondary)" },
            ].map((item) => (
              <div key={item.label} style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <span style={{ fontSize: 8, color: "var(--text-muted)" }}>{item.label}</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: item.color, fontFamily: "var(--font-mono)" }}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══ AI SUMMARY ═══ */}
      <div style={{ padding: "7px 10px", borderBottom: "1px solid var(--border-subtle)" }}>
        <div
          style={{
            background: "var(--card-bg)",
            borderRadius: 3,
            border: "1px solid var(--border-subtle)",
            borderLeft: "3px solid var(--accent-cyan)",
            padding: "9px 10px",
            position: "relative",
          }}
        >
          <div
            style={{
              fontSize: 9,
              fontWeight: 600,
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: 0.8,
              marginBottom: 5,
            }}
          >
            技术研判摘要
          </div>
          <p style={{ fontSize: 10.5, color: "var(--text-secondary)", lineHeight: 1.7, margin: 0 }}>
            {analysis.summary}
          </p>
        </div>
      </div>

      {/* ═══ TREND SCORES ═══ */}
      <div style={{ padding: "7px 10px", borderBottom: "1px solid var(--border-subtle)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          {/* Radial Gauge */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
            <svg width="58" height="58" viewBox="0 0 58 58">
              {/* Background ring */}
              <circle cx="29" cy="29" r="23" fill="none" stroke="var(--border-subtle)" strokeWidth={4} />
              {/* Score ring */}
              <circle
                cx="29" cy="29" r="23"
                fill="none"
                stroke="var(--accent-cyan)"
                strokeWidth={4}
                strokeDasharray={`${(analysis.scores.overall / 100) * 144.5} 144.5`}
                strokeLinecap="round"
                transform="rotate(-90 29 29)"
              />
              {/* Inner circle */}
              <circle cx="29" cy="29" r="16" fill="var(--card-bg)" />
            </svg>
            <div style={{ position: "absolute", marginTop: 14, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span style={{ fontSize: 17, fontWeight: 700, color: "var(--accent-cyan)", fontFamily: "var(--font-mono)", lineHeight: 1 }}>
                {analysis.scores.overall}
              </span>
              <span style={{ fontSize: 7.5, color: "var(--text-muted)", lineHeight: 1, marginTop: 1 }}>综合评分</span>
            </div>
          </div>

          {/* Score Bars */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 5, minWidth: 0, paddingTop: 2 }}>
            <div style={{ fontSize: 9, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: -2 }}>
              多周期趋势评估
            </div>
            {Object.entries(analysis.scores)
              .filter(([k]) => k !== "overall")
              .map(([key, val]) => {
                const barColor =
                  val.score >= 70 ? "var(--accent-cyan)" : val.score >= 50 ? "var(--warning)" : "var(--text-muted)";
                return (
                  <div key={key} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <span style={{ fontSize: 9.5, color: "var(--text-secondary)", width: 48, flexShrink: 0, textAlign: "right" }}>
                      {val.label}
                    </span>
                    <div style={{ flex: 1, height: 3.5, background: "var(--border-subtle)", borderRadius: 2, overflow: "hidden" }}>
                      <div
                        style={{
                          height: "100%",
                          width: `${val.score}%`,
                          background: barColor,
                          borderRadius: 2,
                          transition: "width 0.3s",
                        }}
                      />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 3, width: 52, flexShrink: 0 }}>
                      <span style={{ fontSize: 10, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)", width: 22, textAlign: "right" }}>
                        {val.score}
                      </span>
                      <span style={{ fontSize: 9, color: barColor, fontWeight: 500, width: 30, textAlign: "left" }}>
                        {val.value}
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* ═══ TECHNICAL SIGNALS ═══ */}
      <div style={{ padding: "7px 10px", borderBottom: "1px solid var(--border-subtle)" }}>
        <div style={{ fontSize: 9, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 5 }}>
          技术信号监测
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          {analysis.signals.map((signal) => {
            const bgColor =
              signal.type === "positive" ? "var(--up-bg)" : "var(--warning-bg)";
            const textColor =
              signal.type === "positive" ? "var(--up-color)" : "var(--warning)";
            const dotColor =
              signal.type === "positive" ? "var(--up-color)" : "var(--warning)";
            return (
              <div
                key={signal.label}
                title={signal.desc}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 3,
                  padding: "2px 7px",
                  fontSize: 10,
                  borderRadius: 2,
                  fontWeight: 500,
                  background: bgColor,
                  color: textColor,
                  border: `1px solid ${signal.type === "positive" ? "rgba(248,81,73,0.2)" : "rgba(240,136,62,0.2)"}`,
                  cursor: "default",
                  whiteSpace: "nowrap",
                  transition: "transform 0.12s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.transform = "scale(1.04)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.transform = "scale(1)";
                }}
              >
                <span style={{ width: 4, height: 4, borderRadius: "50%", background: dotColor, flexShrink: 0 }} />
                {signal.label}
              </div>
            );
          })}
        </div>
      </div>

      {/* ═══ SUPPORT / RESISTANCE ═══ */}
      <div style={{ padding: "7px 10px", borderBottom: "1px solid var(--border-subtle)" }}>
        <div style={{ fontSize: 9, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 }}>
          支撑 · 压力研判
        </div>

        {/* Visual bar */}
        <div style={{ position: "relative", height: 28, marginBottom: 2 }}>
          {/* Bar background */}
          <div
            style={{
              position: "absolute",
              left: 0, right: 0, top: 10, height: 8,
              borderRadius: 4,
              background: `linear-gradient(to right, rgba(63,185,80,0.3), rgba(63,185,80,0.08) ${posPct - 5}%, rgba(248,81,73,0.08) ${posPct + 5}%, rgba(248,81,73,0.3))`,
            }}
          />
          {/* Current position marker */}
          <div
            style={{
              position: "absolute",
              left: `${Math.max(3, Math.min(97, posPct))}%`,
              top: 3,
              transform: "translateX(-50%)",
              transition: "left 0.4s ease-out",
            }}
          >
            <div
              style={{
                width: 8,
                height: 22,
                background: "var(--text-primary)",
                borderRadius: 2,
                boxShadow: "0 0 4px rgba(230,237,243,0.3)",
              }}
            />
          </div>
        </div>

        {/* Price labels */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginTop: 0 }}>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--down-color)", fontFamily: "var(--font-mono)", lineHeight: 1 }}>
              {sr.support.toFixed(3)}
            </div>
            <div style={{ fontSize: 8, color: "var(--text-muted)", marginTop: 1 }}>
              {sr.supportLabel}
            </div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-mono)", lineHeight: 1 }}>
              {sr.current.toFixed(3)}
            </div>
            <div style={{ fontSize: 8, color: "var(--text-muted)", marginTop: 1 }}>
              当前价
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--up-color)", fontFamily: "var(--font-mono)", lineHeight: 1 }}>
              {sr.resistance.toFixed(3)}
            </div>
            <div style={{ fontSize: 8, color: "var(--text-muted)", marginTop: 1 }}>
              {sr.resistanceLabel}
            </div>
          </div>
        </div>

        {/* Distance info */}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 9, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
          <span>距支撑 {(sr.current - sr.support).toFixed(3)} ({(sr.current - sr.support) / sr.current * 100 > 0 ? "+" : ""}{((sr.current - sr.support) / sr.current * 100).toFixed(1)}%)</span>
          <span>距压力 {(sr.resistance - sr.current).toFixed(3)} ({((sr.resistance - sr.current) / sr.current * 100).toFixed(1)}%)</span>
        </div>
      </div>

      {/* ═══ CAPITAL FLOW ═══ */}
      <div style={{ padding: "6px 10px", borderBottom: "1px solid var(--border-subtle)" }}>
        <div style={{ fontSize: 9, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>
          资金流向
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1, height: 48, position: "relative" }}>
            <FundFlowMiniChart />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2, justifyContent: "center", minWidth: 66 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span style={{ fontSize: 8.5, color: "var(--text-muted)" }}>主力</span>
              <span style={{ fontSize: 10.5, fontWeight: 700, color: "var(--up-color)", fontFamily: "var(--font-mono)" }}>+2.85亿</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span style={{ fontSize: 8.5, color: "var(--text-muted)" }}>散户</span>
              <span style={{ fontSize: 10.5, fontWeight: 700, color: "var(--down-color)", fontFamily: "var(--font-mono)" }}>-1.12亿</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span style={{ fontSize: 8.5, color: "var(--text-muted)" }}>北向</span>
              <span style={{ fontSize: 10.5, fontWeight: 700, color: "var(--up-color)", fontFamily: "var(--font-mono)" }}>+12.5亿</span>
            </div>
          </div>
        </div>
      </div>

      {/* ═══ RISK WARNING ═══ */}
      <div style={{ padding: "7px 10px", borderBottom: "1px solid var(--border-subtle)" }}>
        <div
          style={{
            background: "rgba(240,136,62,0.06)",
            border: "1px solid rgba(240,136,62,0.15)",
            borderRadius: 3,
            padding: "7px 9px",
            display: "flex",
            gap: 6,
          }}
        >
          <div style={{ width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
            <i className="ri-error-warning-line" style={{ fontSize: 11, color: "var(--warning)" }}></i>
          </div>
          <div>
            <div style={{ fontSize: 9, fontWeight: 600, color: "var(--warning)", marginBottom: 3, textTransform: "uppercase", letterSpacing: 0.5 }}>
              风险声明
            </div>
            <p style={{ fontSize: 10, color: "var(--text-muted)", lineHeight: 1.55, margin: 0 }}>
              {analysis.riskWarning}
            </p>
          </div>
        </div>
      </div>

      {/* ═══ ALERT RULES ═══ */}
      <div style={{ padding: "7px 10px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 5 }}>
          <div style={{ fontSize: 9, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5 }}>
            盯盘预警
          </div>
          <button
            onClick={() => setShowCreateAlert(true)}
            style={{
              padding: "1px 6px",
              fontSize: 9,
              borderRadius: 2,
              border: "1px solid var(--border)",
              background: "var(--card-bg)",
              color: "var(--text-muted)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 2,
              whiteSpace: "nowrap",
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
            <div style={{ width: 8, height: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="ri-add-line" style={{ fontSize: 8 }}></i>
            </div>
            新建
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {alerts.map((alert) => (
            <div
              key={alert.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "3px 6px",
                background: "var(--card-bg)",
                borderRadius: 2,
                border: `1px solid ${alert.enabled ? "var(--border-subtle)" : "transparent"}`,
                opacity: alert.enabled ? 1 : 0.5,
                transition: "all 0.15s",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 5, minWidth: 0 }}>
                <div
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    background: alert.enabled ? "var(--accent-cyan)" : "var(--border)",
                    flexShrink: 0,
                    transition: "background 0.15s",
                  }}
                />
                <div>
                  <span style={{ fontSize: 10, color: alert.enabled ? "var(--text-secondary)" : "var(--text-muted)", whiteSpace: "nowrap" }}>
                    {alert.label}
                  </span>
                  <div style={{ fontSize: 8, color: "var(--text-muted)", marginTop: 0, whiteSpace: "nowrap" }}>
                    {alert.condition_text}
                  </div>
                </div>
              </div>
              <button
                onClick={() => toggleAlert(alert.id)}
                style={{
                  width: 24,
                  height: 13,
                  borderRadius: 6.5,
                  border: "none",
                  background: alert.enabled ? "var(--accent-cyan)" : "var(--border)",
                  cursor: "pointer",
                  position: "relative",
                  flexShrink: 0,
                  padding: 0,
                  transition: "background 0.15s",
                }}
              >
                <div
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: "50%",
                    background: "var(--panel-bg)",
                    position: "absolute",
                    top: 2,
                    left: alert.enabled ? 13 : 2,
                    transition: "left 0.18s cubic-bezier(0.34, 1.56, 0.64, 1)",
                    boxShadow: togglingId === alert.id ? "0 0 6px rgba(57,208,216,0.5)" : "0 1px 2px rgba(0,0,0,0.3)",
                  }}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ═══ CREATE ALERT MODAL ═══ */}
      {showCreateAlert && (
        <div
          className="animate-fade-in"
          style={{
            position: "fixed",
            top: 0, left: 0, right: 0, bottom: 0,
            background: "rgba(0,0,0,0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => setShowCreateAlert(false)}
        >
          <div
            className="animate-scale-pulse"
            style={{
              background: "var(--card-bg)",
              border: "1px solid var(--border)",
              borderRadius: 4,
              padding: 16,
              width: 290,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <i className="ri-alarm-warning-line" style={{ fontSize: 12, color: "var(--accent-cyan)" }}></i>
                </div>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>创建盯盘预警</span>
              </div>
              <button
                onClick={() => setShowCreateAlert(false)}
                style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: 14, padding: 0 }}
              >
                <i className="ri-close-line"></i>
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div>
                <label style={{ fontSize: 9.5, color: "var(--text-muted)", marginBottom: 3, display: "block", fontWeight: 500 }}>
                  预警名称
                </label>
                <input
                  type="text"
                  value={newAlertLabel}
                  onChange={(e) => setNewAlertLabel(e.target.value)}
                  placeholder="例如：突破压力位提醒"
                  style={{
                    width: "100%",
                    padding: "6px 8px",
                    fontSize: 11,
                    background: "var(--panel-bg)",
                    border: "1px solid var(--border)",
                    color: "var(--text-primary)",
                    borderRadius: 3,
                    outline: "none",
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 9.5, color: "var(--text-muted)", marginBottom: 3, display: "block", fontWeight: 500 }}>
                  预警标的
                </label>
                <div style={{
                  padding: "6px 8px", fontSize: 11, background: "var(--panel-bg)",
                  border: "1px solid var(--border)", color: "var(--text-secondary)", borderRadius: 3,
                  fontFamily: "var(--font-mono)",
                }}>
                  {symbol.code} {symbol.name}
                </div>
              </div>
              <div>
                <label style={{ fontSize: 9.5, color: "var(--text-muted)", marginBottom: 3, display: "block", fontWeight: 500 }}>
                  触发条件
                </label>
                <select
                  value={newAlertCondition}
                  onChange={(e) => setNewAlertCondition(e.target.value)}
                  style={{ width: "100%", padding: "6px 8px", fontSize: 11, background: "var(--panel-bg)", border: "1px solid var(--border)", color: "var(--text-primary)", borderRadius: 3, outline: "none", cursor: "pointer" }}
                >
                  <option>价格向上突破</option>
                  <option>价格向下突破</option>
                  <option>RSI 超过阈值</option>
                  <option>RSI 跌破阈值</option>
                  <option>成交量异常放大</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 9.5, color: "var(--text-muted)", marginBottom: 3, display: "block", fontWeight: 500 }}>
                  目标值
                </label>
                <input
                  type="text"
                  value={newAlertValue}
                  onChange={(e) => setNewAlertValue(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "6px 8px",
                    fontSize: 11,
                    background: "var(--panel-bg)",
                    border: "1px solid var(--border)",
                    color: "var(--text-primary)",
                    borderRadius: 3,
                    outline: "none",
                    fontFamily: "var(--font-mono)",
                  }}
                />
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 2 }}>
                <button
                  onClick={() => { setShowCreateAlert(false); setNewAlertLabel(""); }}
                  style={{ flex: 1, padding: "6px", fontSize: 11, borderRadius: 3, border: "1px solid var(--border)", background: "var(--panel-bg)", color: "var(--text-secondary)", cursor: "pointer", whiteSpace: "nowrap" }}
                >
                  取消
                </button>
                <button
                  onClick={handleCreateAlert}
                  disabled={adding || !newAlertLabel.trim()}
                  style={{ flex: 1, padding: "6px", fontSize: 11, borderRadius: 3, border: "none", background: adding || !newAlertLabel.trim() ? "var(--border)" : "var(--accent-cyan)", color: "var(--accent-cyan-contrast)", cursor: adding || !newAlertLabel.trim() ? "not-allowed" : "pointer", fontWeight: 600, letterSpacing: 0.3, whiteSpace: "nowrap" }}
                >
                  {adding ? "创建中..." : "创建预警"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   FUND FLOW MINI CHART
   ═══════════════════════════════════════════ */
function FundFlowMiniChart() {
  const data = [30, 32, 35, 28, 25, 30, 38, 42, 40, 45, 48, 52, 55, 50, 48, 55, 60, 58, 62, 65];
  const maxVal = Math.max(...data);
  const CHART_W = 120;
  const CHART_H = 100;

  return (
    <svg style={{ width: "100%", height: "100%", display: "block" }} viewBox={`0 0 ${CHART_W} ${CHART_H}`} preserveAspectRatio="none">
      {/* Grid */}
      <line x1={0} y1={CHART_H / 2} x2={CHART_W} y2={CHART_H / 2} stroke="var(--border-subtle)" strokeWidth={0.25} />
      <line x1={0} y1={CHART_H * 0.75} x2={CHART_W} y2={CHART_H * 0.75} stroke="var(--border-subtle)" strokeWidth={0.15} />

      {/* Area fill */}
      <polygon
        fill="rgba(248,81,73,0.10)"
        points={data.map((v, i) => `${i * (CHART_W / (data.length - 1))},${CHART_H - (v / maxVal) * CHART_H}`).join(" ") + ` ${CHART_W},${CHART_H} 0,${CHART_H}`}
      />

      {/* Line */}
      <polyline
        fill="none"
        stroke="var(--up-color)"
        strokeWidth={0.7}
        points={data.map((v, i) => `${i * (CHART_W / (data.length - 1))},${CHART_H - (v / maxVal) * CHART_H}`).join(" ")}
      />

      {/* Top label */}
      <text x={CHART_W - 1} y={5} fill="var(--text-muted)" fontSize={3.5} textAnchor="end" fontFamily="var(--font-mono)">+{maxVal}</text>
      <text x={CHART_W - 1} y={CHART_H - 1} fill="var(--text-muted)" fontSize={3.5} textAnchor="end" fontFamily="var(--font-mono)">0</text>
    </svg>
  );
}