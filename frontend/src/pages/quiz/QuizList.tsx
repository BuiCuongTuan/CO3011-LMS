import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Role } from "../../types";
import { quizService } from "../../services/quiz.service";
import type { QuizCourse } from "../../services/quiz.service";
import { getApiErrorMessage } from "../../services/apiClient";
import type { QuizSummary } from "../../services/types";
import { quizDate, quizScore } from "./QuizHistory";
import CreateQuizForm from "../lecturer/CreateQuizForm";

export default function QuizList({ role }: { role: Extract<Role, "student" | "lecturer"> }) {
  const navigate = useNavigate();
  const [createOpen, setCreateOpen] = useState(false);
  const [courses, setCourses] = useState<QuizCourse[]>([]);
  const [courseId, setCourseId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [items, setItems] = useState<QuizSummary[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [courseError, setCourseError] = useState("");
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    setCoursesLoading(true); setCourseError("");
    quizService.courses(page).then((result) => {
      if (!active) return;
      setCourses(result.items); setTotal(result.total);
      setCourseId((current) => result.items.some((course) => course.id === current) ? current : result.items[0]?.id ?? null);
    }).catch((err) => { if (active) { setCourseError(getApiErrorMessage(err)); setCourses([]); setCourseId(null); } })
      .finally(() => { if (active) setCoursesLoading(false); });
    return () => { active = false; };
  }, [page, reload]);
  useEffect(() => {
    let active = true;
    setItems([]); setError("");
    if (courseId === null) { setLoading(false); return; }
    setLoading(true);
    quizService.list(courseId).then((result) => { if (active) setItems(result.items); })
      .catch((err) => { if (active) setError(getApiErrorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [courseId, reload]);
  const selectedCourse = courses.find((course) => course.id === courseId);
  const changePage = (next: number) => { setCourseId(null); setCourses([]); setPage(next); };
  return <div className="quiz-workspace">
    <div className="quiz-heading"><div><h2>Trắc nghiệm</h2><p>{role === "student" ? "Chọn môn học để làm bài và theo dõi kết quả." : "Chọn môn học để soạn bộ câu hỏi trắc nghiệm."}</p></div>
      <div className="quiz-heading-actions">{role === "lecturer" && <button className="btn" disabled={createOpen || loading || coursesLoading || !selectedCourse || !!courseError}
        onClick={() => setCreateOpen(true)}>Tạo quiz mới</button>}
      <button className="btn ghost" disabled={createOpen || loading || coursesLoading} onClick={() => setReload((n) => n + 1)}>Làm mới</button></div></div>
    {coursesLoading && <p role="status">Đang tải môn học…</p>}
    {courseError && <p className="quiz-error" role="alert">Không tải được danh sách môn học. {courseError}</p>}
    {!coursesLoading && !courseError && <>
      {!courses.length ? <p className="quiz-notice">Chưa có môn học trong trang này.</p> : <div className="field">
        <label htmlFor="quiz-course">Môn học</label><select id="quiz-course" disabled={createOpen} value={courseId ?? ""} onChange={(event) => setCourseId(Number(event.target.value))}>
          {courses.map((course) => <option key={course.id} value={course.id}>{course.code} · {course.name} · {course.semester}</option>)}
        </select></div>}
      <div className="quiz-actions"><button className="btn ghost" disabled={createOpen || page <= 1 || loading} onClick={() => changePage(page - 1)}>Trang môn học trước</button>
        <span>Trang {page}</span><button className="btn ghost" disabled={createOpen || page * 20 >= total || loading} onClick={() => changePage(page + 1)}>Trang môn học sau</button></div>
      {role === "lecturer" && createOpen && selectedCourse && <CreateQuizForm course={selectedCourse} onCancel={() => setCreateOpen(false)}
        onCreated={(quiz) => navigate(`/lecturer/assignments/${quiz.id}/quiz`)} />}
      {loading && <p role="status">Đang tải bài trắc nghiệm…</p>}
      {error && <p className="quiz-error" role="alert">Không tải được danh sách bài tập. {error}</p>}
      {!loading && !error && courseId !== null && !items.length && <div className="card quiz-panel">Chưa có bài trắc nghiệm hiển thị trong môn học này.</div>}
      {!loading && !error && <div className="quiz-list">{items.map((item) => <article className="card quiz-panel" key={item.id}>
        <div className="quiz-heading"><div><span className="caption">{selectedCourse?.code} · {selectedCourse?.name}</span><h3>{item.title}</h3></div>
          {item.publishedAt !== undefined && <span className="chip">{item.publishedAt ? "Đã công bố" : "Bản nháp"}</span>}</div>
        <p>Hạn nộp: {quizDate(item.deadlineAt)} · Điểm tối đa: {quizScore(item.maxScore)}</p>
        <p>{item.allowLate ? "Cho phép nộp trễ" : "Không cho phép nộp trễ"}</p>
        <Link className="btn" to={`/${role}/assignments/${item.id}/quiz`}>{role === "student" ? "Làm bài & xem lịch sử" : "Soạn / xem đề"}</Link>
      </article>)}</div>}
    </>}
  </div>;
}
