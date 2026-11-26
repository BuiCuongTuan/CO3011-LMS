import { useEffect, useState } from "react";
import { useApp } from "../../context/AppContext";
import { useCreateAssign } from "./modals";
import { LectAssignRow } from "../../components/cards";
import { SubmissionWeeks } from "../../components/SubmissionWeeks";
import { reportService } from "../../services/report.service";
import { getApiErrorMessage } from "../../services/apiClient";
import type { GradebookResponse } from "../../services/types";
export default function LecturerHome() {
  const { courses, assignments, people, go } = useApp();
  const create = useCreateAssign(); const [selected, setSelected] = useState("");
  const id = courses.some((c) => c.id === selected) ? selected : courses[0]?.id ?? "";
  const course = courses.find((c) => c.id === id);
  const [data, setData] = useState<GradebookResponse | null>(null); const [error, setError] = useState(""); const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true; setData(null); setError(""); if (!id) return;
    const refresh = () => reportService.getGradebook(id).then((value) => { if (active) { setData(value); setError(""); } }).catch((err) => { if (active) setError(getApiErrorMessage(err)); });
    void refresh(); const timer = window.setInterval(refresh, 15000);
    return () => { active = false; clearInterval(timer); };
  }, [id, retry]);
  const report = data && String(data.courseId) === id ? data : null;
  const grades = report?.rows.flatMap((r) => r.grades) ?? [];
  return <>
    <div className="page-head"><div><h3>Xin chào, {people.name}</h3><p>{new Date().toLocaleDateString("vi-VN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p></div><button className="btn" disabled={!id} onClick={() => create(id)}>Tạo bài tập mới</button></div>
    <div className="field"><label htmlFor="home-course">Môn học</label><select id="home-course" value={id} onChange={(e) => setSelected(e.target.value)}>{courses.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}</select></div>
    {!id && <p>Chưa có môn học phụ trách.</p>}
    {error && <p role="alert">{error} <button className="btn ghost sm" onClick={() => setRetry((n) => n + 1)}>Thử lại</button></p>}
    {id && !report && !error && <p role="status">Đang tải thống kê...</p>}
    {report && <><div className="grid c2"><div className="card pad"><h4>{report.rows.length} sinh viên</h4><p>{course?.code} · {course?.name}</p></div><div className="card pad"><h4>{grades.filter((g) => g.status === "SUBMITTED").length} bài chờ chấm</h4><p>Đã nộp {grades.filter((g) => g.status !== "NOT_SUBMITTED").length}/{grades.length} · Đã chấm {grades.filter((g) => g.status === "GRADED").length}</p><button className="btn" onClick={() => go("l-book")}>Bảng điểm và tình trạng nộp</button></div></div><div className="card pad" style={{ marginTop: 18 }}><h4>Lượt nộp theo tuần · {course?.code}</h4><SubmissionWeeks weeks={report.weeks} /></div></>}
    <h4 style={{ marginTop: 20 }}>Bài tập của môn {course?.code}</h4>
    {assignments.filter((a) => a.course === id).map((a) => <LectAssignRow key={a.id} assign={a} />)}
    {id && !assignments.some((a) => a.course === id) && <p>Chưa có bài tập.</p>}
  </>;
}
