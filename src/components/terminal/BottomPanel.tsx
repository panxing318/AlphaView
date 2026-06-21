import { useState, useRef, useEffect } from "react";
import { newsItems, indicatorExplanations } from "@/mocks/terminalData";

// Merge in KDJ and WR explanations that aren't in the mock data yet
const allExplanations = [
  ...indicatorExplanations,
  { name: "KDJ", full: "Stochastic", desc: "随机指标，K线为快线、D线为慢线、J线为拐点信号，用于超买超卖和转折判断" },
  { name: "WR", full: "Williams %R", desc: "威廉指标，衡量收盘价在近期价格区间中的位置，-80以下超卖、-20以上超买" },
];

const bottomTabs = [
  { key: "news", label: "行情快讯" },
  { key: "indicators", label: "指标解释" },
  { key: "funds", label: "资金观察" },
  { key: "logs", label: "操作日志" },
];

export default function BottomPanel() {
  const [activeTab, setActiveTab] = useState("news");
  const [animKey, setAnimKey] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  const switchTab = (key: string) => {
    if (key !== activeTab) {
      setActiveTab(key);
      setAnimKey((prev) => prev + 1);
    }
  };

  return (
    <div
      style={{
        height: 145,
        minHeight: 145,
        background: "var(--panel-bg)",
        borderTop: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
        overflow: "hidden",
      }}
    >
      {/* Tabs */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: "0 8px",
          borderBottom: "1px solid var(--border-subtle)",
          height: 26,
          gap: 1,
          flexShrink: 0,
        }}
      >
        {bottomTabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => switchTab(tab.key)}
              className="timeframe-btn"
              style={{
                background: isActive ? "var(--surface-hover)" : "transparent",
                color: isActive ? "var(--text-primary)" : "var(--text-muted)",
                position: "relative",
              }}
            >
              {tab.label}
              {isActive && (
                <div
                  style={{
                    position: "absolute",
                    bottom: -3,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: "60%",
                    height: 2,
                    background: "var(--accent-cyan)",
                    borderRadius: 1,
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div ref={contentRef} style={{ flex: 1, overflow: "auto", padding: "4px 8px" }} key={animKey} className="tab-content-enter">
        {activeTab === "news" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 16px" }}>
            {newsItems.map((item, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: 6,
                  alignItems: "flex-start",
                  padding: "2px 0",
                  animation: `fade-in-up 0.18s ease-out ${i * 0.03}s both`,
                }}
              >
                <span
                  style={{
                    fontSize: 10,
                    color: "var(--accent-blue)",
                    fontFamily: "var(--font-mono)",
                    flexShrink: 0,
                    minWidth: 34,
                  }}
                >
                  {item.time}
                </span>
                <span style={{ fontSize: 10, color: "var(--text-secondary)", lineHeight: 1.45, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {item.content}
                </span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "indicators" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
            {allExplanations.map((ind, i) => (
              <div
                key={ind.name}
                style={{
                  background: "var(--card-bg)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: 3,
                  padding: "6px 8px",
                  animation: `fade-in-up 0.18s ease-out ${i * 0.04}s both`,
                  transition: "border-color 0.12s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--border-subtle)";
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 2 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-mono)" }}>
                    {ind.name}
                  </span>
                  <span style={{ fontSize: 9, color: "var(--text-muted)" }}>
                    {ind.full}
                  </span>
                </div>
                <p style={{ fontSize: 10, color: "var(--text-secondary)", lineHeight: 1.45, margin: 0 }}>
                  {ind.desc}
                </p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "funds" && (
          <div style={{ display: "flex", gap: 16, alignItems: "center", height: "100%" }}>
            {[
              { label: "主力净流入", value: "+2.85亿", color: "var(--up-color)" },
              { label: "散户净流入", value: "-1.12亿", color: "var(--down-color)" },
              { label: "北向资金", value: "+12.5亿", color: "var(--up-color)" },
              { label: "融资余额", value: "45.2亿", color: "var(--text-secondary)" },
            ].map((item, i) => (
              <div key={i} style={{ flex: 1, animation: `fade-in-up 0.2s ease-out ${i * 0.06}s both` }}>
                <div style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 1 }}>{item.label}</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: item.color, fontFamily: "var(--font-mono)" }}>
                  {item.value}
                </div>
              </div>
            ))}
            <div
              style={{
                flex: 2, height: 45, background: "var(--card-bg)", borderRadius: 3,
                border: "1px solid var(--border-subtle)", display: "flex", alignItems: "center", justifyContent: "center",
                animation: "fade-in-up 0.2s ease-out 0.2s both",
              }}
            >
              <span style={{ fontSize: 10, color: "var(--text-muted)" }}>资金流向图表</span>
            </div>
          </div>
        )}

        {activeTab === "logs" && (
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            {[
              { time: "15:00:00", action: "切换周期: 日线" },
              { time: "14:58:32", action: "添加预警: 突破 3.95" },
              { time: "14:42:15", action: "AI分析已更新" },
              { time: "11:28:07", action: "切换指标: MACD" },
              { time: "09:45:22", action: "查看标的: 沪深300ETF" },
            ].map((log, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: 6,
                  alignItems: "center",
                  fontSize: 10,
                  whiteSpace: "nowrap",
                  animation: `fade-in-up 0.16s ease-out ${i * 0.05}s both`,
                }}
              >
                <span style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                  {log.time}
                </span>
                <span style={{ color: "var(--text-secondary)" }}>
                  {log.action}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}