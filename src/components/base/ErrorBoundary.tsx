import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("[ErrorBoundary] Caught error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          width: "100vw",
          background: "var(--terminal-bg)",
          color: "var(--text-primary)",
          fontFamily: "var(--font-sans)",
          gap: 16,
          padding: 40,
        }}>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: "rgba(227,93,93,0.12)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <div style={{ width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="ri-error-warning-line" style={{ fontSize: 24, color: "#E35D5D" }}></i>
            </div>
          </div>
          <div style={{ textAlign: "center", maxWidth: 420 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: "var(--text-primary)" }}>
              页面出现错误
            </h2>
            <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.6, marginBottom: 8 }}>
              应用在渲染过程中遇到了意外错误。这可能是由于数据加载失败或组件异常导致的。
            </p>
            {this.state.error && (
              <details style={{ marginTop: 8, marginBottom: 12 }}>
                <summary style={{ fontSize: 11, color: "var(--text-muted)", cursor: "pointer" }}>
                  查看错误详情
                </summary>
                <pre style={{
                  fontSize: 10,
                  color: "#E35D5D",
                  background: "var(--panel-bg)",
                  padding: 8,
                  borderRadius: 4,
                  marginTop: 4,
                  overflow: "auto",
                  maxHeight: 120,
                  textAlign: "left",
                  fontFamily: "var(--font-mono)",
                }}>
                  {this.state.error.message}
                </pre>
              </details>
            )}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={this.handleReset}
              style={{
                padding: "10px 24px",
                fontSize: 13,
                fontWeight: 600,
                borderRadius: 6,
                border: "none",
                background: "var(--accent-cyan)",
                color: "var(--accent-cyan-contrast)",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              重试
            </button>
            <button
              onClick={() => window.location.reload()}
              style={{
                padding: "10px 24px",
                fontSize: 13,
                fontWeight: 500,
                borderRadius: 6,
                border: "1px solid var(--border)",
                background: "var(--panel-bg)",
                color: "var(--text-secondary)",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              刷新页面
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}