import { useManageAssignment } from "../pages/lecturer/ManageAssignmentModal";
import type { Course, Assignment } from "../types";
import { Icon } from "./Icon";
import { CourseArt } from "./art";
import { Avatar, MineChip, TypeChip, Urgency } from "./ui";
import { useApp } from "../context/AppContext";
import { avFor, subCounts, tileTone } from "../data/helpers";

export function CourseCard({ course: c, className }: { course: Course; className?: string }) {
  const { assignments, go, role } = useApp();
  const myAssign = assignments.filter((a) => a.course === c.id);
  const done = myAssign.filter((a) => a.mine.state !== "todo").length;
  const pct = myAssign.length ? Math.round((done / myAssign.length) * 100) : 0;
  const cat = c.code.indexOf("MT") === 0 ? "Toán ứng dụng" : "Khoa học máy tính";
  return (
    <button
      type="button"
      className={"card course-card" + (className ? " " + className : "")}
      onClick={() => go(role === "lecturer" ? "l-course" : "s-course", { courseId: c.id, tab: role === "lecturer" ? "overview" : "materials" })}
    >
      <div className={"course-banner " + c.banner}>
        <span className="code">{c.code}</span>
        <CourseArt art={c.art} />
      </div>
      <div className="course-body">
        <span className="chip" style={{ alignSelf: "flex-start" }}>{cat}</span>
        <h4>{c.name}</h4>
        <div className="course-foot">
          <div className="row">
            <span>Tiến độ bài tập</span>
            <span><b>{done}/{myAssign.length}</b> đã nộp</span>
          </div>
          <div className="progress"><i style={{ width: pct + "%" }} /></div>
        </div>
        <div className="course-meta" style={{ borderTop: "1px solid var(--line)", paddingTop: 11, marginTop: 2 }}>
          <Avatar name={c.lecturer} av={avFor(c.lecturer)} size="sm" />
          <span style={{ minWidth: 0, textAlign: "left" }}>
            <b style={{ color: "var(--ink)", display: "block", lineHeight: 1.3 }}>{c.lecturer}</b>
            <span style={{ fontSize: 12 }}>Giảng viên · {c.students} sinh viên</span>
          </span>
        </div>
      </div>
    </button>
  );
}

export function AssignRowStudent({ assign: a, showCourse, idx }: { assign: Assignment; showCourse?: boolean; idx?: number }) {
  const { go, courses } = useApp();
  const c = courses.find((x) => x.id === a.course);
  return (
    <div className="assign-card" style={{ animationDelay: (idx || 0) * 70 + "ms" }}>
      <div className={"assign-tile" + tileTone(a)}>
        <Icon name={a.type === "quiz" ? "zap" : "fileText"} size={27} />
      </div>
      <div className="assign-main">
        <h5 title={a.title}>{a.title}</h5>
        <div className="sub">
          {showCourse && c ? (
            <><span className="mono" style={{ fontWeight: 700, color: "var(--brand-ink)" }}>{c.code}</span> · </>
          ) : null}
          Hạn nộp: <b style={{ color: "var(--ink-2)" }}>{a.deadline}</b> · Điểm tối đa {a.max}
        </div>
        <div style={{ marginTop: 6 }}>
          <Urgency assign={a} showPulse />
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end", alignItems: "center" }}>
        <TypeChip assign={a} />
        <MineChip assign={a} />
      </div>
      <button
        className={"btn sm " + (a.mine.state === "todo" ? "" : "ghost")}
        onClick={() => go("s-detail", { assignId: a.id })}
      >
        {a.mine.state === "todo" ? (a.type === "quiz" ? "Làm bài" : "Nộp bài") : "Xem"}
      </button>
    </div>
  );
}

// Lecturer-side assignment row (dashboard + course management).
export function LectAssignRow({
  assign: a,
  idx,
  onManageAttachments,
}: {
  assign: Assignment;
  idx?: number;
  onManageAttachments?: () => void;
}) {

  const { go } = useApp();
  const cnt = subCounts(a);
  const manageAssignment = useManageAssignment();
  return (
    <div className="assign-card" style={{ animationDelay: (idx || 0) * 70 + "ms" }}>
      <div className="assign-tile">
        <Icon name={a.type === "quiz" ? "zap" : "fileText"} size={27} />
      </div>
      <div className="assign-main">
        <h5 title={a.title}>
          {a.title}
          {a.published === false ? <span className="chip amber" style={{ marginLeft: 8, verticalAlign: "middle" }}><i className="dot" />Nháp</span> : null}
        </h5>
        <div className="sub">
          Hạn nộp: <b style={{ color: "var(--ink-2)" }}>{a.deadline}</b> · Đã nộp {cnt.done}/{cnt.total}
          {cnt.waiting ? <> · <b style={{ color: "var(--amber)" }}>{cnt.waiting} chờ chấm</b></> : null}
        </div>
        <div className="progress" style={{ marginTop: 8, maxWidth: 340 }}>
          <i style={{ width: (cnt.total ? Math.round((cnt.done / cnt.total) * 100) : 0) + "%" }} />
        </div>
      </div>

<TypeChip assign={a} />
{a.type === "file" && <span className="caption">{a.isPublished ? "Đã công bố" : "Bản nháp"}</span>}

<div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
  {a.type === "file" && <button type="button" className="btn ghost sm" onClick={() => manageAssignment(a)}>Quản lý</button>}
  {a.type === "file" && onManageAttachments && (
    <button
      type="button"
      className="btn ghost sm"
      onClick={onManageAttachments}
    >
      Đính kèm
    </button>
  )}

  <button
    type="button"
    className="btn sm"
    onClick={() => go("l-grade", { gradeSel: a.id })}
  >
    Chấm bài
  </button>
</div>
    </div>
  );
}
