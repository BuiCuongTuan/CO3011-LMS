import type { KeyboardEvent } from "react";
import { CourseArt } from "../../components/art";
import { useApp } from "../../context/AppContext";
import { parseDeadline, subCounts } from "../../data/helpers";
import type { Course } from "../../types";

function LecturerCourseCard({ course: c }: { course: Course }) {
  const { assignments, go } = useApp();
  // Chỉ tính bài đã công bố; bài nháp chưa có lượt nộp nào.
  const published = assignments.filter((a) => a.course === c.id && a.published !== false);
  let expected = 0;
  let done = 0;
  let waiting = 0;
  let late = 0;
  let busiest: { id: string; waiting: number } | null = null;
  for (const a of published) {
    const k = subCounts(a);
    expected += k.total;
    done += k.done;
    waiting += k.waiting;
    late += k.late;
    if (k.waiting > 0 && (!busiest || k.waiting > busiest.waiting)) busiest = { id: a.id, waiting: k.waiting };
  }
  const pct = expected ? Math.round((done / expected) * 100) : 0;
  const now = Date.now();
  const upcoming = published
    .map((a) => ({ a, d: parseDeadline(a.deadline) }))
    .filter((x): x is { a: (typeof published)[number]; d: Date } => !!x.d && x.d.getTime() >= now)
    .sort((x, y) => x.d.getTime() - y.d.getTime())[0];

  const open = () => go("l-course", { courseId: c.id, tab: "materials" });
  const onKey = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open();
    }
  };

  return (
    <div className="card course-card" role="link" tabIndex={0} onClick={open} onKeyDown={onKey} style={{ cursor: "pointer" }}>
      <div className={"course-banner " + c.banner}>
        <span className="code">{c.code}</span>
        <CourseArt art={c.art} />
      </div>
      <div className="course-body">
        {c.semester ? <span className="chip" style={{ alignSelf: "flex-start" }}>Học kỳ {c.semester}</span> : null}
        <h4>{c.name}</h4>
        <div className="course-foot">
          <div className="row">
            <span>{published.length} bài đã công bố</span>
            <span><b>{done}/{expected}</b> lượt nộp</span>
          </div>
          <div className="progress"><i style={{ width: pct + "%" }} /></div>
        </div>
        <div className="course-meta" style={{ borderTop: "1px solid var(--line)", paddingTop: 11, marginTop: 2, flexWrap: "wrap", gap: 8 }}>
          <span style={{ fontSize: 12.5, flex: 1, minWidth: 0, textAlign: "left" }}>
            <b style={{ color: waiting ? "var(--ink)" : undefined }}>{waiting} chờ chấm</b>
            {late ? <> · {late} nộp trễ</> : null}
            <span style={{ display: "block" }}>
              {c.students} sinh viên
              {upcoming ? <> · Hạn gần nhất: {upcoming.a.deadline}</> : null}
            </span>
          </span>
          <button
            type="button"
            className="btn sm"
            disabled={!busiest}
            onClick={(e) => {
              e.stopPropagation();
              if (busiest) go("l-grade", { gradeSel: busiest.id });
            }}
          >
            Vào chấm bài
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LecturerCourses() {
  const { courses, coursesLoading, coursesError, reloadCourses } = useApp();

  // Nhóm theo học kỳ, học kỳ mới nhất trước.
  const groups = new Map<string, Course[]>();
  for (const c of courses) {
    const key = c.semester || "Khác";
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }
  const semesters = [...groups.keys()].sort((a, b) => b.localeCompare(a));

  let body;
  if (coursesLoading && !courses.length) {
    body = <p className="chart-note">Đang tải danh sách môn học…</p>;
  } else if (coursesError && !courses.length) {
    body = (
      <p className="chart-note">
        {coursesError}{" "}
        <button type="button" className="btn sm ghost" onClick={() => reloadCourses().catch(() => undefined)}>Thử lại</button>
      </p>
    );
  } else if (!courses.length) {
    body = <p className="chart-note">Bạn chưa được phân công môn học nào. Vui lòng liên hệ quản trị viên.</p>;
  } else {
    body = semesters.map((s) => (
      <section key={s} style={{ marginBottom: 24 }}>
        {semesters.length > 1 ? <h4 style={{ margin: "0 0 12px" }}>Học kỳ {s}</h4> : null}
        <div className="grid c2">
          {groups.get(s)!.map((c) => (
            <LecturerCourseCard key={c.id} course={c} />
          ))}
        </div>
      </section>
    ));
  }

  const sub = semesters.length === 1
    ? `Các môn bạn đang giảng dạy trong học kỳ ${semesters[0]}`
    : "Các môn bạn đang giảng dạy";
  return (
    <>
      <div className="page-head">
        <div>
          <h3>Môn học phụ trách</h3>
          <p>{sub} — quản lý tài liệu, bài tập và điểm số theo từng môn.</p>
        </div>
      </div>
      {body}
    </>
  );
}
