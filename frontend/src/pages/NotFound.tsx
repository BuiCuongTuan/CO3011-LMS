import { useNavigate } from "react-router-dom";
import { Icon } from "../components/Icon";
import { useAuth } from "../context/AuthContext";
import { HOME_ROUTES } from "../routes/navigation";

export default function NotFound() {
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();

  const handleGoHome = () => {
    if (isAuthenticated && role) {
      navigate(HOME_ROUTES[role]);
    } else {
      navigate("/login");
    }
  };

  return (
    <div
      style={{
        minHeight: "70vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 16px",
      }}
    >
      <div
        className="card pad"
        style={{
          maxWidth: 500,
          width: "100%",
          textAlign: "center",
          border: "1px solid var(--line)",
          boxShadow: "var(--shadow-md)",
        }}
      >
        <div
          style={{
            fontSize: 72,
            fontWeight: 800,
            color: "var(--brand-ink)",
            lineHeight: 1,
            marginBottom: 12,
            letterSpacing: "-2px",
          }}
        >
          404
        </div>

        <h3 style={{ fontSize: 20, margin: "0 0 8px" }}>Không tìm thấy trang yêu cầu</h3>
        <p style={{ color: "var(--muted)", fontSize: 14, margin: "0 0 24px" }}>
          Đường dẫn bạn vừa truy cập không tồn tại, đã bị đổi tên hoặc tài nguyên đã được chuyển sang vị trí khác.
        </p>

        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn soft" onClick={() => navigate(-1)}>
            <Icon name="chevL" size={16} /> Quay lại
          </button>
          <button className="btn" onClick={handleGoHome}>
            Về trang chủ
          </button>
        </div>
      </div>
    </div>
  );
}

