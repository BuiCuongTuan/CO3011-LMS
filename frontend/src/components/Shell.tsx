import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Icon, IconSolid } from "./Icon";
import { ErrorBoundary } from "./ErrorBoundary";
import { ApiNotice } from './ApiNotice';
import { Avatar } from "./ui";
import { NotifItem } from "./NotifItem";
import { SettingsModal } from "./SettingsModal";
import { DemoRoleSwitcher } from './DemoRoleSwitcher';
import { useApp, TITLES } from "../context/AppContext";
import { avFor, initials } from "../data/helpers";
import type { Assignment, Notification, Role, View } from "../types";

const NAVS: Record<Role, { label: string; items: { view: View; icon: string; name: string; badge?: (s: { assignments: Assignment[]; notifs: Notification[]; unreadNotifCount?: number; myCourses: string[] }) => number }[] }[]> = {
  student: [
    {
      label: "Chung",
      items: [
        { view: "s-home", icon: "grid", name: "Tổng quan" },
        { view: "s-courses", icon: "book", name: "Môn học của tôi" },
        { view: "s-quizzes", icon: "zap", name: "Trắc nghiệm" },
        { view: "s-assign", icon: "clipboard", name: "Bài tập", badge: (s) => s.assignments.filter((a) => a.mine.state === "todo").length },
        { view: "s-grades", icon: "star", name: "Điểm & phản hồi" },
        { view: "s-notifs", icon: "bell", name: "Thông báo", badge: (s) => s.unreadNotifCount ?? s.notifs.filter((n) => n.unread).length },
      ],
    },
  ],
  lecturer: [
    {
      label: "Giảng dạy",
      items: [
        { view: "l-home", icon: "grid", name: "Tổng quan" },
        { view: "l-courses", icon: "book", name: "Môn học phụ trách" },
        { view: "l-quizzes", icon: "zap", name: "Trắc nghiệm" },
        {
          view: "l-grade", icon: "edit", name: "Chấm bài",
          badge: (s) => s.assignments.filter((a) => s.myCourses.includes(a.course)).reduce((n, a) => n + a.subs.filter((x) => x[3] !== "none" && x[4] === null).length, 0),
        },
        { view: "l-book", icon: "chart", name: "Bảng điểm tổng hợp" },
        { view: "s-notifs", icon: "bell", name: "Thông báo", badge: (s) => s.unreadNotifCount ?? s.notifs.filter((n) => n.unread).length },
      ],
    },
  ],
  admin: [
    {
      label: "Quản trị hệ thống",
      items: [
        { view: "a-home", icon: "grid", name: "Tổng quan hệ thống" },
        { view: "a-users", icon: "users", name: "Quản lý tài khoản" },
        { view: "a-import", icon: "book", name: "Import danh sách lớp" },
        { view: "a-perms", icon: "shield", name: "Phân quyền vai trò" },
        { view: "s-notifs", icon: "bell", name: "Thông báo", badge: (s) => s.unreadNotifCount ?? s.notifs.filter((n) => n.unread).length },
      ],
    },
  ],
};

function isActive(itemView: View, view: View): boolean {
  return (
    view === itemView ||
    (itemView === "s-quizzes" && view === "s-quiz") ||
    (itemView === "l-quizzes" && view === "l-quiz-editor") ||
    (itemView === "s-courses" && view === "s-course") ||
    (itemView === "s-assign" && view === "s-detail") ||
    (itemView === "l-courses" && view === "l-course")
  );
}

function SidebarPeople() {
  const { role, courses, assignments, users, go } = useApp();
  let label = "";
  let rows: { name: string; sub: string; av: string; onClick: () => void }[] = [];
  if (role === "student") {
    label = "Giảng viên";
    const seen = new Set();
    courses.forEach((c) => {
      if (seen.has(c.lecturer)) return;
      seen.add(c.lecturer);
      rows.push({ name: c.lecturer, sub: c.code + " · " + c.name, av: avFor(c.lecturer), onClick: () => go("s-course", { courseId: c.id, tab: "materials" }) });
    });
  } else if (role === "lecturer") {
    label = "Sinh viên nổi bật";
    const scored = (assignments[0]?.subs || []).filter((s) => s[4] !== null).slice().sort((x, y) => (y[4] ?? 0) - (x[4] ?? 0)).slice(0, 3);
    rows = scored.map((s) => ({
      name: s[0],
      sub: "MSSV " + s[1] + " · Điểm cao nhất " + String(s[4]).replace(".", ","),
      av: avFor(s[0]),
      onClick: () => go("l-grade"),
    }));
  } else {
    label = "Quản trị viên";
    rows = users.filter((u) => u.role === "Admin").map((u) => ({ name: u.name, sub: u.email, av: u.av, onClick: () => go("a-users") }));
  }
  return (
    <div>
      <div className="side-label">{label}</div>
      {rows.map((r, i) => (
        <button key={i} type="button" className="person-row" data-tip={r.name} onClick={r.onClick}>
          <Avatar name={r.name} av={r.av} size="sm" />
          <span className="person-txt" style={{ minWidth: 0 }}>
            <span className="nm" style={{ display: "block" }} title={r.name}>{r.name}</span>
            <span className="sb" style={{ display: "block" }} title={r.sub}>{r.sub}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function TopbarSearch() {
  const { courses, assignments, go, role } = useApp();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const onDoc = (e: PointerEvent) => {
      if (ref.current && e.target instanceof Node && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDoc);
    return () => document.removeEventListener("pointerdown", onDoc);
  }, []);
  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return { cs: [], as: [] };
    const cs = courses.filter((c) => (c.code + " " + c.name).toLowerCase().includes(needle)).slice(0, 3);
    const as = assignments.filter((a) => a.title.toLowerCase().includes(needle)).slice(0, 4);
    return { cs, as };
  }, [q, courses, assignments]);
  const has = results && (results.cs.length || results.as.length);
  return (
    <div style={{ position: "relative", flex: "0 1 620px", width: "100%", margin: "0 auto" }} ref={ref}>
      <div className="search-box" style={{ margin: 0 }}>
        <Icon name="search" size={16} />
        <input
          placeholder="Tìm kiếm môn học, bài tập…"
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
        />
      </div>
      {open && q.trim() && (
        <div className="notif-pop" style={{ top: 52, left: 0, right: 0, width: "100%" }}>
          <header><b>Kết quả tìm kiếm</b></header>
          {!has && <div style={{ padding: "14px 16px", fontSize: 13.5, color: "var(--muted)" }}>Không tìm thấy kết quả cho “{q}”.</div>}
          {results.cs.map((c) => (
            <button key={c.id} type="button" className="notif-item" onClick={() => { setOpen(false); setQ(""); go(role === "lecturer" ? "l-course" : "s-course", { courseId: c.id, tab: "overview" }); }}>
              <span className="ic"><Icon name="book" size={17} /></span>
              <span style={{ textAlign: "left" }}>
                <p><b>{c.code}</b> — {c.name}</p>
                <span className="n-meta">Môn học · {c.lecturer}</span>
              </span>
            </button>
          ))}
          {results.as.map((a) => (
            <button key={a.id} type="button" className="notif-item" onClick={() => { setOpen(false); setQ(""); if (role === "student") go("s-detail", { assignId: a.id }); else go("l-grade", { gradeSel: a.id }); }}>
              <span className="ic"><Icon name={a.type === "quiz" ? "zap" : "fileText"} size={17} /></span>
              <span style={{ textAlign: "left" }}>
                <p><b>{a.title}</b></p>
                <span className="n-meta">Bài tập · Hạn {a.deadline}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Bell() {
  const { notifs, unreadNotifCount, go, markAllNotifsRead, reloadNotifications } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const unread = unreadNotifCount ?? notifs.filter((n) => n.unread).length;
  useEffect(() => {
    const onDoc = (e: PointerEvent) => {
      if (ref.current && e.target instanceof Node && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDoc);
    return () => document.removeEventListener("pointerdown", onDoc);
  }, []);
  return (
    <div className="bell-wrap" ref={ref}>
      <button
        className="icon-btn"
        aria-label="Thông báo"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) reloadNotifications?.({ silent: true }).catch(() => undefined);
        }}
      >
        <Icon name="bell" size={19} />
        {unread ? <span className="bell-badge">{unread > 9 ? "9+" : unread}</span> : null}
      </button>
      {open && (
        <div className="notif-pop">
          <header>
            <b>Thông báo</b>
            {unread ? (
              <button className="link-btn" onClick={markAllNotifsRead}>Đánh dấu đã đọc tất cả</button>
            ) : (
              <span style={{ fontSize: 13, color: "var(--muted)" }}>Đã đọc hết</span>
            )}
          </header>
          <div style={{ maxHeight: 380, overflowY: "auto" }} onClick={() => setOpen(false)}>
            {notifs.slice(0, 5).map((n) => (
              <NotifItem key={n.id} n={n} />
            ))}
            {!notifs.length && <div style={{ padding: 16, fontSize: 13.5, color: "var(--muted)" }}>Chưa có thông báo nào.</div>}
          </div>
          <footer>
            <button className="btn soft sm" style={{ width: "100%", justifyContent: "center" }}
              onClick={() => { setOpen(false); go("s-notifs"); }}>
              Xem tất cả thông báo
            </button>
          </footer>
        </div>
      )}
    </div>
  );
}

export function Shell({ children }: { children?: ReactNode }) {
  const app = useApp();
  const location = useLocation();
  const { role, view, go, people: p, logout, setSettingsOpen } = app;
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const title = TITLES[view] || ["LMS", ""];

  useEffect(() => {
    setAnimKey((k) => k + 1);
    window.scrollTo({ top: 0 });
  }, [location.pathname, view]);

  const navState = { assignments: app.assignments, notifs: app.notifs, unreadNotifCount: app.unreadNotifCount, myCourses: app.myCourses };

  return (
    <section id="app-screen" className={"on" + (collapsed ? " sb-collapsed" : "")}>
      <aside className={"sidebar" + (mobileOpen ? " open" : "")} id="sidebar">
        <div className="sb-top">
          <div className="brand-row">
            <div className="brand-mark">
              <img src="/bk-logo.png" alt="Logo Trường Đại học Bách khoa – ĐHQG TP.HCM" />
            </div>
            <div>
              <div className="brand-name">HCMUT Learn</div>
              <div className="brand-sub">Learning Management System</div>
            </div>
          </div>
        </div>
        <nav>
          {NAVS[role].map((group) => (
            <div key={group.label}>
              <div className="side-label">{group.label}</div>
              {group.items.map((it) => {
                const b = it.badge ? it.badge(navState) : 0;
                const active = isActive(it.view, view);
                return (
                  <button
                    key={it.view}
                    type="button"
                    className={"nav-item" + (active ? " active" : "")}
                    data-tip={it.name + (b ? " (" + b + ")" : "")}
                    onClick={() => { go(it.view); setMobileOpen(false); }}
                  >
                    {active ? <IconSolid name={it.icon} size={19} /> : <Icon name={it.icon} size={19} />}
                    <span className="nav-label">{it.name}</span>
                    {b ? <span className="badge">{b}</span> : null}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
        <SidebarPeople />
        <div id="side-profile">
          <div className="profile-mini">
            <button
              type="button"
              className="profile-mini-main"
              data-tip="Thông tin tài khoản"
              title="Thông tin tài khoản"
              aria-label="Thông tin tài khoản"
              onClick={() => { setSettingsOpen(true); setMobileOpen(false); }}
            >
              <Avatar name={p.name} av={p.av} />
              <span className="profile-mini-txt">
                <b>{p.name}</b>
                <span title={p.email}>{role === "student" ? "Sinh viên" : role === "lecturer" ? "Giảng viên" : "Quản trị viên"}</span>
              </span>
            </button>
            <button type="button" className="mini-logout" data-tip="Đăng xuất" title="Đăng xuất" aria-label="Đăng xuất" onClick={logout}>
              <Icon name="logout" size={17} />
            </button>
          </div>
        </div>
        <div className="side-copy">© Trường ĐH Bách Khoa – ĐHQG TP.HCM</div>
      </aside>
      <button
        type="button"
        className="sb-toggle"
        aria-label="Thu gọn / mở rộng thanh bên"
        title="Thu gọn / mở rộng thanh bên"
        aria-expanded={!collapsed}
        onClick={() => setCollapsed(!collapsed)}
      >
        <Icon name="chevL" size={17} />
      </button>
      <div className={"scrim" + (mobileOpen ? " on" : "")} onClick={() => setMobileOpen(false)} />

      <div className="main-col">
        <header className="topbar">
          <button className="icon-btn hamburger" aria-label="Mở menu" onClick={() => setMobileOpen(true)}>
            <Icon name="menu" size={19} />
          </button>
          <div className="title-wrap">
            <h2>{title[0]}</h2>
            <div className="crumb">{title[1]}</div>
          </div>
          <TopbarSearch />
          <button className="icon-btn" id="filter-btn" aria-label="Lọc & tìm nâng cao" title="Lọc & tìm nâng cao"
            onClick={() => app.toast("Bản demo dùng thanh tìm kiếm ở trên để lọc nhanh môn học & bài tập.", "filter")}>
            <Icon name="filter" size={19} />
          </button>
          <Bell />
        </header>
        <main className="content anim-in" id="content" key={animKey}>
          <ApiNotice />
          <DemoRoleSwitcher />
          <ErrorBoundary>
            {children || <Outlet />}
          </ErrorBoundary>
        </main>
      </div>
      <SettingsModal />
    </section>
  );
}

export { initials };
