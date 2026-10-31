import type { Notification } from "../types";
import { Icon } from "./Icon";
import { useApp } from "../context/AppContext";
import { courseById } from "../data/helpers";

const TONE_CLASS: Record<string, string> = { star: "t-star", clock: "t-clock" };

// One notification row — used in the bell popover, dashboards and the
// notifications page. Click: mark read + navigate to the linked target.
export function NotifItem({ n, pad }: { n: Notification; pad?: string | number }) {
  const { go, markNotifRead, role, courses } = useApp();
  const c = n.course ? courseById(n.course, courses) : null;
  const meta = c ? c.code + " — " + c.name : "Hệ thống";
  const onClick = () => {
    markNotifRead(n.id);
    if (n.assign) {
      if (role === "student") {
        go("s-detail", { assignId: n.assign });
      } else if (role === "lecturer") {
        go("l-grade", { gradeSel: n.assign });
      }
      return;
    }
    if (n.course) {
      go(role === "lecturer" ? "l-course" : "s-course", { courseId: n.course, tab: n.tab || "materials" });
      return;
    }
    if (n.view) go(n.view);
  };
  return (
    <button type="button" className={"notif-item" + (n.unread ? " unread" : "")} style={pad ? { padding: pad } : undefined} onClick={onClick}>
      <span className={"ic " + (TONE_CLASS[n.icon] || "")}>
        <Icon name={n.icon} size={17} />
      </span>
      <span style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
        <p><b>{n.title}</b></p>
        {n.body ? <p style={{ color: "var(--muted)" }}>{n.body}</p> : null}
        <span className="n-meta">
          <span className="n-course">{meta}</span>
          <span aria-hidden="true">·</span>
          <time>{n.time}</time>
        </span>
      </span>
      {n.unread ? (
        <span style={{ width: 9, height: 9, borderRadius: "50%", background: "var(--brand)", marginTop: 6, flex: "none" }} aria-label="Chưa đọc" />
      ) : null}
    </button>
  );
}
