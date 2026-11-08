import { useEffect, useState } from "react";
import { Avatar } from "../../components/ui";
import { fmtScore, scoreClass } from "../../data/helpers";
import { courseService } from "../../services/course.service";
import { gradingService, type GradingSubmission } from "../../services/grading.service";
import { getApiErrorMessage } from "../../services/apiClient";
import type { CourseMemberItem } from "../../services/types";

export default function Roster({ courseId, assignmentIds }: { courseId: string; assignmentIds: string[] }) {
  const [members, setMembers] = useState<CourseMemberItem[]>([]);
  const [submissions, setSubmissions] = useState<GradingSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statsError, setStatsError] = useState("");
  const [statsLoading, setStatsLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const assignmentKey = JSON.stringify(assignmentIds);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setMembers([]);
    courseService.getCourseMembers(courseId).then((items) => {
      if (active) setMembers(items.filter((item) => item.role === "STUDENT"));
    }).catch((err) => {
      if (active) setError(getApiErrorMessage(err));
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [courseId, retry]);

  useEffect(() => {
    let active = true;
    setStatsLoading(true);
    setStatsError("");
    setSubmissions([]);
    const ids: string[] = JSON.parse(assignmentKey);
    Promise.all(ids.map((id) => gradingService.submissions(Number(id)))).then((results) => {
      if (active) setSubmissions(results.flatMap((result) => result.items));
    }).catch((err) => {
      if (active) setStatsError(getApiErrorMessage(err));
    }).finally(() => { if (active) setStatsLoading(false); });
    return () => { active = false; };
  }, [courseId, assignmentKey, retry]);

  const statsReady = !statsLoading && !statsError;
  return (
    <>
      {error && <p role="alert">Không tải được danh sách lớp: {error} <button className="link-btn" onClick={() => setRetry((n) => n + 1)}>Thử lại</button></p>}
      {statsError && <p role="alert">Không tải được thống kê bài nộp: {statsError} <button className="link-btn" onClick={() => setRetry((n) => n + 1)}>Thử lại</button></p>}
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Sinh viên</th><th>MSSV</th><th>Đã nộp</th><th>Chưa nộp</th><th>Điểm TB</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={5}>Đang tải danh sách sinh viên…</td></tr> : !error && !members.length ? <tr><td colSpan={5}>Lớp chưa có sinh viên.</td></tr> : members.map((member, index) => {
              const own = submissions.filter((s) => String(s.studentId) === member.userId);
              const done = new Set(own.map((s) => s.assignmentId)).size;
              const scores = own.filter((s) => s.status === "GRADED" && s.score !== null).map((s) => s.score as number);
              const avg = statsReady && scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null;
              return (
                <tr key={member.userId}>
                  <td data-l="Sinh viên" className="cell-main"><span style={{ display: "flex", alignItems: "center", gap: 10 }}><Avatar name={member.user.name} av={"av-" + ((index % 6) + 1)} size="sm" /><b>{member.user.name}</b></span></td>
                  <td data-l="MSSV"><span className="mono">{member.user.code || "—"}</span></td>
                  <td data-l="Đã nộp">{statsReady ? `${done}/${assignmentIds.length}` : "—"}</td>
                  <td data-l="Chưa nộp">{statsReady ? assignmentIds.length - done : "—"}</td>
                  <td data-l="Điểm TB"><span className={"score " + (avg === null ? "" : scoreClass(avg))}>{fmtScore(avg)}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!loading && !error && <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 10 }}>Hiển thị {members.length} sinh viên của lớp. Điểm TB tính trên các bài đã chấm.</p>}
    </>
  );
}
