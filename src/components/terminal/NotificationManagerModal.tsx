import { useState } from "react";
import type { AlertRule } from "@/hooks/useWatchlist";

interface NotificationManagerModalProps {
  open: boolean;
  onClose: () => void;
  alerts: AlertRule[];
  loading: boolean;
  error: string | null;
  onToggleAlert: (id: number, enabled: boolean) => Promise<void>;
  onDeleteAlert: (id: number) => Promise<void>;
  onToast?: (msg: string, type?: "success" | "info") => void;
}

type FilterTab = "all" | "enabled" | "disabled";

export default function NotificationManagerModal({
  open,
  onClose,
  alerts,
  loading,
  error,
  onToggleAlert,
  onDeleteAlert,
  onToast,
}: NotificationManagerModalProps) {
  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  if (!open) return null;

  const filteredAlerts = alerts.filter((a) => {
    if (filterTab === "enabled") return a.enabled;
    if (filterTab === "disabled") return !a.enabled;
    return true;
  });

  const enabledCount = alerts.filter((a) => a.enabled).length;
  const disabledCount = alerts.filter((a) => !a.enabled).length;

  const handleToggle = async (id: number, enabled: boolean) => {
    setTogglingId(id);
    try {
      await onToggleAlert(id, enabled);
      onToast?.(enabled ? "预警已启用" : "预警已停用", "success");
    } catch {
      onToast?.("操作失败，请重试", "info");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      await onDeleteAlert(id);
      setConfirmDeleteId(null);
      onToast?.("预警规则已删除", "success");
    } catch {
      onToast?.("删除失败，请重试", "info");
    } finally {
      setDeletingId(null);
    }
  };

  const tabs: { key: FilterTab; label: string; count: number }[] = [
    { key: "all", label: "全部", count: alerts.length },
    { key: "enabled", label: "已启用", count: enabledCount },
    { key: "disabled", label: "已禁用", count: disabledCount },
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
          width: 480,
          maxWidth: "92vw",
          maxHeight: "80vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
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
              <i className="ri-notification-3-line" style={{ fontSize: 16, color: "var(--accent-cyan)" }}></i>
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>通知管理</span>
            <span
              style={{
                fontSize: 10,
                color: "var(--text-muted)",
                background: "var(--panel-bg)",
                padding: "1px 7px",
                borderRadius: 10,
                fontFamily: "var(--font-mono)",
              }}
            >
              {alerts.length} 条规则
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

        {/* Filter Tabs */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            padding: "8px 18px",
            borderBottom: "1px solid var(--border-subtle)",
            flexShrink: 0,
          }}
        >
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilterTab(tab.key)}
              style={{
                padding: "4px 14px",
                fontSize: 11,
                fontWeight: 500,
                borderRadius: 4,
                border: filterTab === tab.key ? "1px solid var(--accent-cyan)" : "1px solid transparent",
                background: filterTab === tab.key ? "var(--accent-cyan-dim)" : "transparent",
                color: filterTab === tab.key ? "var(--accent-cyan)" : "var(--text-muted)",
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 0.12s",
              }}
              onMouseEnter={(e) => {
                if (filterTab !== tab.key) {
                  (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
                }
              }}
              onMouseLeave={(e) => {
                if (filterTab !== tab.key) {
                  (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
                }
              }}
            >
              {tab.label}
              <span style={{ marginLeft: 4, opacity: 0.6, fontSize: 10 }}>{tab.count}</span>
            </button>
          ))}
        </div>

        {/* Alert List */}
        <div
          style={{
            flex: 1,
            overflow: "auto",
            padding: "8px 18px 14px",
          }}
        >
          {loading ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "40px 0",
                gap: 10,
              }}
            >
              <div style={{ width: 16, height: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className="ri-loader-4-line" style={{ fontSize: 16, color: "var(--accent-cyan)", animation: "spin 1s linear infinite" }}></i>
              </div>
              <span style={{ fontSize: 11, color: "var(--text-muted)" }}>加载中...</span>
            </div>
          ) : error ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "40px 0",
                gap: 10,
              }}
            >
              <div style={{ width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className="ri-error-warning-line" style={{ fontSize: 22, color: "var(--warning)" }}></i>
              </div>
              <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{error}</span>
            </div>
          ) : filteredAlerts.length === 0 ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "40px 0",
                gap: 8,
              }}
            >
              <div style={{ width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className="ri-notification-off-line" style={{ fontSize: 22, color: "var(--text-muted)", opacity: 0.5 }}></i>
              </div>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                {filterTab === "all" ? "暂无预警规则" : filterTab === "enabled" ? "没有已启用的预警" : "没有已禁用的预警"}
              </span>
              <span style={{ fontSize: 10, color: "var(--text-muted)", opacity: 0.6 }}>
                在右侧面板「盯盘预警」中创建新规则
              </span>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {filteredAlerts.map((alert) => {
                const isToggling = togglingId === alert.id;
                const isDeleting = deletingId === alert.id;
                const showConfirm = confirmDeleteId === alert.id;

                return (
                  <div
                    key={alert.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "8px 12px",
                      background: "var(--panel-bg)",
                      borderRadius: 6,
                      border: `1px solid ${alert.enabled ? "var(--border-subtle)" : "transparent"}`,
                      opacity: alert.enabled ? 1 : 0.55,
                      transition: "all 0.15s",
                    }}
                  >
                    {/* Left: icon + info */}
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 10, minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 6,
                          background: alert.enabled ? "var(--accent-cyan-dim)" : "var(--surface-hover)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <div style={{ width: 14, height: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <i
                            className={alert.enabled ? "ri-notification-3-fill" : "ri-notification-off-line"}
                            style={{ fontSize: 13, color: alert.enabled ? "var(--accent-cyan)" : "var(--text-muted)" }}
                          ></i>
                        </div>
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: alert.enabled ? "var(--text-primary)" : "var(--text-secondary)", marginBottom: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {alert.label}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span
                            style={{
                              fontSize: 9,
                              color: "var(--accent-cyan)",
                              background: "var(--accent-cyan-dim)",
                              padding: "1px 5px",
                              borderRadius: 3,
                              fontFamily: "var(--font-mono)",
                              fontWeight: 500,
                            }}
                          >
                            {alert.symbol_code || "510300"}
                          </span>
                          <span style={{ fontSize: 10, color: "var(--text-muted)" }}>{alert.condition_text}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: toggle + delete */}
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                      {/* Toggle switch */}
                      <button
                        onClick={() => handleToggle(alert.id, !alert.enabled)}
                        disabled={isToggling}
                        style={{
                          width: 34,
                          height: 18,
                          borderRadius: 9,
                          border: "none",
                          background: alert.enabled ? "var(--accent-cyan)" : "var(--border)",
                          cursor: isToggling ? "not-allowed" : "pointer",
                          position: "relative",
                          padding: 0,
                          opacity: isToggling ? 0.6 : 1,
                          transition: "background 0.2s",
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
                            left: alert.enabled ? 18 : 2,
                            transition: "left 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)",
                            boxShadow: isToggling ? "0 0 5px rgba(57,208,216,0.5)" : "0 1px 2px rgba(0,0,0,0.2)",
                          }}
                        />
                      </button>

                      {/* Delete */}
                      {showConfirm ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                          <button
                            onClick={() => handleDelete(alert.id)}
                            disabled={isDeleting}
                            style={{
                              padding: "3px 8px",
                              fontSize: 10,
                              fontWeight: 500,
                              borderRadius: 3,
                              border: "none",
                              background: "#F85149",
                              color: "#fff",
                              cursor: isDeleting ? "not-allowed" : "pointer",
                              whiteSpace: "nowrap",
                              opacity: isDeleting ? 0.6 : 1,
                            }}
                          >
                            {isDeleting ? "..." : "确认"}
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            style={{
                              padding: "3px 6px",
                              fontSize: 10,
                              borderRadius: 3,
                              border: "1px solid var(--border)",
                              background: "transparent",
                              color: "var(--text-muted)",
                              cursor: "pointer",
                              whiteSpace: "nowrap",
                            }}
                          >
                            取消
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(alert.id)}
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 4,
                            border: "1px solid transparent",
                            background: "transparent",
                            color: "var(--text-muted)",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            transition: "all 0.12s",
                          }}
                          onMouseEnter={(e) => {
                            (e.currentTarget as HTMLElement).style.color = "#F85149";
                            (e.currentTarget as HTMLElement).style.background = "rgba(248,81,73,0.08)";
                            (e.currentTarget as HTMLElement).style.borderColor = "rgba(248,81,73,0.2)";
                          }}
                          onMouseLeave={(e) => {
                            (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
                            (e.currentTarget as HTMLElement).style.background = "transparent";
                            (e.currentTarget as HTMLElement).style.borderColor = "transparent";
                          }}
                        >
                          <div style={{ width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <i className="ri-delete-bin-line" style={{ fontSize: 12 }}></i>
                          </div>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            padding: "10px 18px",
            borderTop: "1px solid var(--border-subtle)",
            flexShrink: 0,
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: "6px 18px",
              fontSize: 11,
              fontWeight: 500,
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
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}