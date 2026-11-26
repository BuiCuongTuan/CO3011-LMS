import { useEffect, useState } from "react";
import type { WeekColumn } from "../../types";
import { Icon } from "../../components/Icon";
import { Journey } from "../../components/Journey";
import { LectAssignRow } from "../../components/cards";
import { StatCard, WeekChart } from "../../components/ui";
import { useApp } from "../../context/AppContext";
import { useCreateAssign } from "./modals";
import { reportService } from "../../services/report.service";
import type { ReportActivityItem, ReportWeeklySubmissions } from "../../services/report.service";
import { subCounts } from "../../data/helpers";

const pad2 = (n: number) => String(n).padStart(2, "0");

function isoWeekNumber(d: Date): number {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - yearStart.getTime()) / 864e5 + 1) / 7);
}

/** Gộp lượt nộp theo tuần của nhiều môn thành các cột của biểu đồ. */
function toWeekColumns(results: ReportWeeklySubmissions[]): WeekColumn[] {
  const totals = new Map<string, number>();
  for (const r of results) for (const w of r.weeks) totals.set(w.weekStart, (totals.get(w.weekStart) ?? 0) + w.count);
  const cols = [...totals.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([start, v]) => {
    const [y, m, d] = start.split("-").map(Number);
    return { l: "Tuần " + isoWeekNumber(new Date(y, m - 1, d)), s: pad2(d) + "/" + pad2(m), v, low: false };
  });
  const max = Math.max(0, ...cols.map((c) => c.v));
  const min = Math.min(...cols.map((c) => c.v));
  if (max > min) cols.forEach((c) => { c.low = c.v === min; });
  return cols;
}

function fmtActivityTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return pad2(d.getDate()) + "/" + pad2(d.getMonth() + 1) + "/" + d.getFullYear() + ", " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
}

function ActivityFeed({ items, error }: { items: ReportActivityItem[] | null; error: boolean }) {
  if (error) return <p className="chart-note">Không tải được hoạt động gần đây.</p>;
  if (!items) return <p className="chart-note">Đang tải hoạt động…</p>;
  if (!items.length) return <p className="chart-note">Chưa có hoạt động nào.</p>;
  return (
    <>
      {items.map((it, i) => (
        <div className="notif-item" key={it.kind + it.submissionId} style={{ padding: "11px 4px", cursor: "default", borderBottom: i === items.length - 1 ? "none" : undefined }}>
          <div className="ic"><Icon name={it.kind === "GRADED" ? "checkCircle" : it.assignmentType === "QUIZ" ? "zap" : "fileUp"} size={17} /></div>
          <div>
            {it.kind === "GRADED" ? (
              <p>Đã chấm <b>{it.assignmentTitle}</b> cho <b>{it.studentName}</b>.</p>
            ) : (
              <p>
                <b>{it.studentName}</b> vừa nộp {it.assignmentTitle}
                {it.isLate ? <> — <b style={{ color: "var(--amber)" }}>nộp trễ</b></> : null}.
              </p>
            )}
            <time>{fmtActivityTime(it.occurredAt)}</time>
          </div>
        </div>
      ))}
    </>
  );
}

export function WeekSubsChart({ weeks }: { weeks: WeekColumn[] }) {
  const total = weeks.reduce((n, w) => n + w.v, 0);
  if (!total) {
    return <p className="chart-note">Chưa có lượt nộp nào trong {weeks.length} tuần gần nhất.</p>;
  }
  const max = Math.max(...weeks.map((w) => w.v));
  const peak = weeks.find((w) => w.v === max)!;
  const low = weeks.find((w) => w.low);
  return (
    <WeekChart
      weeks={weeks}
      tipText={(w) => w.l + " (từ " + w.s + "): " + w.v + " lượt nộp" + (w.low ? " — tuần thấp nhất" : "")}
      note={
        <>
          Tổng <b>{total} lượt nộp</b> trong {weeks.length} tuần gần nhất. Cao nhất: <b>{peak.l}</b> ({peak.v} lượt)
          {low ? <> · thấp nhất: <b>{low.l}</b> ({low.v} lượt)</> : null}.
        </>
      }
    />
  );
}

export default function LecturerHome() {
  const { assignments, courses, go, people, myCourses } = useApp();
  const createAssign = useCreateAssign();
  const myAssigns = assignments.filter((a) => myCourses.includes(a.course) && a.published !== false);
  const waiting = myAssigns.reduce((n, a) => n + subCounts(a).waiting, 0);
  const totalSubs = myAssigns.reduce((n, a) => n + subCounts(a).done, 0);
  const expected = myAssigns.reduce((n, a) => n + subCounts(a).total, 0);
  const myCourseList = courses.filter((c) => myCourses.includes(c.id));
  const totalStudents = myCourseList.reduce((n, c) => n + c.students, 0);
  const codes = myCourseList.map((c) => c.code).join(", ");
  const semesters = [...new Set(myCourseList.map((c) => c.semester).filter(Boolean))].join(", ");
  const [createCourseId, setCreateCourseId] = useState("");
  const targetCourseId = myCourseList.some((c) => c.id === createCourseId) ? createCourseId : myCourseList[0]?.id;
  const today = new Date().toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
  const busiest = [...myAssigns].sort((a, b) => subCounts(b).waiting - subCounts(a).waiting)[0];
  const waitingNote = !myAssigns.length
    ? "Chưa có bài tập nào được công bố."
    : waiting
      ? "Sinh viên đang chờ phản hồi của bạn."
      : "Đã chấm hết các bài đã nộp.";
  const [weekCols, setWeekCols] = useState<WeekColumn[] | null>(null);
  const [weekError, setWeekError] = useState(false);
  const [activity, setActivity] = useState<ReportActivityItem[] | null>(null);
  const [activityError, setActivityError] = useState(false);
  const myCoursesKey = myCourses.join(",");
  useEffect(() => {
    if (!myCourses.length) { setWeekCols(null); setActivity([]); return; }
    let active = true;
    setActivityError(false);
    Promise.all(myCourses.map((id) => reportService.recentActivity(id, 5)))
      .then((results) => {
        if (!active) return;
        const merged = results.flatMap((r) => r.items).sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
        setActivity(merged.slice(0, 5));
      })
      .catch(() => { if (active) { setActivity(null); setActivityError(true); } });
    setWeekError(false);
    Promise.all(myCourses.map((id) => reportService.weeklySubmissions(id, 6)))
      .then((results) => { if (active) setWeekCols(toWeekColumns(results)); })
      .catch(() => { if (active) { setWeekCols(null); setWeekError(true); } });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myCoursesKey]);

  return (
    <>
      <Journey />
      <div className="page-head">
        <div>
          <h3>Xin chào, {people.name}</h3>
          <p>{today} · Có <b>{waiting} bài nộp</b> đang chờ chấm.</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          {myCourseList.length > 1 ? (
            <select className="input" aria-label="Môn học" value={targetCourseId} onChange={(e) => setCreateCourseId(e.target.value)}>
              {myCourseList.map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}
            </select>
          ) : null}
          <button className="btn" disabled={!targetCourseId} onClick={() => targetCourseId && createAssign(targetCourseId)}>
            <Icon name="plus" size={16} /> Tạo bài tập mới
          </button>
        </div>
      </div>
      <div className="bento">
        <div className="card pad b-span2 bento-tile">
          <span className="caption">Bài đang chờ chấm</span>
          <span className="big-num">
            {waiting}
            <span style={{ fontSize: ".45em", color: "var(--muted)" }}> bài</span>
          </span>
          <span style={{ fontSize: 13.5, color: "var(--muted)" }}>
            {waitingNote} Tổng {totalSubs}/{expected} lượt nộp đã ghi nhận trên các bài tập đã công bố.
          </span>
          <span style={{ marginTop: 10 }}>
            <button className="btn sm" onClick={() => go("l-grade", busiest && subCounts(busiest).waiting ? { gradeSel: busiest.id } : {})}>
              <Icon name="edit" size={14} /> Vào chấm bài
            </button>{" "}
            <button className="btn ghost sm" onClick={() => go("l-book")}>
              <Icon name="chart" size={14} /> Thống kê báo cáo
            </button>
          </span>
        </div>
        <div className="card pad b-span4 chart-card">
          <b className="chart-title">Lượt nộp bài theo tuần</b>
          <span style={{ fontSize: 12.5, color: "var(--muted)" }}>Tổng lượt nộp của các môn phụ trách trong 6 tuần gần nhất</span>
          {weekError ? (
            <p className="chart-note">Không tải được thống kê theo tuần. Vui lòng thử lại sau.</p>
          ) : weekCols ? (
            <WeekSubsChart weeks={weekCols} />
          ) : (
            <p className="chart-note">Đang tải thống kê…</p>
          )}
        </div>
        <StatCard icon="book" tone="" num={myCourses.length} label="Môn học phụ trách" delta={semesters ? "Học kỳ " + semesters : "—"} />
        <StatCard icon="users" tone="blue" num={totalStudents} label="Sinh viên trong các môn" delta={codes || "—"} />
        <div className="b-span2 b-row2">
          <div className="tag" style={{ marginBottom: 10 }}>Bài tập của môn{codes ? " " + codes : ""}</div>
          {!myAssigns.length ? <p className="chart-note">Chưa có bài tập nào được công bố.</p> : null}
          {myAssigns.map((a, i) => (
            <LectAssignRow key={a.id} assign={a} idx={i} />
          ))}
        </div>
        <div className="card pad b-span2">
          <b style={{ fontSize: 16 }}>Tình hình nộp bài theo bài tập</b>
          {myAssigns.map((a) => {
            const cnt = subCounts(a);
            const pct = cnt.total ? Math.round((cnt.done / cnt.total) * 100) : 0;
            return (
              <div key={a.id} style={{ marginTop: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, marginBottom: 6 }}>
                  <span style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 }} title={a.title}>
                    {a.title}
                  </span>
                  <span style={{ color: "var(--muted)", flexShrink: 0, marginLeft: 8 }}>
                    {cnt.done}/{cnt.total}{cnt.late ? " · " + cnt.late + " trễ" : ""}
                  </span>
                </div>
                <div className={"progress" + (pct < 50 ? " amber" : "")}>
                  <i style={{ width: pct + "%" }} />
                </div>
              </div>
            );
          })}
          {!myAssigns.length ? <p className="chart-note">Chưa có bài tập nào để thống kê.</p> : null}
        </div>
        <div className="card pad b-span2">
          <b style={{ fontSize: 16 }}>Hoạt động gần đây</b>
          <ActivityFeed items={activity} error={activityError} />
        </div>
      </div>
    </>
  );
}
