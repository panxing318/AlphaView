interface ShortcutGroup {
  category: string;
  icon: string;
  items: { keys: string[]; label: string }[];
}

const shortcuts: ShortcutGroup[] = [
  {
    category: "标的选择",
    icon: "ri-search-line",
    items: [
      { keys: ["Ctrl", "K"], label: "全局搜索" },
      { keys: ["↑", "↓"], label: "切换自选标的" },
      { keys: ["Enter"], label: "选中当前标的" },
      { keys: ["Tab"], label: "切换市场分类" },
    ],
  },
  {
    category: "图表操作",
    icon: "ri-line-chart-line",
    items: [
      { keys: ["←", "→"], label: "平移时间轴" },
      { keys: ["Ctrl", "滚轮"], label: "缩放K线" },
      { keys: ["1", "~", "4"], label: "切换单/双/四屏布局" },
      { keys: ["Space"], label: "切换多屏焦点面板" },
      { keys: ["F"], label: "十字光标开关" },
    ],
  },
  {
    category: "周期切换",
    icon: "ri-time-line",
    items: [
      { keys: ["D"], label: "日线" },
      { keys: ["W"], label: "周线" },
      { keys: ["M"], label: "月线" },
      { keys: ["H"], label: "60分钟线" },
      { keys: ["T"], label: "15分钟线" },
      { keys: ["F5"], label: "5分钟线" },
    ],
  },
  {
    category: "指标控制",
    icon: "ri-bar-chart-horizontal-line",
    items: [
      { keys: ["Alt", "M"], label: "切换 MA 均线" },
      { keys: ["Alt", "C"], label: "切换 MACD" },
      { keys: ["Alt", "R"], label: "切换 RSI" },
      { keys: ["Alt", "V"], label: "切换成交量" },
      { keys: ["Alt", "B"], label: "切换布林带" },
    ],
  },
  {
    category: "预警与工具",
    icon: "ri-notification-3-line",
    items: [
      { keys: ["Alt", "A"], label: "添加盯盘预警" },
      { keys: ["Ctrl", "R"], label: "手动刷新行情" },
      { keys: ["Ctrl", "S"], label: "打开图表设置" },
      { keys: ["Ctrl", "I"], label: "打开指标偏好" },
      { keys: ["?"], label: "显示快捷键面板" },
    ],
  },
];

interface KeyboardShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function KeyboardShortcutsModal({ open, onClose }: KeyboardShortcutsModalProps) {
  if (!open) return null;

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
          width: 560,
          maxWidth: "94vw",
          maxHeight: "82vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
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
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="ri-keyboard-box-line" style={{ fontSize: 16, color: "var(--accent-cyan)" }}></i>
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>键盘快捷键</span>
            <span
              style={{
                fontSize: 10,
                color: "var(--text-muted)",
                background: "var(--panel-bg)",
                padding: "1px 8px",
                borderRadius: 10,
              }}
            >
              按 ? 随时呼出
            </span>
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
        <div style={{ flex: 1, overflow: "auto", padding: "14px 18px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {shortcuts.map((group) => (
              <div key={group.category}>
                {/* Category header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    marginBottom: 8,
                  }}
                >
                  <div style={{ width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <i className={group.icon} style={{ fontSize: 11, color: "var(--accent-cyan)" }}></i>
                  </div>
                  <span
                    style={{
                      fontSize: 10.5,
                      fontWeight: 600,
                      color: "var(--text-muted)",
                      textTransform: "uppercase",
                      letterSpacing: 0.6,
                    }}
                  >
                    {group.category}
                  </span>
                </div>

                {/* Shortcut rows */}
                <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  {group.items.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "5px 10px",
                        borderRadius: 4,
                        transition: "background 0.08s",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.background = "var(--panel-bg)";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.background = "transparent";
                      }}
                    >
                      <span style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>{item.label}</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                        {item.keys.map((key, ki) => (
                          <span key={ki} style={{ display: "flex", alignItems: "center", gap: 3 }}>
                            <kbd
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                minWidth: 22,
                                height: 20,
                                padding: "0 5px",
                                fontSize: 9.5,
                                fontWeight: 600,
                                fontFamily: "var(--font-mono)",
                                color: "var(--text-primary)",
                                background: "var(--panel-bg)",
                                border: "1px solid var(--border)",
                                borderRadius: 3,
                                boxShadow: "0 1px 0 var(--border)",
                              }}
                            >
                              {key}
                            </kbd>
                            {ki < item.keys.length - 1 && (
                              <span style={{ fontSize: 9, color: "var(--text-muted)", margin: "0 1px" }}>+</span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Footer hint */}
          <div
            style={{
              marginTop: 16,
              padding: "8px 10px",
              background: "var(--panel-bg)",
              borderRadius: 6,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div style={{ width: 14, height: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="ri-information-line" style={{ fontSize: 13, color: "var(--accent-cyan)" }}></i>
            </div>
            <span style={{ fontSize: 10.5, color: "var(--text-muted)" }}>
              快捷键在终端主面板上全局生效。按 <kbd style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 16, height: 16, padding: "0 4px", fontSize: 9, fontWeight: 600, fontFamily: "var(--font-mono)", color: "var(--accent-cyan)", background: "var(--accent-cyan-dim)", border: "1px solid var(--border)", borderRadius: 2 }}>?</kbd> 键随时呼出此面板。
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}