import type { WeekColumn } from "../../types";
import { Icon } from "../../components/Icon";
import { Journey } from "../../components/Journey";
import { LectAssignRow } from "../../components/cards";
import { StatCard, WeekChart } from "../../components/ui";
import { useApp } from "../../context/AppContext";
import { useCreateAssign } from "./modals";
import { subCounts } from "../../data/helpers";

export const WEEK_SUBS: WeekColumn[] = [
  { l: "Tuần 6", s: "07/09", v: 18 },
  { l: "Tuần 7", s: "14/09", v: 26 },
  { l: "Tuần 8", s: "21/09", v: 33 },
  { l: "Tuần 9", s: "28/09", v: 11, low: true },
  { l: "Tuần 10", s: "05/10", v: 29 },
  { l: "Tuần 11", s: "12/10", v: 38 },
];

export function WeekSubsChart() {
  return (
    <WeekChart
      weeks={WEEK_SUBS}
      tipText={(w) => w.l + " (từ " + w.s + "): " + w.v + " lượt nộp" + (w.low ? " — tuần thấp nhất" : "")}
      note={
        <>
          <b>Tuần 9 sụt mạnh (11 lượt)</b> — trùng tuần kiểm tra giữa kỳ của nhiều môn. Từ Tuần 10, lượt nộp đã hồi phục và Tuần 11 đạt cao nhất (38 lượt, dồn vào Milestone 1).
        </>
      }
    />
  );
}

export default function LecturerHome() {
  const { assignments, courses, go, people, myCourses } = useApp();
  const createAssign = useCreateAssign();
  const myAssigns = assignments.filter((a) => myCourses.includes(a.course));
  const waiting = myAssigns.reduce((n, a) => n + subCounts(a).waiting, 0);
  const totalSubs = myAssigns.reduce((n, a) => n + subCounts(a).done, 0);
  const expected = myAssigns.reduce((n, a) => n + subCounts(a).total, 0);
  const c1 = courses.find((c) => c.id === "c1");

  return (
    <>
      <Journey />
      <div className="page-head">
        <div>
          <h3>Xin chào, thầy {people.name}</h3>
          <p>Thứ Hai, 19/10/2026 · Có <b>{waiting} bài nộp</b> đang chờ thầy chấm.</p>
        </div>
        <button className="btn" onClick={() => createAssign("c1")}>
          <Icon name="plus" size={16} /> Tạo bài tập mới
        </button>
      </div>
      <div className="bento">
        <div className="card pad b-span2 bento-tile">
          <span className="caption">Bài đang chờ chấm</span>
          <span className="big-num">
            {waiting}
            <span style={{ fontSize: ".45em", color: "var(--muted)" }}> bài</span>
          </span>
          <span style={{ fontSize: 13.5, color: "var(--muted)" }}>
            {waiting ? "Ưu tiên bài nộp file trước — sinh viên đang chờ phản hồi của thầy." : "Đã chấm hết, tuyệt vời!"} Tổng {totalSubs}/{expected} lượt nộp đã ghi nhận trên các bài tập của môn.
          </span>
          <span style={{ marginTop: 10 }}>
            <button className="btn sm" onClick={() => go("l-grade")}>
              <Icon name="edit" size={14} /> Vào chấm bài
            </button>
          </span>
        </div>
        <div className="card pad b-span4 chart-card">
          <b className="chart-title">Lượt nộp bài theo tuần — CO3011</b>
          <span style={{ fontSize: 12.5, color: "var(--muted)" }}>Tổng lượt nộp của lớp theo từng tuần trong học kỳ</span>
          <WeekSubsChart />
        </div>
        <StatCard icon="book" tone="" num={myCourses.length} label="Môn học phụ trách" delta="Học kỳ 2026.1" />
        <StatCard icon="users" tone="blue" num={c1 ? c1.students : 0} label="Sinh viên trong lớp" delta="CO3011 · Nhóm lớp L01" />
        <div className="b-span2 b-row2">
          <div className="tag" style={{ marginBottom: 10 }}>Bài tập của môn CO3011</div>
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
                  <span style={{ fontWeight: 600 }} title={a.title}>
                    {a.title.length > 46 ? a.title.slice(0, 46) + "…" : a.title}
                  </span>
                  <span style={{ color: "var(--muted)" }}>{cnt.done}/{cnt.total}</span>
                </div>
                <div className={"progress" + (pct < 50 ? " amber" : "")}>
                  <i style={{ width: pct + "%" }} />
                </div>
              </div>
            );
          })}
          <p style={{ fontSize: 12.5, color: "var(--muted)", margin: "14px 0 0" }}>
            Số liệu mẫu của lớp (8 sinh viên hiển thị trong bản demo; lớp thật có 48 sinh viên).
          </p>
        </div>
        <div className="card pad b-span2">
          <b style={{ fontSize: 16 }}>Hoạt động gần đây</b>
          <div className="notif-item" style={{ padding: "11px 4px", cursor: "default" }}>
            <div className="ic"><Icon name="fileUp" size={17} /></div>
            <div>
              <p><b>Phạm Thu Hiền</b> vừa nộp Báo cáo Milestone 1 — <b style={{ color: "var(--amber)" }}>nộp trễ</b>.</p>
              <time>18/10/2026, 00:36</time>
            </div>
          </div>
          <div className="notif-item" style={{ padding: "11px 4px", cursor: "default" }}>
            <div className="ic"><Icon name="zap" size={17} /></div>
            <div>
              <p><b>5 sinh viên</b> đã hoàn thành Quiz Chương 3 — điểm tự động đã ghi vào bảng điểm.</p>
              <time>19/10/2026, 08:12</time>
            </div>
          </div>
          <div className="notif-item" style={{ padding: "11px 4px", borderBottom: "none", cursor: "default" }}>
            <div className="ic"><Icon name="checkCircle" size={17} /></div>
            <div>
              <p>Bạn đã chấm xong <b>Báo cáo Milestone 1</b> cho 4/6 bài nộp.</p>
              <time>18/10/2026, 21:05</time>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
