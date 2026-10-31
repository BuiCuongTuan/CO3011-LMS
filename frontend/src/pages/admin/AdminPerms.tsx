import { useState } from "react";
import { Icon } from "../../components/Icon";
import { RoleDonut, GrowthChart } from "./AdminHome";
import { Journey } from "../../components/Journey";
import { Switch } from "../../components/ui";
import { useApp } from "../../context/AppContext";

// [capability, student, lecturer, admin] — admin column is locked on.
const PERMS: [string, boolean, boolean, boolean][] = [
  ["Đăng nhập email + OTP", true, true, true],
  ["Xem & tải tài liệu môn học", true, true, true],
  ["Nộp bài tập / làm quiz", true, false, false],
  ["Xem điểm & phản hồi cá nhân", true, false, false],
  ["Tạo môn học", false, true, false],
  ["Đăng tài liệu theo môn", false, true, false],
  ["Tạo bài tập file / quiz", false, true, false],
  ["Bật/tắt cho phép nộp trễ theo bài", false, true, false],
  ["Chấm bài & nhập phản hồi", false, true, false],
  ["Xem bảng điểm của lớp", false, true, false],
  ["Quản lý tài khoản người dùng", false, false, true],
  ["Phân quyền theo vai trò", false, false, true],
];

const ROLE_META: Record<string, { icon: string; desc: string }> = {
  "Sinh viên": { icon: "grad", desc: "Xem tài liệu, nộp bài, làm quiz và xem điểm cá nhân." },
  "Giảng viên": { icon: "book", desc: "Quản lý môn phụ trách: tài liệu, bài tập, chấm bài và bảng điểm lớp." },
  "Admin": { icon: "shield", desc: "Quản lý tài khoản và phân quyền ở mức hệ thống." },
};

export default function AdminPerms() {
  const { users, toast } = useApp();
  const [sel, setSel] = useState("Giảng viên");
  const [matrix, setMatrix] = useState(PERMS);
  const roleIdx = sel === "Sinh viên" ? 1 : sel === "Giảng viên" ? 2 : 3;

  const toggle = (rowIdx: number, colIdx: number) => {
    setMatrix((m) => m.map((r, i) => (i === rowIdx ? (r.map((v, j) => (j === colIdx ? !v : v)) as [string, boolean, boolean, boolean]) : r)));
  };

  return (
    <>
      <Journey />
      <div className="page-head">
        <div>
          <h3>Phân quyền vai trò</h3>
          <p>Ma trận quyền theo 3 vai trò đã chốt với giảng viên (29/9/2026). Mỗi tài khoản chỉ thuộc 1 vai trò. Chọn một vai trò bên dưới để xem và chỉnh quyền của vai trò đó.</p>
        </div>
      </div>
      <div className="perm-cards">
        {["Sinh viên", "Giảng viên", "Admin"].map((r) => (
          <div
            key={r}
            className={"perm-card" + (sel === r ? " on" : "")}
            role="button"
            tabIndex={0}
            aria-pressed={sel === r}
            onClick={() => setSel(r)}
            onKeyDown={(e) => e.key === "Enter" && setSel(r)}
          >
            <span className="pc-ic"><Icon name={ROLE_META[r].icon} size={20} /></span>
            <div>
              <b>{r}</b>
              <span>{users.filter((u) => u.role === r).length} tài khoản · {ROLE_META[r].desc}</span>
            </div>
            {sel === r && (
              <span className="pc-check"><Icon name="check" size={14} /></span>
            )}
          </div>
        ))}
      </div>
      <div className="card table-wrap" style={{ marginTop: 16 }}>
        <table>
          <thead>
            <tr>
              <th>Năng lực hệ thống</th>
              <th>Sinh viên</th>
              <th>Giảng viên</th>
              <th>Admin</th>
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, i) => (
              <tr key={row[0]}>
                <td data-l="Năng lực" className="cell-main">
                  <b style={{ fontWeight: 600 }}>{row[0]}</b>
                </td>
                {[1, 2, 3].map((c) => {
                  const editable = c === roleIdx && roleIdx !== 3;
                  return (
                    <td key={c} data-l={["", "Sinh viên", "Giảng viên", "Admin"][c]}>
                      <span style={{ display: "flex", justifyContent: "center", opacity: c === roleIdx || roleIdx === 3 ? 1 : 0.45 }}>
                        {c === 3 ? (
                          row[3] ? (
                            <Icon name="check" size={17} />
                          ) : (
                            <span style={{ color: "var(--muted)" }}>—</span>
                          )
                        ) : editable ? (
                          <Switch checked={row[c] === true} onChange={() => toggle(i, c)} ariaLabel={row[0] + " — " + sel} />
                        ) : row[c] ? (
                          <Icon name="check" size={17} />
                        ) : (
                          <span style={{ color: "var(--muted)" }}>—</span>
                        )}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 14 }}>
        <button className="btn" onClick={() => toast("<b>Đã lưu thay đổi phân quyền</b> cho vai trò " + sel + ". Thay đổi áp dụng ngay cho các tài khoản thuộc vai trò này.", "shield")}>
          <Icon name="check" size={15} /> Lưu thay đổi
        </button>
      </div>
      <div className="grid c2" style={{ marginTop: 20 }}>
        <div className="card pad">
          <b style={{ fontSize: 15.5, display: "flex", alignItems: "center", gap: 8 }}>
            <Icon name="key" size={17} /> Cơ chế xác thực
          </b>
          <p style={{ fontSize: 13.5, color: "var(--muted)", margin: "8px 0 0", lineHeight: 1.6 }}>
            Đăng nhập bằng email trường (@hcmut.edu.vn) + mã OTP 6 số gửi về email. Không dùng SSO trong phạm vi đồ án; mã OTP demo: <b style={{ color: "var(--ink)" }}>123456</b>.
          </p>
        </div>
        <div className="card pad">
          <b style={{ fontSize: 15.5, display: "flex", alignItems: "center", gap: 8 }}>
            <Icon name="alert" size={17} /> Ngoài phạm vi hệ thống
          </b>
          <p style={{ fontSize: 13.5, color: "var(--muted)", margin: "8px 0 0", lineHeight: 1.6 }}>
            Đăng ký môn học &amp; học phí, ứng dụng di động native, chat thời gian thực, thông báo qua email và xuất Excel/PDF không thuộc phạm vi đồ án CO3011.
          </p>
        </div>
      </div>
    </>
  );
}

export { RoleDonut, GrowthChart };
