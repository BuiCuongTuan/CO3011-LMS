import { useEffect } from "react";
import { Icon } from "./Icon";
import { Avatar } from "./ui";
import { useApp, HOME_VIEW } from "../context/AppContext";
import { ROLE_NAMES } from "../data/helpers";

// Rich READ-ONLY account info (school-managed data), opened from the sidebar
// mini profile card. Mirrors the original app's settings screen.
export function SettingsModal() {
  const { settingsOpen, setSettingsOpen, people: p, role, go } = useApp();
  useEffect(() => {
    if (!settingsOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSettingsOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [settingsOpen, setSettingsOpen]);
  if (!settingsOpen) return null;

  const rows = [
    ["Họ và tên", p.name],
    [p.codeLabel, p.code],
    ["Email trường", p.email],
    ["Vai trò", ROLE_NAMES[role]],
    ["Đơn vị", p.unit],
  ];
  if (p.cls) rows.push(["Lớp", p.cls]);

  return (
    <div className="modal-back on" onPointerDown={(e) => e.target === e.currentTarget && setSettingsOpen(false)}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Thông tin tài khoản">
        <header>
          <span className="m-ic"><Icon name="settings" size={20} /></span>
          <div className="m-head-tx">
            <h3>Thông tin tài khoản</h3>
            <p>Hồ sơ của bạn trên hệ thống HCMUT Learn.</p>
          </div>
          <button className="x" onClick={() => setSettingsOpen(false)} aria-label="Đóng">
            <Icon name="x" size={16} />
          </button>
        </header>
        <div className="body">
          <div className="acct-hero">
            <Avatar name={p.name} av={p.av} size="xl" />
            <div style={{ position: "relative", zIndex: 1 }}>
              <div className="a-name">{p.name}</div>
              <div className="a-sub">{p.id}</div>
            </div>
            <span className="chip" style={{ marginLeft: "auto", position: "relative", zIndex: 1 }}>{ROLE_NAMES[role]}</span>
          </div>
          <div className="acct-sec first">Thông tin cá nhân</div>
          <div className="acct-rows">
            {rows.map(([k, v]) => (
              <div className="acct-row" key={k}>
                <span className="k">{k}</span>
                <span className="v">{v}</span>
              </div>
            ))}
          </div>
          <div className="acct-note">
            <Icon name="shield" size={16} />
            <span>Thông tin do nhà trường quản lý — bạn không thể tự chỉnh sửa tại đây. Khi đội dự án thống nhất được trường nào được phép sửa, tính năng chỉnh sửa sẽ mở sau.</span>
          </div>
          <div className="acct-help">
            <b>Thông tin chưa đúng?</b>
            <p>Nếu họ tên, mã số hoặc đơn vị của bạn bị sai, hãy liên hệ quản trị viên hệ thống để được cập nhật từ dữ liệu gốc của trường.</p>
            <a className="btn soft sm" href="mailto:admin@hcmut.edu.vn?subject=HCMUT%20Learn%20—%20sai%20thông%20tin%20tài%20khoản">
              <Icon name="mail" size={15} /> Liên hệ Admin
            </a>
          </div>
          <div className="modal-foot">
            <button className="btn ghost" onClick={() => setSettingsOpen(false)}>
              Đóng
            </button>
            <button
              className="btn"
              onClick={() => {
                setSettingsOpen(false);
                go(HOME_VIEW[role]);
              }}
            >
              Về trang chủ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
