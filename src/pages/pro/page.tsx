import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const FAQ_ITEMS = [
  {
    q: "Pro 版和基础版的核心区别是什么？",
    a: "Pro 版解锁了毫秒级行情、Level-2 深度数据、AI 复盘分析、策略回测引擎、无限预警规则等专业功能，适合需要深入市场分析的交易者。",
  },
  {
    q: "可以随时取消订阅吗？",
    a: "当然可以。Pro 版按月订阅，随时可以取消，当月剩余天数仍可正常使用，不会额外收费。",
  },
  {
    q: "数据来源是否可靠？",
    a: "我们的行情数据接入多家持牌交易所和主流数据商，经过多重校验后实时推送，延迟控制在毫秒级别。",
  },
  {
    q: "支持哪些交易市场？",
    a: "Pro 版覆盖 A 股、ETF、指数、美股及主流基金市场，未来将持续扩展港股、期货等更多市场。",
  },
  {
    q: "有团队/企业版吗？",
    a: "有的。如果你需要多账户管理、自定义面板布局、API 高并发接入等企业级功能，请联系我们获取专属方案。",
  },
];

export default function ProPage() {
  const navigate = useNavigate();
  const { user, isPro, upgradeToPro } = useAuth();
  const [upgrading, setUpgrading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const handleUpgrade = () => {
    if (!user) {
      navigate("/auth");
      return;
    }
    setUpgrading(true);
    setTimeout(() => {
      upgradeToPro();
      setUpgrading(false);
      setShowSuccess(true);
    }, 1200);
  };

  const pricingFeatures = [
    { text: "毫秒级全市场实时行情", icon: "ri-flashlight-line" },
    { text: "Level-2 深度数据", icon: "ri-stack-line" },
    { text: "全周期 K 线 + 30+ 指标", icon: "ri-bar-chart-2-line" },
    { text: "AI 智能复盘 & 趋势评分", icon: "ri-brain-line" },
    { text: "无限自选 & 无限预警", icon: "ri-notification-3-line" },
    { text: "双屏 / 四屏联动布局", icon: "ri-layout-masonry-line" },
    { text: "策略可视化回测引擎", icon: "ri-flask-line" },
    { text: "RESTful API + WebSocket", icon: "ri-code-s-slash-line" },
  ];

  const freeFeatures = [
    { text: "A股 + ETF 实时行情", icon: "ri-line-chart-line" },
    { text: "日线 K 线图", icon: "ri-bar-chart-line" },
    { text: "MA / MACD / RSI 指标", icon: "ri-pulse-line" },
    { text: "最多 10 只自选", icon: "ri-star-line" },
    { text: "3 条预警规则", icon: "ri-alert-line" },
  ];

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center relative overflow-hidden" style={{ background: "var(--terminal-bg)" }}>
        {/* Background glows */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="animate-float-slow absolute top-[-10%] left-[50%] -translate-x-1/2 w-[700px] h-[500px] rounded-full opacity-40" style={{ background: "radial-gradient(ellipse 50% 40% at 50% 40%, rgba(57,208,216,0.12) 0%, transparent 65%)", filter: "blur(100px)" }} />
          <div className="animate-float-slower absolute bottom-[-5%] right-[30%] w-[400px] h-[400px] rounded-full opacity-30" style={{ background: "radial-gradient(circle, rgba(77,148,255,0.08) 0%, transparent 70%)", filter: "blur(80px)" }} />
          <div className="animate-pulse-soft absolute top-[40%] left-[10%] w-[300px] h-[300px] rounded-full opacity-25" style={{ background: "radial-gradient(circle, rgba(57,208,216,0.05) 0%, transparent 60%)", filter: "blur(60px)" }} />
        </div>

        {/* Celebration particles */}
        {Array.from({ length: 18 }).map((_, i) => (
          <div key={i}
            className="animate-particle-drift absolute pointer-events-none rounded-full"
            style={{
              top: `${10 + Math.random() * 80}%`,
              left: `${5 + Math.random() * 90}%`,
              width: `${2 + Math.random() * 5}px`,
              height: `${2 + Math.random() * 5}px`,
              background: i % 3 === 0 ? "var(--accent-cyan)" : i % 3 === 1 ? "var(--accent-blue)" : "var(--chart-gold)",
              opacity: 0.3 + Math.random() * 0.3,
              animationDelay: `${Math.random() * 6}s`,
              animationDuration: `${7 + Math.random() * 6}s`,
              boxShadow: i % 4 === 0 ? "0 0 8px currentColor" : "none",
              borderRadius: i % 5 === 0 ? "2px" : "50%",
            }}
          />
        ))}

        <div className="animate-fade-in-up text-center max-w-[480px] relative z-[1] px-6" style={{ opacity: 0, animationFillMode: "forwards" }}>
          {/* Success icon - layered */}
          <div className="relative w-24 h-24 mx-auto mb-8">
            <div className="absolute inset-0 rounded-full opacity-20 animate-float-slow" style={{ background: "radial-gradient(circle, rgba(57,208,216,0.5) 0%, transparent 70%)", filter: "blur(20px)" }} />
            <div className="absolute inset-0 rounded-full border-2 flex items-center justify-center" style={{ borderColor: "var(--accent-cyan)", boxShadow: "0 0 60px rgba(57,208,216,0.2), inset 0 0 30px rgba(57,208,216,0.06)" }}>
              <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, rgba(57,208,216,0.2), rgba(57,208,216,0.05))" }}>
                <div className="w-8 h-8 flex items-center justify-center">
                  <i className="ri-check-line text-[32px]" style={{ color: "var(--accent-cyan)" }} />
                </div>
              </div>
            </div>
          </div>

          <h1 className="text-[32px] font-extrabold mb-3 tracking-tight" style={{ color: "var(--text-primary)", fontFamily: "var(--font-heading)" }}>
            欢迎加入 <span style={{ color: "var(--accent-cyan)" }}>Pro</span>
          </h1>
          <p className="text-[15px] leading-relaxed mb-10" style={{ color: "var(--text-secondary)" }}>
            所有高级功能已为你解锁。毫秒级行情、AI 复盘、策略回测——开始你的专业之旅。
          </p>

          <div className="flex items-center gap-4 justify-center">
            <Link to="/"
              className="btn-lift inline-flex items-center gap-2 px-8 py-3.5 rounded-lg text-[15px] font-semibold no-underline whitespace-nowrap cursor-pointer"
              style={{
                background: "var(--accent-cyan)",
                color: "var(--accent-cyan-contrast)",
                boxShadow: "0 4px 24px rgba(57,208,216,0.2)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
                (e.currentTarget as HTMLElement).style.boxShadow = "0 10px 36px rgba(57,208,216,0.3)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 24px rgba(57,208,216,0.2)";
              }}
            >
              进入终端
              <div className="w-4 h-4 flex items-center justify-center"><i className="ri-arrow-right-line text-base" /></div>
            </Link>
            <Link to="/pro"
              className="text-[14px] font-medium no-underline whitespace-nowrap cursor-pointer hover-hint"
              style={{ color: "var(--text-muted)" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-primary)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; }}
            >
              查看方案对比
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative" style={{ background: "var(--terminal-bg)" }}>
      {/* ═══════════════ TOP NAV ═══════════════ */}
      <nav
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
          position: "sticky",
          top: 0,
        }}
      >
        {/* Logo — matches TopNav exactly */}
        <Link
          to="/"
          className="no-underline"
          style={{ display: "flex", alignItems: "center", gap: 7, flexShrink: 0, userSelect: "none" }}
        >
          {/* Logo Mark */}
          <div
            className="logo-mark"
            style={{
              width: 26,
              height: 26,
              position: "relative",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                border: "2px solid var(--accent-cyan)",
                opacity: 0.3,
              }}
            />
            <div
              className="logo-diamond"
              style={{
                position: "absolute",
                inset: 3,
                borderRadius: 4,
                border: "1.5px solid var(--accent-cyan)",
                transform: "rotate(45deg)",
                opacity: 0.7,
                transition: "opacity 0.2s",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 6,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 2,
                background: "var(--accent-cyan)",
                transform: "rotate(45deg)",
              }}
            >
              <div
                style={{
                  width: 4,
                  height: 4,
                  borderRadius: "50%",
                  background: "var(--panel-bg)",
                  position: "relative",
                  zIndex: 1,
                }}
              />
            </div>
            <div
              className="logo-orbit"
              style={{
                position: "absolute",
                top: 1,
                right: 1,
                width: 8,
                height: 8,
                borderRadius: "50%",
                border: "1.2px solid var(--accent-cyan)",
                borderColor: "var(--accent-cyan) transparent transparent var(--accent-cyan)",
                opacity: 0.8,
              }}
            />
          </div>

          {/* Wordmark */}
          <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 3 }}>
              <span
                style={{
                  fontSize: 15,
                  fontWeight: 800,
                  color: "var(--text-primary)",
                  letterSpacing: -0.3,
                  whiteSpace: "nowrap",
                }}
              >
                Alpha
              </span>
              <span
                style={{
                  fontSize: 15,
                  fontWeight: 300,
                  color: "var(--text-secondary)",
                  letterSpacing: -0.3,
                  whiteSpace: "nowrap",
                }}
              >
                View
              </span>
            </div>
          </div>
        </Link>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Right section — matches TopNav style */}
        <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
          <Link
            to="/"
            className="no-underline whitespace-nowrap"
            style={{
              padding: "3px 10px",
              fontSize: 11,
              fontWeight: 600,
              borderRadius: 3,
              border: "1px solid var(--border)",
              background: "var(--card-bg)",
              color: "var(--text-secondary)",
              cursor: "pointer",
              transition: "all 0.12s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.color = "var(--text-primary)";
              (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
              (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
            }}
          >
            终端
          </Link>

          {user ? (
            <Link
              to="/auth"
              className="no-underline"
              style={{
                width: 26,
                height: 26,
                borderRadius: 3,
                border: "1px solid var(--border)",
                background: "var(--card-bg)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                overflow: "hidden",
                transition: "all 0.12s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
              }}
            >
              <div style={{ width: 13, height: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className="ri-user-3-line" style={{ fontSize: 13, color: "var(--text-muted)" }} />
              </div>
            </Link>
          ) : (
            <Link
              to="/auth"
              className="no-underline"
              style={{
                width: 26,
                height: 26,
                borderRadius: 3,
                border: "1px solid var(--border)",
                background: "var(--card-bg)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                overflow: "hidden",
                transition: "all 0.12s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
              }}
            >
              <div style={{ width: 13, height: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className="ri-user-3-line" style={{ fontSize: 13, color: "var(--text-muted)" }} />
              </div>
            </Link>
          )}
        </div>
      </nav>

      {/* ═══════════════ HERO ═══════════════ */}
      <section className="relative overflow-hidden pt-[88px] pb-[72px] px-6">
        {/* Layered ambient glows */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Main center glow */}
          <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full opacity-50" style={{ background: "radial-gradient(ellipse 50% 35% at 50% 40%, rgba(57,208,216,0.1) 0%, rgba(57,208,216,0.04) 35%, transparent 70%)", filter: "blur(90px)" }} />
          {/* Accent glow top-right */}
          <div className="animate-float-slower absolute top-[10%] right-[-5%] w-[400px] h-[400px] rounded-full opacity-35" style={{ background: "radial-gradient(circle, rgba(77,148,255,0.06) 0%, transparent 70%)", filter: "blur(70px)" }} />
          {/* Subtle bottom-left */}
          <div className="animate-float-slow absolute bottom-[5%] left-[-5%] w-[350px] h-[350px] rounded-full opacity-25" style={{ background: "radial-gradient(circle, rgba(57,208,216,0.04) 0%, transparent 65%)", filter: "blur(60px)" }} />
        </div>

        {/* Particle field */}
        {Array.from({ length: 25 }).map((_, i) => (
          <div key={i}
            className="animate-particle-drift absolute pointer-events-none"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: `${1.5 + Math.random() * 4}px`,
              height: `${1.5 + Math.random() * 4}px`,
              background: i % 3 === 0 ? "var(--accent-cyan)" : i % 3 === 1 ? "var(--accent-blue)" : "var(--chart-teal)",
              opacity: 0.15 + Math.random() * 0.25,
              animationDelay: `${Math.random() * 8}s`,
              animationDuration: `${8 + Math.random() * 8}s`,
              borderRadius: i % 5 === 0 ? "1px" : "50%",
              boxShadow: i % 6 === 0 ? "0 0 6px currentColor" : "none",
            }}
          />
        ))}

        {/* Content */}
        <div className="relative z-[1] max-w-[800px] mx-auto text-center">
          {/* Pro badge */}
          {isPro && (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border mb-6 animate-fade-in"
              style={{ background: "rgba(57,208,216,0.08)", borderColor: "rgba(57,208,216,0.2)" }}>
              <div className="w-2.5 h-2.5 flex items-center justify-center">
                <i className="ri-vip-crown-fill text-[12px]" style={{ color: "var(--accent-cyan)" }} />
              </div>
              <span className="text-[11px] font-semibold whitespace-nowrap" style={{ color: "var(--accent-cyan)" }}>PRO 会员</span>
            </div>
          )}

          <h1 className="text-[44px] md:text-[52px] font-extrabold mb-4 leading-[1.1] tracking-tight" style={{ color: "var(--text-primary)", fontFamily: "var(--font-heading)" }}>
            解锁 <span style={{ color: "var(--accent-cyan)" }}>Pro</span> 的全部力量
          </h1>

          <p className="text-[16px] leading-relaxed max-w-[560px] mx-auto mb-10" style={{ color: "var(--text-secondary)" }}>
            毫秒级行情、AI 智能复盘、无限策略回测——从基础看盘到专业量化，Pro 版为你打开全新的交易维度。
          </p>

          {/* CTA buttons */}
          <div className="flex items-center gap-4 justify-center">
            <button onClick={handleUpgrade} disabled={upgrading || isPro}
              className={`btn-lift inline-flex items-center gap-2 px-8 py-3.5 rounded-lg text-[15px] font-semibold whitespace-nowrap transition-all duration-300 ${(upgrading || isPro) ? "cursor-not-allowed" : "cursor-pointer"}`}
              style={{
                background: isPro ? "rgba(57,208,216,0.12)" : upgrading ? "rgba(57,208,216,0.4)" : "var(--accent-cyan)",
                color: isPro ? "var(--accent-cyan)" : "var(--accent-cyan-contrast)",
                boxShadow: upgrading ? "none" : isPro ? "none" : "0 4px 28px rgba(57,208,216,0.25)",
              }}
              onMouseEnter={(e) => {
                if (!upgrading && !isPro) {
                  (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
                  (e.currentTarget as HTMLElement).style.boxShadow = "0 12px 40px rgba(57,208,216,0.35)";
                }
              }}
              onMouseLeave={(e) => {
                if (!upgrading && !isPro) {
                  (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                  (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 28px rgba(57,208,216,0.25)";
                }
              }}
            >
              {upgrading ? (
                <><div className="w-4 h-4 flex items-center justify-center"><i className="ri-loader-4-line animate-spin text-base" /></div>处理中...</>
              ) : isPro ? (
                <><div className="w-4 h-4 flex items-center justify-center"><i className="ri-check-line text-base" /></div>已是 Pro 会员</>
              ) : (
                <>立即升级 Pro<div className="w-4 h-4 flex items-center justify-center"><i className="ri-arrow-right-line text-base" /></div></>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* ═══════════════ PRICING CARDS ═══════════════ */}
      <section className="px-6 pb-[72px] max-w-[860px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Free Card */}
          <div className="card-lift rounded-xl border p-8 flex flex-col transition-all duration-300 relative" style={{ background: "var(--card-bg)", borderColor: "var(--border)" }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.transform = "translateY(-6px)";
              (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
              (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
            }}
          >
            <div className="mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-[1.5px] px-2 py-1 rounded" style={{ color: "var(--text-muted)", background: "var(--surface-hover)" }}>基础版</span>
            </div>
            <div className="flex items-baseline gap-0.5 mb-1.5 mt-3">
              <span className="text-[36px] font-extrabold tracking-tight" style={{ color: "var(--text-primary)" }}>免费</span>
              <span className="text-[13px]" style={{ color: "var(--text-muted)" }}>永久使用</span>
            </div>
            <p className="text-[13px] leading-relaxed mb-8" style={{ color: "var(--text-muted)" }}>适合入门投资者，基础行情与图表功能</p>

            <Link to="/"
              className="block text-center py-3 rounded-lg border text-[13px] font-semibold no-underline whitespace-nowrap mb-8 transition-all duration-200"
              style={{ background: "var(--panel-bg)", borderColor: "var(--border)", color: "var(--text-primary)" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)";
                (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "var(--panel-bg)";
                (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
              }}
            >免费开始使用</Link>

            <div className="flex flex-col gap-3.5">
              {freeFeatures.map((f) => (
                <div key={f.text} className="flex items-start gap-2.5">
                  <div className="w-4 h-4 flex items-center justify-center flex-shrink-0 mt-[1px]">
                    <i className={`${f.icon} text-[14px]`} style={{ color: "var(--text-muted)" }} />
                  </div>
                  <span className="text-[13px] leading-snug" style={{ color: "var(--text-secondary)" }}>{f.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pro Card */}
          <div className="card-lift rounded-xl border-2 p-8 flex flex-col relative transition-all duration-300"
            style={{
              background: "var(--card-bg)",
              borderColor: "var(--accent-cyan)",
              boxShadow: "0 0 60px rgba(57,208,216,0.08), 0 0 0 1px rgba(57,208,216,0.1)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.transform = "translateY(-6px)";
              (e.currentTarget as HTMLElement).style.boxShadow = "0 0 100px rgba(57,208,216,0.15), 0 16px 48px rgba(0,0,0,0.3), 0 0 0 2px rgba(57,208,216,0.15)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
              (e.currentTarget as HTMLElement).style.boxShadow = "0 0 60px rgba(57,208,216,0.08), 0 0 0 1px rgba(57,208,216,0.1)";
            }}
          >
            {/* Popular badge */}
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-5 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap animate-pulse-soft"
              style={{ background: "var(--accent-cyan)", color: "var(--accent-cyan-contrast)", boxShadow: "0 2px 16px rgba(57,208,216,0.35)" }}>
              <div className="w-3 h-3 inline-flex items-center justify-center mr-1"><i className="ri-flashlight-fill text-[11px]" /></div>
              推荐方案
            </div>

            <div className="mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-[1.5px] px-2 py-1 rounded" style={{ color: "var(--accent-cyan)", background: "rgba(57,208,216,0.08)" }}>专业版</span>
            </div>
            <div className="flex items-baseline gap-0.5 mb-1.5 mt-3">
              <span className="text-[36px] font-extrabold tracking-tight" style={{ color: "var(--text-primary)" }}>&yen;29</span>
              <span className="text-[13px]" style={{ color: "var(--text-muted)" }}>/ 月</span>
            </div>
            <p className="text-[13px] leading-relaxed mb-8" style={{ color: "var(--text-muted)" }}>适合专业投资者与量化研究者，全功能解锁</p>

            <button onClick={handleUpgrade} disabled={upgrading || isPro}
              className={`btn-lift w-full flex items-center justify-center gap-2 py-3 rounded-lg border-none text-[13px] font-bold whitespace-nowrap mb-8 transition-all duration-300 ${(upgrading || isPro) ? "cursor-not-allowed" : "cursor-pointer"}`}
              style={{
                background: isPro ? "rgba(57,208,216,0.1)" : upgrading ? "rgba(57,208,216,0.4)" : "var(--accent-cyan)",
                color: isPro ? "var(--accent-cyan)" : "var(--accent-cyan-contrast)",
                boxShadow: upgrading ? "none" : isPro ? "none" : "0 4px 28px rgba(57,208,216,0.25)",
              }}
              onMouseEnter={(e) => {
                if (!upgrading && !isPro) {
                  (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
                  (e.currentTarget as HTMLElement).style.boxShadow = "0 10px 36px rgba(57,208,216,0.35)";
                }
              }}
              onMouseLeave={(e) => {
                if (!upgrading && !isPro) {
                  (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                  (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 28px rgba(57,208,216,0.25)";
                }
              }}
            >
              {upgrading ? (
                <><div className="w-4 h-4 flex items-center justify-center"><i className="ri-loader-4-line animate-spin text-base" /></div>处理中...</>
              ) : isPro ? (
                <><div className="w-4 h-4 flex items-center justify-center"><i className="ri-check-line text-base" /></div>已是 Pro 会员</>
              ) : "立即升级 Pro"}
            </button>

            <div className="flex flex-col gap-3.5">
              {pricingFeatures.map((f) => (
                <div key={f.text} className="flex items-start gap-2.5">
                  <div className="w-4 h-4 flex items-center justify-center flex-shrink-0 mt-[1px]">
                    <i className={`${f.icon} text-[14px]`} style={{ color: "var(--accent-cyan)" }} />
                  </div>
                  <span className="text-[13px] leading-snug font-medium" style={{ color: "var(--text-primary)" }}>{f.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ FAQ ═══════════════ */}
      <section className="max-w-[720px] mx-auto px-6 pb-20">
        <div className="text-center mb-12">
          <h2 className="text-[26px] font-semibold mb-3" style={{ color: "var(--text-primary)", fontFamily: "var(--font-heading)" }}>常见问题</h2>
        </div>

        <div className="flex flex-col gap-3">
          {FAQ_ITEMS.map((faq, i) => (
            <div key={i}
              className="rounded-xl border transition-all duration-200 overflow-hidden"
              style={{
                background: openFaq === i ? "var(--card-bg)" : "var(--card-bg)",
                borderColor: openFaq === i ? "var(--accent-cyan)" : "var(--border)",
                boxShadow: openFaq === i ? "0 0 20px rgba(57,208,216,0.06)" : "none",
              }}
            >
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4 text-left border-none cursor-pointer transition-colors duration-150"
                style={{ background: "transparent", color: "var(--text-primary)" }}
                onMouseEnter={(e) => {
                  if (openFaq !== i) (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                }}
              >
                <span className="text-[14px] font-medium pr-4">{faq.q}</span>
                <div className={`w-5 h-5 flex items-center justify-center flex-shrink-0 transition-transform duration-300 ${openFaq === i ? "rotate-45" : ""}`}>
                  <i className="ri-add-line text-[18px]" style={{ color: openFaq === i ? "var(--accent-cyan)" : "var(--text-muted)" }} />
                </div>
              </button>
              <div
                className="overflow-hidden transition-all duration-300 ease-out"
                style={{
                  maxHeight: openFaq === i ? "200px" : "0px",
                  opacity: openFaq === i ? 1 : 0,
                }}
              >
                <p className="text-[13px] leading-relaxed px-5 pb-5" style={{ color: "var(--text-secondary)" }}>{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════ BOTTOM CTA ═══════════════ */}
      <section className="relative overflow-hidden py-16 px-6 text-center" style={{ borderTop: "1px solid var(--border)" }}>
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] rounded-full opacity-35" style={{ background: "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(57,208,216,0.08) 0%, transparent 70%)", filter: "blur(90px)" }} />
        </div>

        {/* Particles */}
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="animate-particle-drift absolute pointer-events-none rounded-full"
            style={{
              top: `${10 + Math.random() * 80}%`,
              left: `${5 + Math.random() * 90}%`,
              width: `${2 + Math.random() * 3}px`,
              height: `${2 + Math.random() * 3}px`,
              background: "var(--accent-cyan)",
              opacity: 0.2 + Math.random() * 0.2,
              animationDelay: `${Math.random() * 6}s`,
              animationDuration: `${7 + Math.random() * 6}s`,
            }}
          />
        ))}

        <div className="relative z-[1]">
          <p className="text-[11px] font-semibold uppercase tracking-[2px] mb-3" style={{ color: "var(--accent-cyan)" }}>准备好了吗</p>
          <h2 className="text-[30px] font-bold mb-2" style={{ color: "var(--text-primary)", fontFamily: "var(--font-heading)" }}>
            用专业工具做出
            <span style={{ color: "var(--accent-cyan)" }}>更聪明的决策</span>
          </h2>
          <p className="text-[15px] mb-8" style={{ color: "var(--text-secondary)" }}>
            加入 12,800+ 名专业交易者，免费开始你的 AlphaView 之旅
          </p>
          <button onClick={handleUpgrade} disabled={upgrading || isPro}
            className={`btn-lift inline-flex items-center gap-2 px-10 py-4 rounded-lg border-none text-[15px] font-bold whitespace-nowrap transition-all duration-300 ${(upgrading || isPro) ? "cursor-not-allowed" : "cursor-pointer"}`}
            style={{
              background: isPro ? "rgba(57,208,216,0.12)" : upgrading ? "rgba(57,208,216,0.4)" : "var(--accent-cyan)",
              color: isPro ? "var(--accent-cyan)" : "var(--accent-cyan-contrast)",
              boxShadow: upgrading ? "none" : isPro ? "none" : "0 6px 32px rgba(57,208,216,0.25)",
            }}
            onMouseEnter={(e) => {
              if (!upgrading && !isPro) {
                (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
                (e.currentTarget as HTMLElement).style.boxShadow = "0 14px 44px rgba(57,208,216,0.35)";
              }
            }}
            onMouseLeave={(e) => {
              if (!upgrading && !isPro) {
                (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                (e.currentTarget as HTMLElement).style.boxShadow = "0 6px 32px rgba(57,208,216,0.25)";
              }
            }}
          >
            {isPro ? "已是 Pro 会员" : upgrading ? "处理中..." : (
              <>立即升级到 Pro<div className="w-4 h-4 flex items-center justify-center"><i className="ri-arrow-right-line text-base" /></div></>
            )}
          </button>
        </div>
      </section>

      {/* ═══════════════ FOOTER ═══════════════ */}
      <footer className="py-8 px-6 text-center" style={{ borderTop: "1px solid rgba(255,255,255,0.03)" }}>
        <div className="flex items-center justify-center gap-6 mb-3 flex-wrap">
          <Link to="/" className="text-[11px] no-underline whitespace-nowrap hover-hint" style={{ color: "var(--text-muted)" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-primary)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; }}
          >终端</Link>
          <Link to="/auth" className="text-[11px] no-underline whitespace-nowrap hover-hint" style={{ color: "var(--text-muted)" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-primary)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; }}
          >登录</Link>
        </div>
        <p className="text-[11px] m-0" style={{ color: "var(--text-muted)" }}>&copy; 2026 AlphaView. All rights reserved.</p>
      </footer>
    </div>
  );
}