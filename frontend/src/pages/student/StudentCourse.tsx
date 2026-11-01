import type { CourseTab } from "../../types";
import type { ReactNode } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import type { Assignment, Course, Material } from "../../types";
import { Icon } from "../../components/Icon";
import { CourseBanner, CourseNav } from "../../components/course";
import { AssignRowStudent } from "../../components/cards";
import { MatList, useMatPreview } from "../../components/materials";
import { EmptyIllo } from "../../components/art";
import { MineChip } from "../../components/ui";
import { useApp } from "../../context/AppContext";
import { avFor, fmtScore, initials, parseDeadline, scoreClass, tileTone } from "../../data/helpers";

function Overview({ c, assigns, mats, onShowAssigns }: { c: Course; assigns: Assignment[]; mats: Material[]; onShowAssigns: () => void }) {
  const done = assigns.filter((a) => a.mine.state !== "todo").length;
  const graded = assigns.filter((a) => a.mine.state === "graded");
  const avg = graded.length ? Math.round((graded.reduce((s, a) => s + ((a.mine.score ?? 0) / a.max) * 10, 0) / graded.length) * 10) / 10 : null;
  const pct = assigns.length ? Math.round((done / assigns.length) * 100) : 0;
  const upcoming = assigns
    .filter((a) => a.mine.state === "todo")
    .slice()
    .sort((x, y) => (parseDeadline(x.deadline)?.getTime() ?? 0) - (parseDeadline(y.deadline)?.getTime() ?? 0));
  const stat = (ic: string, num: ReactNode, lbl: ReactNode) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
      <Icon name={ic} size={15} />
      <b style={{ color: "var(--ink)" }}>{num}</b> {lbl}
    </span>
  );
  return (
    <>
      <div className="card pad" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <b style={{ fontSize: 15.5 }}>Tiến độ môn học</b>
          <span style={{ fontSize: 13, color: "var(--muted)" }}>{done}/{assigns.length} bài đã nộp · {pct}%</span>
        </div>
        <div className="progress" style={{ marginTop: 12 }}>
          <i style={{ width: pct + "%" }} />
        </div>
        <div style={{ display: "flex", gap: "12px 26px", flexWrap: "wrap", marginTop: 15, fontSize: 13.5, color: "var(--muted)" }}>
          {stat("folder", mats.length, "tài liệu")}
          {stat("clipboard", assigns.length, "bài tập")}
          {stat("checkCircle", graded.length, "bài đã có điểm")}
          {avg !== null && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
              <Icon name="star" size={15} /> Điểm trung bình <b style={{ color: "var(--ink)" }}>{fmtScore(avg)}</b>/10
            </span>
          )}
        </div>
      </div>
      <div className="card pad" style={{ marginBottom: 16 }}>
        <b style={{ fontSize: 15.5 }}>Giảng viên phụ trách</b>
        <div style={{ display: "flex", alignItems: "center", gap: 13, marginTop: 13, flexWrap: "wrap" }}>
          <span className={"avatar lg " + avFor(c.lecturer)}>{initials(c.lecturer)}</span>
          <div style={{ minWidth: 0 }}>
            <b style={{ fontSize: 15 }}>{c.lecturer}</b>
            <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>
              Giảng viên phụ trách · {c.students} sinh viên trong lớp
            </div>
          </div>
          <span className="chip" style={{ marginLeft: "auto" }}>{c.code}</span>
        </div>
      </div>
      <div className="sec-head" style={{ margin: "20px 0 12px" }}>
        <h3 style={{ fontSize: 16.5 }}>Deadline sắp tới của môn này</h3>
        {upcoming.length ? (
          <button className="link-btn" onClick={onShowAssigns}>Xem tất cả bài tập</button>
        ) : null}
      </div>
      {upcoming.length ? (
        upcoming.map((a, i) => <AssignRowStudent key={a.id} assign={a} showCourse idx={i} />)
      ) : (
        <div className="card pad" style={{ fontSize: 14, color: "var(--muted)" }}>
          Không còn deadline nào đang chờ — bạn đã nộp hết bài của môn này rồi.
        </div>
      )}
    </>
  );
}

export default function StudentCourse() {
  const app = useApp();
  const { courseId: paramCourseId } = useParams<{ courseId: string }>();
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get("tab") as CourseTab | null;
  const { courses, assignments, materials, courseId, courseTab, go } = app;
  const activeCourseId = paramCourseId || courseId;
  const c = activeCourseId ? courses.find((x) => x.id === activeCourseId) : courses[0];
  const preview = useMatPreview();
  if (!c) return <p style={{ color: "var(--muted)" }}>{courses.length ? "Không tìm thấy môn học." : "Đang tải môn học…"}</p>;
  const mats = materials[c.id] || [];
  const assigns = assignments.filter((a) => a.course === c.id);
  const activeTabCandidate = tabParam || courseTab;
  const tab = ["overview", "materials", "assigns", "grades"].includes(activeTabCandidate) ? activeTabCandidate : "overview";
  const setTab = (t: CourseTab) => app.go("s-course", { courseId: c.id, tab: t });

  let body;
  if (tab === "overview") {
    body = <Overview c={c} assigns={assigns} mats={mats} onShowAssigns={() => setTab("assigns")} />;
  } else if (tab === "materials") {
    body = mats.length ? (
      <MatList mats={mats} onPreview={(m) => preview(c, m)} />
    ) : (
      <EmptyIllo name="materials" title="Chưa có tài liệu nào cho môn học này" sub="Giảng viên chưa đăng tài liệu — ghé lại sau ít hôm nhé." />
    );
  } else if (tab === "grades") {
    body = assigns.length ? (
      assigns.map((a, i) => {
        const g = a.mine.state === "graded";
        return (
          <div className="assign-card" key={a.id} style={{ animationDelay: i * 60 + "ms" }}>
            <div className={"assign-tile" + tileTone(a)}>
              <Icon name={a.type === "quiz" ? "zap" : "fileText"} size={24} />
            </div>
            <div className="assign-main">
              <h5 title={a.title}>{a.title}</h5>
              <div className="sub">
                {g ? "Đã chấm · Nộp lúc " + a.mine.when : a.mine.state === "submitted" ? "Đã nộp · đang chờ giảng viên chấm" : "Chưa nộp · Hạn " + a.deadline}
              </div>
              {g && a.mine.feedback ? <div className="sub" style={{ marginTop: 3 }}>Nhận xét: {a.mine.feedback}</div> : null}
            </div>
            {g ? (
              <span className={"score " + scoreClass(a.mine.score)} style={{ fontSize: 26 }}>
                {fmtScore(a.mine.score)}
                <span style={{ fontSize: 13, color: "var(--muted)" }}>/{a.max}</span>
              </span>
            ) : (
              <MineChip assign={a} />
            )}
            <button className="btn sm ghost" onClick={() => go("s-detail", { assignId: a.id })}>Chi tiết</button>
          </div>
        );
      })
    ) : (
      <EmptyIllo name="grades" title="Chưa có bài tập nào trong môn này" sub="Điểm sẽ hiện ở đây khi có bài được giao." />
    );
  } else {
    body = assigns.length ? (
      assigns.map((a, i) => <AssignRowStudent key={a.id} assign={a} idx={i} />)
    ) : (
      <EmptyIllo name="assign" title="Chưa có bài tập nào" sub="Tranh thủ nghỉ ngơi đi — môn này đang êm, tận hưởng kẻo deadline ập tới bất ngờ." />
    );
  }

  return (
    <>
      <button className="back-link" onClick={() => go("s-courses")}>
        <Icon name="chevL" size={15} /> Tất cả môn học
      </button>
      <CourseBanner course={c} subtitle={<>Giảng viên: {c.lecturer} · {c.students} sinh viên</>} />
      <div className="course-layout">
        <CourseNav
          tab={tab}
          onTab={setTab}
          items={[
            { k: "overview", icon: "grid", label: "Tổng quan" },
            { k: "materials", icon: "folder", label: "Tài liệu", n: mats.length },
            { k: "assigns", icon: "clipboard", label: "Bài tập", n: assigns.length },
            { k: "grades", icon: "star", label: "Điểm của tôi" },
          ]}
        />
        <div className="course-main">{body}</div>
      </div>
    </>
  );
}
