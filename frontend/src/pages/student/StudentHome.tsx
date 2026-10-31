import type { Assignment } from "../../types";
import { Icon } from "../../components/Icon";
import { Journey } from "../../components/Journey";
import { CourseCard, AssignRowStudent } from "../../components/cards";
import { EmptyIllo } from "../../components/art";
import { NotifItem } from "../../components/NotifItem";
import { Avatar } from "../../components/ui";
import { useApp } from "../../context/AppContext";
import { useNow } from "../../components/hooks";
import { avFor, countdownLabel, fmtScore, parseDeadline, remainingInfo, scoreClass } from "../../data/helpers";

export default function StudentHome() {
  const { assignments, courses, notifs, go } = useApp();
  const withRef = assignments.map((a) => ({ ...a, courseRef: courses.find((c) => c.id === a.course) }));
  const todos = withRef.filter((a) => a.mine.state === "todo");
  const submitted = withRef.filter((a) => a.mine.state === "submitted").length;
  const graded = withRef.filter((a) => a.mine.state === "graded");
  const avg = graded.length ? graded.reduce((s, a) => s + (a.mine.score ?? 0), 0) / graded.length : 0;

  return (
    <>
      <Journey />
      <div className="bento">
        <div className="card pad b-span2 b-row2">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <b style={{ fontSize: 16 }}>Bài tập sắp đến hạn</b>
            <button className="link-btn" onClick={() => go("s-assign")}>Xem tất cả</button>
          </div>
          {todos.length ? (
            todos.map((a, i) => <AssignRowStudent key={a.id} assign={a} showCourse idx={i} />)
          ) : (
            <EmptyIllo name="assign" title="Chưa có bài tập nào sắp đến hạn" sub="Tranh thủ nghỉ ngơi đi — không deadline nào đang dí, mai lại chiến tiếp." />
          )}
        </div>
        <div className="card pad bento-tile">
          <span className="caption">Điểm trung bình</span>
          <span className="big-num">
            {avg.toFixed(1).replace(".", ",")}
            <span style={{ fontSize: ".45em", color: "var(--muted)" }}>/10</span>
          </span>
          <span style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.55 }}>Từ {graded.length} bài đã được chấm · đang nhích lên đều</span>
        </div>
        <div className="card pad bento-tile">
          <span className="caption">Đã nộp bài tập</span>
          <span className="big-num">
            {submitted + graded.length}
            <span style={{ fontSize: ".45em", color: "var(--muted)" }}>/{assignments.length}</span>
          </span>
          <span style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.55 }}>Còn {todos.length} bài chưa nộp — đừng để deadline dí sát nút</span>
        </div>
        <div className="card pad b-span2 chart-card">
          <b className="chart-title">Deadline sắp tới — đếm ngược trực tiếp</b>
          <span style={{ fontSize: 12.5, color: "var(--muted)" }}>Sắp xếp theo độ gấp · bấm vào để tới thẳng bài tập</span>
          <CountdownWidgetInner assignments={withRef} />
        </div>
        <div className="card pad b-span2">
          <b style={{ fontSize: 16 }}>Thông báo mới</b>
          <div style={{ marginTop: 8 }}>
            {notifs.slice(0, 3).map((n) => (
              <NotifItem key={n.id} n={n} pad="11px 4px" />
            ))}
          </div>
        </div>
        <div className="card pad b-span2">
          <b style={{ fontSize: 16 }}>Kết quả gần nhất</b>
          {graded.map((a) => (
            <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderBottom: "1px solid var(--line)" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{a.title}</div>
                <div style={{ fontSize: 12.5, color: "var(--muted)" }}>{a.courseRef?.code}</div>
              </div>
              <span className={"score " + scoreClass(a.mine.score)} style={{ fontSize: 19 }}>{fmtScore(a.mine.score)}</span>
            </div>
          ))}
          <button className="btn soft sm" style={{ marginTop: 14 }} onClick={() => go("s-grades")}>
            Xem điểm &amp; phản hồi chi tiết
          </button>
        </div>
        <div className="card pad b-span2">
          <b style={{ fontSize: 16 }}>Tiến độ bài tập theo môn</b>
          {courses.map((c) => {
            const as = assignments.filter((a) => a.course === c.id);
            const dn = as.filter((a) => a.mine.state !== "todo").length;
            const pc = as.length ? Math.round((dn / as.length) * 100) : 100;
            return (
              <div key={c.id} style={{ marginTop: 13 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, marginBottom: 6 }}>
                  <span style={{ fontWeight: 600 }}>{c.code} · {c.name}</span>
                  <span style={{ color: "var(--muted)" }}>{dn}/{as.length} bài</span>
                </div>
                <div className="progress"><i style={{ width: pc + "%" }} /></div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="sec-head">
        <h3>Tiếp tục học</h3>
        <button className="link-btn" onClick={() => go("s-courses")}>Xem tất cả</button>
      </div>
      <div className="bento">
        {courses.map((c, i) => (
          <CourseCard key={c.id} course={c} className={i === 0 || i === 3 ? "b-span2" : ""} />
        ))}
      </div>

      <div className="sec-head">
        <h3>Môn học &amp; giảng viên phụ trách</h3>
      </div>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Giảng viên</th>
              <th>Mã môn</th>
              <th>Tên môn học</th>
              <th style={{ textAlign: "right" }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c.id}>
                <td data-l="Giảng viên" className="cell-main">
                  <span style={{ display: "flex", alignItems: "center", gap: 11 }}>
                    <Avatar name={c.lecturer} av={avFor(c.lecturer)} />
                    <span>
                      <b>{c.lecturer}</b>
                      <br />
                      <span style={{ fontSize: 12.5, color: "var(--muted)" }}>{c.students} sinh viên trong lớp</span>
                    </span>
                  </span>
                </td>
                <td data-l="Mã môn"><span className="chip">{c.code}</span></td>
                <td data-l="Tên môn học">{c.name}</td>
                <td data-l="Thao tác" style={{ textAlign: "right" }}>
                  <button className="btn soft sm" onClick={() => go("s-course", { courseId: c.id, tab: "materials" })}>Xem chi tiết</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

// Countdown widget body (needs course codes attached).
function CountdownWidgetInner({ assignments }: { assignments: Assignment[] }) {
  const { go } = useApp();
  useNow(30000);
  const todos = assignments
    .filter((x) => x.mine.state === "todo")
    .slice()
    .sort((x, y) => (parseDeadline(x.deadline)?.getTime() ?? 0) - (parseDeadline(y.deadline)?.getTime() ?? 0));
  if (!todos.length)
    return <EmptyIllo name="assign" title="Không còn deadline nào" sub="Bạn đã nộp hết bài — tận hưởng khoảng lặng hiếm hoi này nhé." />;
  return (
    <div className="cd-list">
      {todos.map((a) => {
        const r = remainingInfo(a);
        return (
          <button
            key={a.id}
            type="button"
            className={"cd-row" + (r.level === "urgent" ? " urgent" : r.level === "critical" ? " critical" : "")}
            onClick={() => go("s-detail", { assignId: a.id })}
          >
            <span className="cd-dot">
              <Icon name={a.type === "quiz" ? "zap" : "fileUp"} size={18} />
            </span>
            <span className="cd-main">
              <b title={a.title}>{a.title}</b>
              <span>{a.courseRef?.code} · Hạn {a.deadline}</span>
            </span>
            <span className="cd-time">
              <b>{countdownLabel(a)}</b>
              <span>{r.level === "critical" ? "Gấp lắm rồi" : r.level === "urgent" ? "Sắp đến hạn" : "Còn thoải mái"}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
