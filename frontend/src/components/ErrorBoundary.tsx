import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { Icon } from "./Icon";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[React ErrorBoundary caught an unhandled error]:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          style={{
            minHeight: "60vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "32px 16px",
          }}
        >
          <div
            className="card pad"
            style={{
              maxWidth: 540,
              width: "100%",
              textAlign: "center",
              boxShadow: "var(--shadow-lg)",
              border: "1px solid var(--line)",
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: "var(--red-soft)",
                color: "var(--red)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
              }}
            >
              <Icon name="alert" size={28} />
            </div>

            <h3 style={{ margin: "0 0 8px", fontSize: 20 }}>Đã xảy ra sự cố không mong muốn</h3>
            <p style={{ color: "var(--muted)", fontSize: 14, margin: "0 0 20px" }}>
              Một phần giao diện gặp lỗi xử lý. Bạn có thể thử khôi phục hoặc tải lại trang web để tiếp tục.
            </p>

            {this.state.error?.message ? (
              <div
                style={{
                  background: "var(--surface-2)",
                  padding: "10px 14px",
                  borderRadius: 8,
                  fontSize: 12.5,
                  color: "var(--ink-2)",
                  textAlign: "left",
                  marginBottom: 20,
                  fontFamily: "monospace",
                  overflowX: "auto",
                  border: "1px solid var(--line)",
                }}
              >
                <b>Chi tiết:</b> {this.state.error.message}
              </div>
            ) : null}

            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <button className="btn soft" onClick={this.handleReset}>
                Thử lại
              </button>
              <button className="btn" onClick={() => window.location.reload()}>
                Tải lại trang
              </button>
              <button
                className="btn ghost"
                onClick={() => {
                  this.handleReset();
                  window.location.href = "/";
                }}
              >
                Về trang chủ
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

