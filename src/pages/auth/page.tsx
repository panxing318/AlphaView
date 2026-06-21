import { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export default function AuthPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading, signIn, signUp } = useAuth();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [emailFocus, setEmailFocus] = useState(false);
  const [passwordFocus, setPasswordFocus] = useState(false);
  const [confirmFocus, setConfirmFocus] = useState(false);

  if (!authLoading && user) {
    navigate("/", { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) { setError("请输入邮箱地址"); return; }
    if (!password) { setError("请输入密码"); return; }
    if (password.length < 6) { setError("密码至少需要 6 位字符"); return; }
    if (mode === "signup" && password !== confirmPassword) { setError("两次密码输入不一致"); return; }

    setSubmitting(true);

    if (mode === "login") {
      const result = await signIn(email, password);
      if (result.error) { setError(result.error); setSubmitting(false); }
      else navigate("/", { replace: true });
    } else {
      const result = await signUp(email, password);
      if (result.error) { setError(result.error); setSubmitting(false); }
      else if (result.needsConfirmation) { setVerificationSent(true); setSubmitting(false); }
      else navigate("/", { replace: true });
    }
  };

  const toggleMode = () => {
    setMode(mode === "login" ? "signup" : "login");
    setError(null);
    setVerificationSent(false);
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirm(false);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: "var(--terminal-bg)" }}>
      {/* ═══════════ LEFT: Branding ═══════════ */}
      <div className="hidden lg:flex lg:flex-col lg:flex-1 relative overflow-hidden" style={{ background: "var(--auth-brand-bg)" }}>
        {/* Ambient glow orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="animate-float-slow absolute -top-[15%] -right-[10%] w-[55%] h-[70%] rounded-full opacity-70" style={{ background: "radial-gradient(circle, rgba(57,208,216,0.06) 0%, transparent 70%)", filter: "blur(80px)" }} />
          <div className="animate-float-slower absolute -bottom-[25%] -left-[15%] w-[65%] h-[65%] rounded-full opacity-60" style={{ background: "radial-gradient(circle, rgba(77,148,255,0.04) 0%, transparent 70%)", filter: "blur(100px)" }} />
          <div className="animate-float-medium absolute top-[35%] -right-[8%] w-[260px] h-[260px] rounded-full opacity-80" style={{ background: "radial-gradient(circle, rgba(57,208,216,0.08) 0%, transparent 70%)", filter: "blur(50px)" }} />
          <div className="animate-float-slower absolute top-[60%] left-[10%] w-[180px] h-[180px] rounded-full opacity-50" style={{ background: "radial-gradient(circle, rgba(77,148,255,0.05) 0%, transparent 70%)", filter: "blur(60px)" }} />
        </div>

        {/* Grid background */}
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)
          `,
          backgroundSize: "64px 64px",
          opacity: 0.5,
        }} />

        {/* Scanning line */}
        <div className="absolute inset-0 pointer-events-none scan-line" style={{
          background: "linear-gradient(180deg, transparent 0%, rgba(57,208,216,0.03) 45%, rgba(57,208,216,0.06) 50%, rgba(57,208,216,0.03) 55%, transparent 100%)",
          backgroundSize: "100% 200%",
        }} />

        {/* Floating particles cluster */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[
            { top: "12%", left: "18%", size: 4, delay: "0s", dur: "8s", op: 0.45 },
            { top: "22%", right: "28%", size: 3, delay: "1s", dur: "10s", op: 0.35 },
            { top: "35%", left: "8%", size: 5, delay: "2.5s", dur: "9s", op: 0.5 },
            { top: "45%", right: "15%", size: 3, delay: "0.8s", dur: "7s", op: 0.3 },
            { top: "58%", left: "25%", size: 6, delay: "3s", dur: "11s", op: 0.4 },
            { top: "68%", right: "40%", size: 4, delay: "1.5s", dur: "8.5s", op: 0.35 },
            { top: "78%", left: "12%", size: 3, delay: "4s", dur: "9.5s", op: 0.3 },
            { top: "85%", right: "22%", size: 5, delay: "2s", dur: "10s", op: 0.4 },
            { top: "8%", right: "50%", size: 3, delay: "5s", dur: "7.5s", op: 0.3 },
            { top: "52%", right: "55%", size: 4, delay: "3.5s", dur: "8s", op: 0.35 },
            { top: "72%", left: "35%", size: 3, delay: "1.8s", dur: "9s", op: 0.3 },
            { top: "15%", left: "55%", size: 5, delay: "4.5s", dur: "10.5s", op: 0.4 },
            { top: "92%", left: "45%", size: 3, delay: "2.2s", dur: "8s", op: 0.25 },
            { top: "28%", right: "8%", size: 4, delay: "6s", dur: "9s", op: 0.35 },
            { top: "48%", left: "60%", size: 3, delay: "3.8s", dur: "7s", op: 0.3 },
          ].map((p, i) => (
            <div
              key={i}
              className="animate-particle-drift"
              style={{
                position: "absolute",
                top: p.top,
                left: p.left,
                right: p.right,
                width: p.size,
                height: p.size,
                borderRadius: "50%",
                background: i % 3 === 0 ? "var(--accent-cyan)" : "var(--accent-blue)",
                opacity: p.op,
                animationDelay: p.delay,
                animationDuration: p.dur,
                boxShadow: i % 4 === 0 ? "0 0 6px currentColor" : "none",
              }}
            />
          ))}
        </div>

        {/* Diamond accent shapes */}
        <div className="absolute top-[25%] right-[12%] w-12 h-12 border-2 opacity-15 pointer-events-none" style={{ borderColor: "var(--accent-cyan)", borderRadius: 4, transform: "rotate(45deg)" }} />
        <div className="absolute bottom-[20%] left-[8%] w-8 h-8 border opacity-10 pointer-events-none" style={{ borderColor: "var(--accent-blue)", borderRadius: 3, transform: "rotate(45deg)" }} />

        {/* Content */}
        <div className="flex-1 flex flex-col justify-center px-[80px] relative z-[1]">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-10">
            <div className="relative w-12 h-12 flex-shrink-0">
              <div className="absolute inset-0 rounded-full border-2 opacity-25" style={{ borderColor: "var(--accent-cyan)" }} />
              <div className="logo-diamond absolute inset-[4px] rounded-md border-2 opacity-60" style={{ borderColor: "var(--accent-cyan)", transform: "rotate(45deg)" }} />
              <div className="absolute inset-[9px] rounded-[3px] flex items-center justify-center" style={{ background: "var(--accent-cyan)", transform: "rotate(45deg)" }}>
                <div className="logo-orbit w-[6px] h-[6px] rounded-full relative z-[1]" style={{ background: "var(--terminal-bg)" }} />
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-[28px] font-extrabold tracking-[-0.5px] leading-none" style={{ color: "var(--text-primary)" }}>Alpha</span>
                <span className="text-[28px] font-light tracking-[-0.5px] leading-none" style={{ color: "var(--text-secondary)" }}>View</span>
              </div>
              <span className="text-[9px] font-semibold tracking-[2px] uppercase" style={{ color: "var(--accent-cyan)" }}>Terminal</span>
            </div>
          </div>

          {/* Hero */}
          <div className="mb-12">
            <h1 className="text-[34px] font-bold mb-4 leading-tight tracking-[-0.5px]" style={{ color: "var(--text-primary)" }}>
              专业量化看盘终端
            </h1>
            <p className="text-sm leading-relaxed max-w-[420px]" style={{ color: "var(--text-secondary)" }}>
              实时行情推送 · K线技术分析 · AI智能复盘 · 多维预警系统。
              为个人投资者和量化研究者打造的下一代看盘工具。
            </p>
          </div>

          {/* Feature list */}
          <div className="flex flex-col gap-4">
            {[
              { icon: "ri-flashlight-line", label: "实时行情推送，WebSocket 直连交易所" },
              { icon: "ri-brain-line", label: "AI 驱动的技术面分析与趋势研判" },
              { icon: "ri-alarm-warning-line", label: "多维条件预警，价格突破/跌破即时通知" },
              { icon: "ri-layout-grid-line", label: "单屏/双屏/四屏布局，多标的同屏监控" },
            ].map((item, idx) => (
              <div
                key={item.label}
                className="animate-feature-in flex items-center gap-3"
                style={{ animationDelay: `${0.12 * idx}s`, opacity: 0, animationFillMode: "forwards" }}
              >
                <div className="w-9 h-9 rounded-[10px] flex items-center justify-center flex-shrink-0 border" style={{ background: "var(--accent-cyan-dim)", borderColor: "rgba(57,208,216,0.12)" }}>
                  <div className="w-4 h-4 flex items-center justify-center">
                    <i className={item.icon} style={{ fontSize: 15, color: "var(--accent-cyan)" }} />
                  </div>
                </div>
                <span className="text-[13px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-[80px] py-5 relative z-[1] flex items-center justify-between" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>&copy; 2026 AlphaView. All rights reserved.</span>
          <div className="flex gap-5">
            {["隐私政策", "服务条款"].map((link) => (
              <a key={link} href="#" className="text-[11px] no-underline transition-colors duration-150 hover-hint" style={{ color: "var(--text-muted)" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; }}
              >{link}</a>
            ))}
          </div>
        </div>
      </div>

      {/* ═══════════ RIGHT: Auth Form ═══════════ */}
      <div className="flex-1 flex items-center justify-center p-8 min-w-0 relative">
        {/* Ambient glow behind card */}
        <div className="absolute top-[15%] -right-[10%] w-[320px] h-[320px] rounded-full pointer-events-none opacity-40" style={{ background: "radial-gradient(circle, rgba(57,208,216,0.04) 0%, transparent 70%)", filter: "blur(60px)" }} />
        <div className="absolute bottom-[10%] left-[5%] w-[240px] h-[240px] rounded-full pointer-events-none opacity-30" style={{ background: "radial-gradient(circle, rgba(77,148,255,0.03) 0%, transparent 70%)", filter: "blur(70px)" }} />

        <div className="w-full max-w-[420px] relative z-[1]">
          {/* Mobile logo */}
          <div className="lg:hidden mb-8 text-center">
            <div className="flex items-center justify-center gap-2.5">
              <div className="relative w-9 h-9 flex-shrink-0">
                <div className="absolute inset-0 rounded-full border-2 opacity-25" style={{ borderColor: "var(--accent-cyan)" }} />
                <div className="absolute inset-[3px] rounded-[5px] border-[1.5px] opacity-60" style={{ borderColor: "var(--accent-cyan)", transform: "rotate(45deg)" }} />
                <div className="absolute inset-[7px] rounded-[2px] flex items-center justify-center" style={{ background: "var(--accent-cyan)", transform: "rotate(45deg)" }}>
                  <div className="w-1 h-1 rounded-full" style={{ background: "var(--terminal-bg)" }} />
                </div>
              </div>
              <div className="flex items-baseline gap-[3px]">
                <span className="text-xl font-extrabold" style={{ color: "var(--text-primary)" }}>Alpha</span>
                <span className="text-xl font-light" style={{ color: "var(--text-secondary)" }}>View</span>
              </div>
            </div>
          </div>

          {/* Tab Switcher - pill with glow indicator */}
          <div className="flex relative mb-8 rounded-[11px] p-[3px] border" style={{ background: "var(--card-bg)", borderColor: "var(--border)" }}>
            <div className="absolute top-[3px] left-[3px] h-[calc(100%-6px)] rounded-[8px] transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]" style={{
              width: "calc(50% - 3px)",
              background: "var(--surface-hover)",
              transform: mode === "signup" ? "translateX(calc(100% + 3px))" : "translateX(0)",
              boxShadow: mode === "login" ? "0 0 12px rgba(57,208,216,0.08)" : "none",
            }} />
            {(["login", "signup"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => { setMode(tab); setError(null); setVerificationSent(false); }}
                className="flex-1 py-[12px] text-sm font-semibold bg-transparent border-none cursor-pointer whitespace-nowrap relative z-[1] transition-colors duration-200 rounded-[8px]"
                style={{ color: mode === tab ? "var(--text-primary)" : "var(--text-muted)" }}
              >
                {tab === "login" ? "登录" : "注册"}
              </button>
            ))}
          </div>

          {verificationSent ? (
            <div className="animate-fade-in-up text-center py-12 px-6 rounded-xl border" style={{ background: "var(--card-bg)", borderColor: "var(--border)", opacity: 0, animationFillMode: "forwards" }}>
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 border" style={{ background: "rgba(57,208,216,0.1)", borderColor: "rgba(57,208,216,0.2)" }}>
                <div className="w-7 h-7 flex items-center justify-center">
                  <i className="ri-mail-send-line text-[28px]" style={{ color: "var(--accent-cyan)" }} />
                </div>
              </div>
              <h2 className="text-xl font-semibold mb-2.5" style={{ color: "var(--text-primary)" }}>验证邮件已发送</h2>
              <p className="text-[13px] leading-relaxed mb-7 max-w-[280px] mx-auto" style={{ color: "var(--text-secondary)" }}>
                我们已向 <strong style={{ color: "var(--text-primary)" }}>{email}</strong> 发送了一封验证邮件，请点击邮件中的链接完成注册。
              </p>
              <button onClick={toggleMode} className="text-[13px] font-medium rounded-md py-2 px-6 bg-transparent border cursor-pointer whitespace-nowrap transition-all duration-150 hover-hint"
                style={{ color: "var(--accent-cyan)", borderColor: "rgba(57,208,216,0.3)" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(57,208,216,0.08)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
              >返回登录</button>
            </div>
          ) : (
            <div className="rounded-xl border p-8" style={{ background: "var(--card-bg)", borderColor: "var(--border)", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }}>
              {/* Title */}
              <div className="mb-7">
                <h2 className="text-[23px] font-bold mb-1.5 tracking-[-0.3px]" style={{ color: "var(--text-primary)" }}>
                  {mode === "login" ? "欢迎回来" : "创建账号"}
                </h2>
                <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
                  {mode === "login" ? "登录你的 AlphaView 账号" : "注册即可免费使用基础版功能"}
                </p>
              </div>

              {/* Error banner */}
              {error && (
                <div className="animate-shake-in py-3 px-3.5 rounded-lg mb-5 flex items-center gap-2.5 border text-xs" style={{ background: "rgba(248,81,73,0.08)", borderColor: "rgba(248,81,73,0.15)", color: "var(--up-color)" }}>
                  <div className="w-4 h-4 flex items-center justify-center flex-shrink-0">
                    <i className="ri-error-warning-line text-[15px]" />
                  </div>
                  <span className="leading-relaxed">{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                {/* Email field */}
                <div>
                  <label htmlFor="auth-email" className="text-xs font-medium mb-[7px] block" style={{ color: "var(--text-secondary)" }}>邮箱地址</label>
                  <div className={`auth-input-group flex items-center rounded-lg px-4 h-[48px] transition-all duration-200 ${emailFocus ? "auth-input-focused" : ""}`}
                    style={{ background: "var(--panel-bg)", border: `1px solid ${emailFocus ? "var(--accent-cyan)" : "var(--border)"}` }}>
                    <div className="w-[18px] h-[18px] flex items-center justify-center flex-shrink-0 mr-2.5 transition-colors duration-200" style={{ color: emailFocus ? "var(--accent-cyan)" : "var(--text-muted)" }}>
                      <i className="ri-mail-line text-base" />
                    </div>
                    <input
                      id="auth-email" type="email" value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onFocus={() => setEmailFocus(true)}
                      onBlur={() => setEmailFocus(false)}
                      placeholder="your@email.com" autoComplete="email"
                      className="bg-transparent border-none outline-none text-sm w-full"
                      style={{ color: "var(--text-primary)" }}
                    />
                  </div>
                </div>

                {/* Password field */}
                <div>
                  <label htmlFor="auth-password" className="text-xs font-medium mb-[7px] block" style={{ color: "var(--text-secondary)" }}>密码</label>
                  <div className={`auth-input-group flex items-center rounded-lg px-4 h-[48px] transition-all duration-200 ${passwordFocus ? "auth-input-focused" : ""}`}
                    style={{ background: "var(--panel-bg)", border: `1px solid ${passwordFocus ? "var(--accent-cyan)" : "var(--border)"}` }}>
                    <div className="w-[18px] h-[18px] flex items-center justify-center flex-shrink-0 mr-2.5 transition-colors duration-200" style={{ color: passwordFocus ? "var(--accent-cyan)" : "var(--text-muted)" }}>
                      <i className="ri-lock-line text-base" />
                    </div>
                    <input
                      id="auth-password" type={showPassword ? "text" : "password"}
                      value={password} onChange={(e) => setPassword(e.target.value)}
                      onFocus={() => setPasswordFocus(true)}
                      onBlur={() => setPasswordFocus(false)}
                      placeholder="至少 6 位字符"
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                      className="bg-transparent border-none outline-none text-sm w-full"
                      style={{ color: "var(--text-primary)" }}
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="w-7 h-7 flex items-center justify-center bg-transparent border-none cursor-pointer flex-shrink-0 rounded transition-all duration-150 hover-hint"
                      style={{ color: "var(--text-muted)" }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)"; (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                    >
                      <div className="w-4 h-4 flex items-center justify-center">
                        <i className={showPassword ? "ri-eye-off-line" : "ri-eye-line"} style={{ fontSize: 15 }} />
                      </div>
                    </button>
                  </div>
                </div>

                {/* Confirm Password (signup) */}
                {mode === "signup" && (
                  <div className="animate-fade-in-up" style={{ opacity: 0, animationFillMode: "forwards" }}>
                    <label htmlFor="auth-confirm" className="text-xs font-medium mb-[7px] block" style={{ color: "var(--text-secondary)" }}>确认密码</label>
                    <div className={`auth-input-group flex items-center rounded-lg px-4 h-[48px] transition-all duration-200 ${confirmFocus ? "auth-input-focused" : ""}`}
                      style={{ background: "var(--panel-bg)", border: `1px solid ${confirmFocus ? "var(--accent-cyan)" : "var(--border)"}` }}>
                      <div className="w-[18px] h-[18px] flex items-center justify-center flex-shrink-0 mr-2.5 transition-colors duration-200" style={{ color: confirmFocus ? "var(--accent-cyan)" : "var(--text-muted)" }}>
                        <i className="ri-lock-line text-base" />
                      </div>
                      <input
                        id="auth-confirm" type={showConfirm ? "text" : "password"}
                        value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                        onFocus={() => setConfirmFocus(true)}
                        onBlur={() => setConfirmFocus(false)}
                        placeholder="再次输入密码" autoComplete="new-password"
                        className="bg-transparent border-none outline-none text-sm w-full"
                        style={{ color: "var(--text-primary)" }}
                      />
                      <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                        className="w-7 h-7 flex items-center justify-center bg-transparent border-none cursor-pointer flex-shrink-0 rounded transition-all duration-150 hover-hint"
                        style={{ color: "var(--text-muted)" }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)"; (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)"; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                      >
                        <div className="w-4 h-4 flex items-center justify-center">
                          <i className={showConfirm ? "ri-eye-off-line" : "ri-eye-line"} style={{ fontSize: 15 }} />
                        </div>
                      </button>
                    </div>
                  </div>
                )}

                {/* Submit button */}
                <button type="submit" disabled={submitting}
                  className={`w-full h-[48px] rounded-lg border-none text-[15px] font-semibold flex items-center justify-center gap-2 whitespace-nowrap tracking-[0.5px] mt-1 transition-all duration-200 btn-lift ${submitting ? "cursor-not-allowed" : "cursor-pointer"}`}
                  style={{
                    background: submitting ? "rgba(57,208,216,0.4)" : "var(--accent-cyan)",
                    color: "var(--accent-cyan-contrast)",
                    transform: submitting ? "none" : "translateY(0)",
                    boxShadow: submitting ? "none" : "0 4px 20px rgba(57,208,216,0.15)",
                  }}
                  onMouseEnter={(e) => {
                    if (!submitting) {
                      (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
                      (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 30px rgba(57,208,216,0.25)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!submitting) {
                      (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                      (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 20px rgba(57,208,216,0.15)";
                    }
                  }}
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 flex items-center justify-center">
                        <i className="ri-loader-4-line animate-pulse-soft text-base" />
                      </div>
                      处理中...
                    </>
                  ) : mode === "login" ? "登录" : "创建账号"}
                </button>

                {/* Toggle link */}
                <div className="text-center mt-1">
                  <span className="text-[13px]" style={{ color: "var(--text-muted)" }}>
                    {mode === "login" ? "还没有账号？" : "已有账号？"}
                  </span>
                  <button type="button" onClick={toggleMode}
                    className="text-[13px] font-semibold bg-transparent border-none cursor-pointer ml-1 whitespace-nowrap transition-opacity duration-150 hover-hint"
                    style={{ color: "var(--accent-cyan)" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = "0.8"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = "1"; }}
                  >{mode === "login" ? "立即注册" : "去登录"}</button>
                </div>
              </form>
            </div>
          )}

          {/* Divider + demo link */}
          <div className="mt-7 text-center">
            <div className="flex items-center gap-3.5 mb-3.5">
              <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
              <span className="text-[11px] whitespace-nowrap" style={{ color: "var(--text-muted)" }}>或</span>
              <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
            </div>
            <Link to="/" className="text-[13px] no-underline inline-flex items-center gap-1 transition-colors duration-150 hover-hint"
              style={{ color: "var(--text-muted)" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; }}
            >
              跳过登录，直接体验 Demo
              <div className="w-3 h-3 flex items-center justify-center">
                <i className="ri-arrow-right-line text-xs" />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}