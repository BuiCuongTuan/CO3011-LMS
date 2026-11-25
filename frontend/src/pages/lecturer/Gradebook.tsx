import { useEffect, useState } from "react";
import { useApp } from "../../context/AppContext";
import { reportService } from "../../services/report.service";
import { getApiErrorMessage } from "../../services/apiClient";
import type { GradebookResponse, SubmissionStatusResponse } from "../../services/types";
import { fmtScore } from "../../data/helpers";
import { SubmissionWeeks } from "../../components/SubmissionWeeks";
const PAGE_SIZE = 10;
function StatusPanel({ id }: { id: string }) {
  const [data, setData] = useState<SubmissionStatusResponse | null>(null);
  const [error, setError] = useState(""); const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    const refresh = () => reportService.getSubmissionStatus(id).then((value) => { if (active) { setData(value); setError(""); } }).catch((err) => { if (active) setError(getApiErrorMessage(err)); });
    void refresh(); const timer = window.setInterval(refresh, 15000);
    return () => { active = false; clearInterval(timer); };
  }, [id, retry]);
  return <section className="card pad" style={{ marginTop: 18 }}>
    <h4>Trạng thái nộp bài của cả lớp</h4>
    {error && <p role="alert">{error} <button className="btn ghost sm" onClick={() => setRetry((n) => n + 1)}>Thử lại trạng thái</button></p>}
    {!data ? !error && <p role="status">Đang tải trạng thái...</p> : <>
      <p>Đã nộp {data.submittedCount}/{data.totalStudents} · Chưa nộp {data.totalStudents - data.submittedCount} · Nộp trễ {data.lateCount} · Đã chấm {data.gradedCount}</p>
      <div style={{ overflowX: "auto" }}><table><thead><tr><th>Sinh viên</th><th>MSSV</th><th>Trạng thái</th><th>Lần nộp</th><th>Thời gian nộp</th></tr></thead>
      <tbody>{data.items.map((s) => <tr key={s.studentId}><td>{s.fullName}</td><td>{s.studentCode ?? "—"}</td><td>{!s.hasSubmitted ? "Chưa nộp" : `${s.latestSubmission?.status === "GRADED" ? "Đã chấm" : "Chờ chấm"} · ${s.latestSubmission?.isLate ? "Nộp trễ" : "Đúng hạn"}`}</td><td>{s.latestSubmission?.attemptNo ?? "—"}</td><td>{s.latestSubmission ? new Date(s.latestSubmission.submittedAt).toLocaleString("vi-VN") : "—"}</td></tr>)}</tbody></table></div>
      {!data.items.length && <p>Môn học chưa có sinh viên.</p>}
    </>}
  </section>;
}
export default function Gradebook() {
  const { courses, go } = useApp();
  const [courseId, setCourseId] = useState("");
  const id = courses.some((c) => c.id === courseId) ? courseId : courses[0]?.id ?? "";
  const [data, setData] = useState<GradebookResponse | null>(null);
  const [assignmentId, setAssignmentId] = useState("");
  const [q, setQ] = useState(""); const [page, setPage] = useState(1);
  const [error, setError] = useState(""); const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true; setData(null); setError(""); setPage(1); setAssignmentId("");
    if (!id) return;
    const refresh = () => reportService.getGradebook(id).then((value) => { if (active) { setData(value); setError(""); } }).catch((err) => { if (active) setError(getApiErrorMessage(err)); });
    void refresh(); const timer = window.setInterval(refresh, 15000); window.addEventListener("focus", refresh);
    return () => { active = false; clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, [id, retry]);
  const report = data && String(data.courseId) === id ? data : null;
  const selected = report?.assignments.find((a) => String(a.id) === assignmentId) ?? report?.assignments[0];
  const filtered = report?.rows.filter((s) => `${s.fullName} ${s.studentCode ?? ""}`.toLowerCase().includes(q.trim().toLowerCase())) ?? [];
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)); const current = Math.min(page, pages);
  return <>
    <div className="page-head"><div><h3>Bảng điểm và tình trạng nộp bài</h3><p>Dữ liệu tự cập nhật mỗi 15 giây, lấy lần nộp mới nhất của từng sinh viên.</p></div><button className="btn ghost" onClick={() => setRetry((n) => n + 1)}>Tải lại báo cáo</button></div>
    <div className="field"><label htmlFor="report-course">Môn học</label><select id="report-course" value={id} onChange={(e) => setCourseId(e.target.value)}>{courses.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}</select></div>
    {!id && <p>Chưa có môn học để báo cáo.</p>}
    {error && <p role="alert">{error}</p>}
    {id && !report && !error && <p role="status">Đang tải bảng điểm...</p>}
    {report && <>
      <div className="card pad"><h4>{report.course.code} · {report.course.name}</h4><p>{report.averageRule}</p><p>“Chưa nộp” và “Chờ chấm” được giữ riêng, không tự quy thành điểm 0.</p>
        <label htmlFor="grade-search">Tìm sinh viên</label><input id="grade-search" value={q} placeholder="Tên hoặc MSSV" onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <div style={{ overflowX: "auto", marginTop: 12 }}><table><thead><tr><th>Sinh viên</th><th>MSSV</th>{report.assignments.map((a) => <th key={a.id}>{a.title}<br /><small>/{a.maxScore}</small></th>)}<th>Trung bình /10</th></tr></thead>
        <tbody>{filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((s) => <tr key={s.studentId}><td>{s.fullName}</td><td>{s.studentCode ?? "—"}</td>{report.assignments.map((a) => {
          const grade = s.grades.find((g) => g.assignmentId === a.id);
          return <td key={a.id}>{grade?.status === "GRADED" ? fmtScore(grade.score) : grade?.status === "SUBMITTED" ? "Chờ chấm" : "Chưa nộp"}{grade?.isLate && <small> · Trễ</small>}</td>;
        })}<td>{fmtScore(s.average10)}</td></tr>)}</tbody></table></div>
        {!report.rows.length ? <p>Môn học chưa có sinh viên.</p> : !filtered.length && <p>Không tìm thấy sinh viên phù hợp.</p>}
        {!report.assignments.length && <p>Chưa có bài tập được công bố.</p>}
        <div className="pager"><span>{filtered.length} sinh viên · Trang {current}/{pages}</span><button className="btn ghost sm" disabled={current <= 1} onClick={() => setPage(current - 1)}>Trước</button><button className="btn ghost sm" disabled={current >= pages} onClick={() => setPage(current + 1)}>Sau</button></div>
      </div>
      <div className="card pad" style={{ marginTop: 18 }}><h4>Lượt nộp bài theo tuần</h4><SubmissionWeeks weeks={report.weeks} /></div>
      {!!report.assignments.length && <><div className="field" style={{ marginTop: 18 }}><label htmlFor="report-assignment">Bài tập cần theo dõi</label><select id="report-assignment" value={String(selected?.id ?? "")} onChange={(e) => setAssignmentId(e.target.value)}>{report.assignments.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}</select></div>
      {selected && <><button className="btn ghost" onClick={() => go("l-grade", { gradeSel: String(selected.id) })}>Chấm bài tập này</button><StatusPanel key={`${id}-${selected.id}`} id={String(selected.id)} /></>}</>}
    </>}
  </>;
}
