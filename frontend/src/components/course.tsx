import type { ReactNode } from "react";
import type { Course, CourseNavItem, CourseTab } from "../types";
import { Icon, IconSolid } from "./Icon";
import { CourseArt } from "./art";

export function CourseBanner({ course: c, subtitle }: { course: Course; subtitle: ReactNode }) {
  return (
    <div className="card" style={{ overflow: "hidden", marginBottom: 20 }}>
      <div className={"course-banner " + c.banner} style={{ height: "auto", padding: 24 }}>
        <div>
          <span className="code">{c.code}</span>
          <h3 style={{ margin: "12px 0 4px", color: "#fff" }}>{c.name}</h3>
          <div style={{ color: "rgba(255,255,255,.85)", fontSize: 14 }}>{subtitle}</div>
        </div>
        <CourseArt art={c.art} detail />
      </div>
      <div style={{ padding: "18px 24px" }}>
        <p style={{ margin: 0, color: "var(--ink-2)" }}>{c.desc}</p>
      </div>
    </div>
  );
}

export function CourseNav({ items, tab, onTab }: { items: CourseNavItem[]; tab: CourseTab; onTab: (k: CourseTab) => void }) {
  return (
    <nav className="course-nav" aria-label="Các mục của môn học">
      {items.map((it) => (
        <button key={it.k} type="button" className={tab === it.k ? "active" : ""} aria-current={tab === it.k ? "page" : undefined} onClick={() => onTab(it.k)}>
          {tab === it.k ? <IconSolid name={it.icon} size={19} /> : <Icon name={it.icon} size={19} />}
          <span>{it.label}</span>
          {it.n != null ? <span className="cn-badge">{it.n}</span> : null}
        </button>
      ))}
    </nav>
  );
}
