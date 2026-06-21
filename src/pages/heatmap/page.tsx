import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import TopNav from "@/components/terminal/TopNav";

// ── 行业板块数据 ──
const INDUSTRY_SECTORS = [
  { name: "半导体", change: 5.82, leading: "寒武纪", leadingCode: "688256" },
  { name: "软件开发", change: 3.45, leading: "科大讯飞", leadingCode: "002230" },
  { name: "医疗器械", change: 3.20, leading: "稳健医疗", leadingCode: "300888" },
  { name: "新能源", change: 2.88, leading: "宁德时代", leadingCode: "300750" },
  { name: "消费电子", change: 2.15, leading: "立讯精密", leadingCode: "002475" },
  { name: "军工", change: 1.92, leading: "中航沈飞", leadingCode: "600760" },
  { name: "汽车零部件", change: 1.56, leading: "华域汽车", leadingCode: "600741" },
  { name: "光伏设备", change: 1.38, leading: "隆基绿能", leadingCode: "601012" },
  { name: "白酒", change: -1.82, leading: "贵州茅台", leadingCode: "600519" },
  { name: "医药商业", change: -0.95, leading: "药明康德", leadingCode: "603259" },
  { name: "银行", change: -0.62, leading: "招商银行", leadingCode: "600036" },
  { name: "保险", change: -0.48, leading: "中国平安", leadingCode: "601318" },
];

// ── 概念板块数据 ──
const CONCEPT_SECTORS = [
  { name: "AI 算力", change: 8.35, leading: "寒武纪", leadingCode: "688256" },
  { name: "先进封装", change: 6.72, leading: "中芯国际", leadingCode: "688981" },
  { name: "智能驾驶", change: 4.58, leading: "德赛西威", leadingCode: "002920" },
  { name: "数据要素", change: 4.12, leading: "拓尔思", leadingCode: "300229" },
  { name: "机器视觉", change: 3.85, leading: "海康威视", leadingCode: "002415" },
  { name: "工业母机", change: 3.20, leading: "华中数控", leadingCode: "300161" },
  { name: "光刻机", change: 2.95, leading: "张江高科", leadingCode: "600895" },
  { name: "低空经济", change: 2.68, leading: "中信海直", leadingCode: "000099" },
  { name: "量子计算", change: 2.15, leading: "国盾量子", leadingCode: "688027" },
  { name: "合成生物", change: 1.82, leading: "凯赛生物", leadingCode: "688065" },
  { name: "白酒概念", change: -1.65, leading: "贵州茅台", leadingCode: "600519" },
  { name: "预制菜", change: -0.88, leading: "安井食品", leadingCode: "603345" },
];

interface TreemapItem {
  name: string;
  change: number;
  leading: string;
  leadingCode: string;
}

interface LayoutItem extends TreemapItem {
  x: number;
  y: number;
  w: number;
  h: number;
}

function computeTreemap(items: TreemapItem[], containerW: number, containerH: number): LayoutItem[] {
  if (items.length === 0 || containerW <= 0 || containerH <= 0) return [];
  const weights = items.map((i) => Math.abs(i.change) + 0.5);
  const totalWeight = weights.reduce((s, w) => s + w, 0);
  const totalArea = containerW * containerH;
  const sorted = items.map((item, idx) => ({ ...item, weight: weights[idx] })).sort((a, b) => b.weight - a.weight);

  const result: LayoutItem[] = [];
  let cy = 0;
  let i = 0;

  while (i < sorted.length) {
    let rowItems = 1;
    let bestAspect = Infinity;

    const remainingW = containerW;
    for (let r = 1; i + r <= sorted.length; r++) {
      const rowWeight = sorted.slice(i, i + r).reduce((s, it) => s + it.weight, 0);
      const rowH = (rowWeight / totalWeight) * totalArea / remainingW;
      const avgW = remainingW / r;
      const aspect = Math.max(rowH / avgW, avgW / rowH);
      if (aspect < bestAspect) {
        bestAspect = aspect;
        rowItems = r;
      } else if (r > 3) {
        break;
      }
    }

    const rowWeight = sorted.slice(i, i + rowItems).reduce((s, it) => s + it.weight, 0);
    const rowH = (rowWeight / totalWeight) * totalArea / remainingW;
    let cx = 0;

    for (let j = 0; j < rowItems; j++) {
      const ratio = sorted[i + j].weight / rowWeight;
      const itemW = ratio * remainingW;
      result.push({
        name: sorted[i + j].name,
        change: sorted[i + j].change,
        leading: sorted[i + j].leading,
        leadingCode: sorted[i + j].leadingCode,
        x: cx,
        y: cy,
        w: itemW,
        h: rowH,
      });
      cx += itemW;
    }

    cy += rowH;
    i += rowItems;
  }

  return result;
}

function changeColor(change: number): { bg: string; text: string; border: string } {
  if (change >= 5) return { bg: "rgba(63,185,80,0.55)", text: "#fff", border: "rgba(63,185,80,0.8)" };
  if (change >= 3) return { bg: "rgba(63,185,80,0.42)", text: "#fff", border: "rgba(63,185,80,0.6)" };
  if (change >= 1) return { bg: "rgba(63,185,80,0.28)", text: "#3FB950", border: "rgba(63,185,80,0.4)" };
  if (change >= 0) return { bg: "rgba(63,185,80,0.15)", text: "#3FB950", border: "rgba(63,185,80,0.25)" };
  if (change >= -1) return { bg: "rgba(248,81,73,0.15)", text: "#F85149", border: "rgba(248,81,73,0.25)" };
  if (change >= -2) return { bg: "rgba(248,81,73,0.28)", text: "#F85149", border: "rgba(248,81,73,0.4)" };
  return { bg: "rgba(248,81,73,0.42)", text: "#fff", border: "rgba(248,81,73,0.6)" };
}

function TreemapChart({ items, title, containerW, containerH }: { items: TreemapItem[]; title: string; containerW: number; containerH: number }) {
  const layout = useMemo(() => computeTreemap(items, containerW, containerH), [items, containerW, containerH]);
  const maxAbs = Math.max(...items.map((i) => Math.abs(i.change)), 1);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
      <div style={{
        padding: "6px 12px", borderBottom: "1px solid var(--border-subtle)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexShrink: 0,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 3, height: 14, background: "var(--accent-cyan)", borderRadius: 1.5 }} />
          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-primary)", letterSpacing: 0.3 }}>{title}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: "rgba(63,185,80,0.55)" }} />
            <span style={{ fontSize: 9, color: "var(--text-muted)" }}>上涨</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: "rgba(248,81,73,0.42)" }} />
            <span style={{ fontSize: 9, color: "var(--text-muted)" }}>下跌</span>
          </div>
          <span style={{ fontSize: 9, color: "var(--text-muted)" }}>面积 = 涨跌幅绝对值</span>
        </div>
      </div>
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        {layout.map((item) => {
          const colors = changeColor(item.change);
          const isUp = item.change >= 0;
          const fontSize = Math.min(item.w, item.h) > 60 ? 11 : Math.min(item.w, item.h) > 40 ? 9 : 7;
          const showLeading = Math.min(item.w, item.h) > 50;
          const showChange = Math.min(item.w, item.h) > 35;

          return (
            <Link
              key={item.name}
              to={`/a-share`}
              state={{ focusStock: { code: item.leadingCode, name: item.leading, price: 0, changePercent: item.change } }}
              style={{
                position: "absolute",
                left: `${(item.x / containerW) * 100}%`,
                top: `${(item.y / containerH) * 100}%`,
                width: `${(item.w / containerW) * 100}%`,
                height: `${(item.h / containerH) * 100}%`,
                background: colors.bg,
                border: `1px solid ${colors.border}`,
                borderRadius: 3,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textDecoration: "none",
                overflow: "hidden",
                cursor: "pointer",
                transition: "all 0.15s",
                padding: 2,
              }}
              title={`${item.name} ${isUp ? "+" : ""}${item.change.toFixed(2)}% — ${item.leading}`}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.transform = "scale(1.03)";
                (e.currentTarget as HTMLElement).style.zIndex = "10";
                (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 16px rgba(0,0,0,0.3)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.transform = "scale(1)";
                (e.currentTarget as HTMLElement).style.zIndex = "1";
                (e.currentTarget as HTMLElement).style.boxShadow = "none";
              }}
            >
              <span style={{ fontSize, fontWeight: 700, color: colors.text, whiteSpace: "nowrap", lineHeight: 1.2, textAlign: "center", maxWidth: "95%", overflow: "hidden", textOverflow: "ellipsis" }}>
                {item.name}
              </span>
              {showChange && (
                <span style={{ fontSize: fontSize - 1, fontWeight: 600, color: colors.text, fontFamily: "var(--font-mono)", whiteSpace: "nowrap", opacity: 0.9 }}>
                  {isUp ? "+" : ""}{item.change.toFixed(2)}%
                </span>
              )}
              {showLeading && (
                <span style={{ fontSize: fontSize - 2, color: colors.text, whiteSpace: "nowrap", opacity: 0.7, maxWidth: "95%", overflow: "hidden", textOverflow: "ellipsis", textAlign: "center" }}>
                  {item.leading}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function HeatmapPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", width: "100vw", background: "var(--terminal-bg)", overflow: "hidden" }}>
      <TopNav />

      {/* ── Header ── */}
      <div style={{
        padding: "8px 16px", borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexShrink: 0, background: "var(--panel-bg)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <i className="ri-layout-grid-fill" style={{ fontSize: 16, color: "var(--accent-cyan)" }}></i>
          </div>
          <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", letterSpacing: 0.3 }}>市场热力图</span>
          <span style={{ fontSize: 10, color: "var(--text-muted)" }}>— 行业/概念板块资金热度一览</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Link
            to="/a-share"
            style={{
              fontSize: 10, fontWeight: 500, padding: "3px 10px", borderRadius: 3,
              border: "1px solid var(--border)", background: "var(--card-bg)",
              color: "var(--text-muted)", cursor: "pointer", textDecoration: "none",
              whiteSpace: "nowrap", transition: "all 0.12s",
              display: "flex", alignItems: "center", gap: 4,
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)"; (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; }}
          >
            <div style={{ width: 10, height: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="ri-arrow-go-back-line" style={{ fontSize: 10 }}></i>
            </div>
            返回A股
          </Link>
        </div>
      </div>

      {/* ── Dual Treemap ── */}
      <div style={{ flex: 1, display: "flex", gap: 1, overflow: "hidden", background: "var(--border)" }}>
        {/* Industry Treemap */}
        <div style={{ flex: 1, background: "var(--panel-bg)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <TreemapChart items={INDUSTRY_SECTORS} title="行业板块热力图" containerW={900} containerH={600} />
        </div>

        {/* Concept Treemap */}
        <div style={{ flex: 1, background: "var(--panel-bg)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <TreemapChart items={CONCEPT_SECTORS} title="概念板块热力图" containerW={900} containerH={600} />
        </div>
      </div>

      {/* ── Footer Stats ── */}
      <div style={{
        padding: "6px 16px", borderTop: "1px solid var(--border)",
        display: "flex", alignItems: "center", gap: 24,
        flexShrink: 0, background: "var(--panel-bg)",
      }}>
        <span style={{ fontSize: 9, color: "var(--text-muted)" }}>
          行业板块 <strong style={{ color: "var(--up-color)" }}>{INDUSTRY_SECTORS.filter((s) => s.change > 0).length}涨</strong> / <strong style={{ color: "var(--down-color)" }}>{INDUSTRY_SECTORS.filter((s) => s.change < 0).length}跌</strong>
        </span>
        <span style={{ fontSize: 9, color: "var(--text-muted)" }}>
          概念板块 <strong style={{ color: "var(--up-color)" }}>{CONCEPT_SECTORS.filter((s) => s.change > 0).length}涨</strong> / <strong style={{ color: "var(--down-color)" }}>{CONCEPT_SECTORS.filter((s) => s.change < 0).length}跌</strong>
        </span>
        <span style={{ fontSize: 9, color: "var(--text-muted)" }}>
          点击任意板块可跳转 A 股页面聚焦该板块领涨股
        </span>
      </div>
    </div>
  );
}