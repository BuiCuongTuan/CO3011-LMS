import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Icon } from "../../components/Icon";
import { Avatar, Dropdown, MiniStat, StatusChip } from "../../components/ui";
import { useApp } from "../../context/AppContext";
import type { AdminUser } from "../../types";

const PAGE_SIZE = 5;
const AVS = ["av-1", "av-2", "av-3", "av-4", "av-5", "av-6"];

function UserModalBody({ user }: { user: AdminUser | null }) {
  const app = useApp();
  const [name, setName] = useState(user ? user.name : "");
  const [email, setEmail] = useState(user ? user.email : "");
  const [code, setCode] = useState(user ? user.code : "");
  const [role, setRole] = useState(user ? user.role : "Sinh viên");
  const [active, setActive] = useState(user ? (user.active ? "active" : "locked") : "active");
  const save = () => {
    if (!name.trim() || !email.trim() || !code.trim()) {
      app.toast("<b>Thiếu thông tin</b> — hãy nhập đủ họ tên, email và mã số.", "alert");
      return;
    }
    if (user) {
      app.setUsers((list) => list.map((u) => (u === user ? { ...u, name: name.trim(), email: email.trim(), code: code.trim().toUpperCase(), role, active: active === "active" } : u)));
      app.toast("Đã cập nhật tài khoản <b>" + email.trim() + "</b>.", "checkCircle");
    } else {
      app.setUsers((list) => [
        { name: name.trim(), email: email.trim(), code: code.trim().toUpperCase(), role, last: "Chưa đăng nhập", active: active === "active", av: AVS[list.length % AVS.length] },
        ...list,
      ]);
      app.toast("Đã tạo tài khoản <b>" + email.trim() + "</b> — người dùng đăng nhập bằng email + OTP.", "checkCircle");
    }
    app.closeModal();
  };
  return (
    <>
      <div className="form-sec first">
        <div className="form-sec-t">Thông tin tài khoản</div>
        <div className="field">
          <label>Họ và tên</label>
          <input placeholder="VD: Nguyễn Văn A" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label>Email trường</label>
          <input type="email" placeholder="ten@hcmut.edu.vn" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="grid c2" style={{ gap: 12 }}>
          <div className="field">
            <label>Mã số (MSSV / MSGV / mã quản trị)</label>
            <input placeholder="VD: 2211234" value={code} onChange={(e) => setCode(e.target.value)} />
          </div>
          <div className="field">
            <label>Vai trò</label>
            <Dropdown value={role} onChange={setRole} options={["Sinh viên", "Giảng viên", "Admin"].map((r) => ({ v: r, t: r }))} />
          </div>
        </div>
      </div>
      <div className="form-sec">
        <div className="form-sec-t">Trạng thái đăng nhập</div>
        <div className="field" style={{ marginBottom: 0 }}>
          <label>Trạng thái</label>
          <Dropdown
            value={active}
            onChange={setActive}
            options={[
              { v: "active", t: "Đang hoạt động" },
              { v: "locked", t: "Đã khóa" },
            ]}
          />
        </div>
      </div>
      <p className="note" style={{ marginTop: 14 }}>
        Mỗi tài khoản chỉ gắn với đúng 1 vai trò. Sinh viên và giảng viên thường được import hàng loạt từ dữ liệu của trường khi bắt đầu học kỳ.
      </p>
      <div className="modal-foot">
        <button className="btn ghost" onClick={app.closeModal}>Hủy</button>
        <button className="btn" onClick={save}>
          <Icon name="check" size={15} /> {user ? "Lưu thay đổi" : "Tạo tài khoản"}
        </button>
      </div>
    </>
  );
}

export default function AdminUsers() {
  const app = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramFilter = searchParams.get("filter");
  const { users, setUsers, openModal, openConfirm, toast, userFilter, setUserFilter } = app;
  const filter = paramFilter || userFilter;
  const setFilter = (v: string) => {
    setUserFilter(v);
    if (v && v !== "Tất cả") {
      setSearchParams({ filter: v });
    } else {
      setSearchParams({});
    }
  };
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const locked = users.filter((u) => !u.active).length;
  const filtered = useMemo(
    () =>
      users.filter((u) => {
        if (filter === "locked" ? u.active : filter !== "Tất cả" && u.role !== filter) return false;
        if (status === "active" && !u.active) return false;
        if (status === "locked" && u.active) return false;
        const t = q.trim().toLowerCase();
        if (t && !(u.name + " " + u.email + " " + u.code).toLowerCase().includes(t)) return false;
        return true;
      }),
    [users, filter, status, q]
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const rows = filtered.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE);

  const openUser = (user: AdminUser | null) =>
    openModal({
      icon: "users",
      title: user ? "Chỉnh sửa tài khoản" : "Thêm tài khoản mới",
      desc: user
        ? "Cập nhật thông tin, vai trò và trạng thái đăng nhập của tài khoản này."
        : "Tài khoản đăng nhập bằng email trường + mã OTP, mỗi tài khoản gắn với đúng 1 vai trò.",
      body: <UserModalBody user={user} />,
    });

  const toggleLock = (u: AdminUser) => {
    if (u.active) {
      openConfirm({
        title: "Khóa tài khoản này?",
        desc: "Người dùng " + u.email + " sẽ không thể đăng nhập cho đến khi được mở khóa lại.",
        confirmLabel: "Khóa tài khoản",
        danger: true,
        onConfirm: () => {
          setUsers((list) => list.map((x) => (x === u ? { ...x, active: false } : x)));
          toast("Đã <b>khóa</b> tài khoản " + u.email + " — người dùng sẽ không đăng nhập được.", "shield");
        },
      });
    } else {
      setUsers((list) => list.map((x) => (x === u ? { ...x, active: true } : x)));
      toast("Đã <b>mở khóa</b> tài khoản " + u.email, "shield");
    }
  };

  const statFilter = (key: string) => (
    <div
      className={"mini stat-click" + (filter === key ? " stat-on" : "")}
      role="button"
      tabIndex={0}
      onClick={() => { setFilter(key); setPage(1); }}
      onKeyDown={(e) => e.key === "Enter" && (setFilter(key), setPage(1))}
    >
      <span className="ic"><Icon name={key === "Tất cả" ? "users" : key === "Sinh viên" ? "grad" : key === "Giảng viên" ? "book" : "alert"} size={19} /></span>
      <span style={{ minWidth: 0 }}>
        <span className="t2" style={{ display: "block" }}>
          {key === "Tất cả" ? users.length : key === "locked" ? locked : users.filter((u) => u.role === key).length}
        </span>
        <span className="t1" style={{ display: "block" }}>
          {key === "Tất cả" ? "Tất cả tài khoản" : key === "locked" ? "Tài khoản bị khóa" : "Tài khoản " + key.toLowerCase()}
        </span>
      </span>
    </div>
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h3>Quản lý tài khoản</h3>
          <p>{users.length} tài khoản · Đăng nhập bằng email trường + OTP, mỗi tài khoản 1 vai trò.</p>
        </div>
        <button className="btn" onClick={() => openUser(null)}>
          <Icon name="plus" size={16} /> Thêm tài khoản
        </button>
      </div>
      <div className="mini-row" style={{ marginBottom: 16 }}>
        <MiniStat icon="users" t1="Tổng tài khoản" t2={users.length + " tài khoản · 3 vai trò"} />
        <MiniStat icon="checkCircle" t1="Đang hoạt động" t2={users.length - locked + " tài khoản đăng nhập được"} />
        <MiniStat icon="alert" t1="Đang khóa" t2={locked + " tài khoản · cần xem xét"} />
      </div>
      <div className="mini-row" style={{ marginBottom: 16 }}>
        {statFilter("Tất cả")}
        {statFilter("Sinh viên")}
        {statFilter("Giảng viên")}
        {statFilter("locked")}
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16, alignItems: "center" }}>
        <div className="search-box" style={{ marginLeft: 0, minWidth: 230, flex: 1, maxWidth: 340 }}>
          <Icon name="search" size={16} />
          <input placeholder="Tìm theo tên, email, mã số…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </div>
        <Dropdown
          value={filter}
          onChange={(v) => { setFilter(v); setPage(1); }}
          options={[
            { v: "Tất cả", t: "Mọi vai trò" },
            { v: "Sinh viên", t: "Sinh viên" },
            { v: "Giảng viên", t: "Giảng viên" },
            { v: "Admin", t: "Admin" },
          ]}
        />
        <Dropdown
          value={status}
          onChange={(v) => { setStatus(v); setPage(1); }}
          options={[
            { v: "all", t: "Mọi trạng thái" },
            { v: "active", t: "Đang hoạt động" },
            { v: "locked", t: "Đã khóa" },
          ]}
        />
      </div>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Người dùng</th>
              <th>Mã số</th>
              <th>Vai trò</th>
              <th>Đăng nhập gần nhất</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((u) => (
                <tr key={u.email}>
                  <td data-l="Người dùng" className="cell-main">
                    <span style={{ display: "flex", alignItems: "center", gap: 11, minWidth: 0 }}>
                      <Avatar name={u.name} av={u.av} size="sm" />
                      <span style={{ minWidth: 0 }}>
                        <b className="clamp1" style={{ display: "block", maxWidth: 230 }} title={u.name}>{u.name}</b>
                        <span className="clamp1" style={{ display: "block", maxWidth: 230, fontSize: 12.5, color: "var(--muted)" }} title={u.email}>{u.email}</span>
                      </span>
                    </span>
                  </td>
                  <td data-l="Mã số"><span className="mono">{u.code}</span></td>
                  <td data-l="Vai trò">
                    <StatusChip tone={u.role === "Admin" ? "amber" : u.role === "Giảng viên" ? "blue" : "green"}>{u.role}</StatusChip>
                  </td>
                  <td data-l="Đăng nhập gần nhất">
                    <span style={{ whiteSpace: "nowrap" }} dangerouslySetInnerHTML={{ __html: u.last.replace(", ", ",<br>") }} />
                  </td>
                  <td data-l="Trạng thái">
                    <StatusChip tone={u.active ? "green" : "red"}>{u.active ? "Đang hoạt động" : "Đã khóa"}</StatusChip>
                  </td>
                  <td data-l="Thao tác">
                    <span style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                      <button className="btn ghost sm" onClick={() => openUser(u)}>
                        <Icon name="edit" size={14} /> Sửa
                      </button>
                      <button className={"btn sm " + (u.active ? "danger" : "soft")} onClick={() => toggleLock(u)}>
                        {u.active ? "Khóa" : "Mở khóa"}
                      </button>
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="cell-main" style={{ textAlign: "center", color: "var(--muted)", padding: 30 }}>
                  Không tìm thấy tài khoản phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <div className="pager">
          <span>
            Hiển thị {rows.length} / {filtered.length} tài khoản
          </span>
          <span style={{ display: "inline-flex", gap: 6 }}>
            <button className="btn ghost sm" disabled={cur <= 1} onClick={() => setPage(cur - 1)}>
              <Icon name="chevL" size={14} /> Trước
            </button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button key={p} className={"btn sm " + (p === cur ? "" : "ghost")} onClick={() => setPage(p)}>
                {p}
              </button>
            ))}
            <button className="btn ghost sm" disabled={cur >= pages} onClick={() => setPage(cur + 1)}>
              Sau <Icon name="chevR" size={14} />
            </button>
          </span>
        </div>
      </div>
      <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 10 }}>
        Tài khoản sinh viên/giảng viên thường được import hàng loạt từ dữ liệu của trường khi bắt đầu học kỳ.
      </p>
    </>
  );
}
