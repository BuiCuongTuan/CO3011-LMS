import { useMemo, useState } from "react";
import { Icon } from "../../components/Icon";
import { Donut } from "../../components/ui";
import { WeekSubsChart } from "./LecturerHome";
import { useApp } from "../../context/AppContext";
import { fmtScore, scoreClass } from "../../data/helpers";

const PAGE_SIZE = 5;

export default function Gradebook() {
  const { assignments, myCourses, go } = useApp();
  const myAssigns = useMemo(() => assignments.filter((a) => myCourses.includes(a.course)), [assignments, myCourses]);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const students = (myAssigns[0]?.subs || []).map((s) => {
    const scores = myAssigns.map((a) => {
      const r = a.subs.find((x) => x[1] === s[1]);
      return r ? r[4] : null;
    });
    const valid: number[] = scores.filter((v): v is number => v !== null && v !== undefined);
    return {
      name: s[0],
      mssv: s[1],
      scores,
      avg: valid.length ? Math.round((valid.reduce((x, y) => x + y, 0) / valid.length) * 10) / 10 : null,
    };
  });
  const cats = [
    { label: "Giỏi", range: "8,0–10", color: "#0b4f9e", n: students.filter((s) => s.avg !== null && s.avg >= 8).length },
    { label: "Khá", range: "6,5–7,9", color: "#2b93e6", n: students.filter((s) => s.avg !== null && s.avg >= 6.5 && s.avg < 8).length },
    { label: "Trung bình", range: "5,0–6,4", color: "#7cc0f5", n: students.filter((s) => s.avg !== null && s.avg >= 5 && s.avg < 6.5).length },
    { label: "Yếu", range: "<5,0", color: "#d7e8f8", n: students.filter((s) => s.avg !== null && s.avg < 5).length },
  ];
  const gradedCount = students.filter((s) => s.avg !== null).length;
  const classAvg = gradedCount ? Math.round((students.reduce((n, s) => n + (s.avg || 0), 0) / gradedCount) * 10) / 10 : null;

  const filtered = students.filter((s) => !q.trim() || (s.name + " " + s.mssv).toLowerCase().includes(q.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const pageRows = filtered.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE);

  return (
    <>
      <div className="page-head">
        <div>
          <h3>Bảng điểm lớp</h3>
          <p>{myAssigns[0] ? "CO3011 · Quản lý dự án phần mềm" : ""} — điểm cập nhật tự động từ mục Chấm bài và các bài trắc nghiệm.</p>
        </div>
      </div>
      <div className="gb-top">
        <div className="card pad chart-card">
          <b className="chart-title">Phân bố điểm của lớp</b>
          <div style={{ marginTop: 12 }}>
            <Donut cats={cats} total={gradedCount} centerLabel="sinh viên có điểm" />
          </div>
          <p style={{ fontSize: 13, color: "var(--muted)", margin: "12px 0 0" }}>
            Điểm trung bình của lớp: <b style={{ color: "var(--ink)" }}>{fmtScore(classAvg)}</b> — phân bố theo điểm trung bình các bài đã chấm.
          </p>
        </div>
        <div className="card pad chart-card">
          <b className="chart-title">Lượt nộp bài theo tuần</b>
          <WeekSubsChart />
        </div>
      </div>
      <div className="card table-wrap" style={{ marginTop: 16 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", padding: "14px 16px 0", flexWrap: "wrap" }}>
          <b style={{ fontSize: 15.5 }}>Điểm từng bài tập</b>
          <div className="search-box" style={{ marginLeft: "auto", minWidth: 220, maxWidth: 320, flex: 1 }}>
            <Icon name="search" size={16} />
            <input
              placeholder="Tìm sinh viên theo tên hoặc MSSV…"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Sinh viên</th>
              <th>MSSV</th>
              {myAssigns.map((a) => (
                <th key={a.id}>
                  <span className="gb-th" title={a.title}>{a.title}</span>
                </th>
              ))}
              <th>Trung bình</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.length ? (
              pageRows.map((s) => (
                <tr key={s.mssv}>
                  <td data-l="Sinh viên" className="cell-main"><b>{s.name}</b></td>
                  <td data-l="MSSV"><span className="mono">{s.mssv}</span></td>
                  {s.scores.map((v, i) => (
                    <td key={i} data-l={myAssigns[i].title}>
                      <span className={"score " + scoreClass(v)}>{fmtScore(v)}</span>
                    </td>
                  ))}
                  <td data-l="Trung bình">
                    <span className={"score " + scoreClass(s.avg)}>{fmtScore(s.avg)}</span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="cell-main" style={{ textAlign: "center", color: "var(--muted)", padding: 30 }}>
                  Không tìm thấy sinh viên phù hợp với “{q}”.
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2}><b style={{ fontSize: 13.5 }}>Trung bình lớp</b></td>
              {myAssigns.map((a) => {
                const vals: number[] = a.subs.map((s) => s[4]).filter((v): v is number => v !== null && v !== undefined);
                const av = vals.length ? Math.round((vals.reduce((x, y) => x + y, 0) / vals.length) * 10) / 10 : null;
                return (
                  <td key={a.id}>
                    <span className={"score " + scoreClass(av)}>{fmtScore(av)}</span>
                  </td>
                );
              })}
              <td>
                <span className={"score " + scoreClass(classAvg)}>{fmtScore(classAvg)}</span>
              </td>
            </tr>
          </tfoot>
        </table>
        <div className="pager">
          <span>
            Hiển thị {pageRows.length} / {filtered.length} sinh viên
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
      <div className="mini-row" style={{ marginTop: 16 }}>
        {myAssigns.map((a) => {
          const done = a.subs.filter((s) => s[3] !== "none").length;
          const late = a.subs.filter((s) => s[3] === "late").length;
          const vals: number[] = a.subs.map((s) => s[4]).filter((v): v is number => v !== null && v !== undefined);
          const av = vals.length ? Math.round((vals.reduce((x, y) => x + y, 0) / vals.length) * 10) / 10 : null;
          return (
            <div
              className="card pad stat-click"
              key={a.id}
              role="button"
              tabIndex={0}
              style={{ cursor: "pointer" }}
              onClick={() => go("l-grade", { gradeSel: a.id })}
              onKeyDown={(e) => e.key === "Enter" && go("l-grade", { gradeSel: a.id })}
            >
              <b style={{ fontSize: 14.5, display: "block", marginBottom: 10 }}>{a.title}</b>
              <div className="kpi-strip">
                <div className="k"><b>{done}/{a.subs.length}</b><span>Đã nộp</span></div>
                <div className="k"><b>{late}</b><span>Nộp trễ</span></div>
                <div className="k"><b>{fmtScore(av)}</b><span>Điểm TB</span></div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
