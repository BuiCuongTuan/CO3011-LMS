import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { quizService } from "../../services/quiz.service";
import type { QuizCourse } from "../../services/quiz.service";
import type { QuizSummary } from "../../services/types";
import { getApiErrorMessage } from "../../services/apiClient";

function tomorrowLocal() {
  const date = new Date(Date.now() + 86400000);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function CreateQuizForm({ course, onCancel, onCreated }: {
  course: QuizCourse; onCancel: () => void; onCreated: (quiz: QuizSummary) => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState(tomorrowLocal);
  const [maxScore, setMaxScore] = useState("10");
  const [allowLate, setAllowLate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const create = async (event: FormEvent) => {
    event.preventDefault();
    if (pending.current) return;
    const date = new Date(deadline);
    const score = Number(maxScore);
    if (!title.trim() || title.trim().length > 255 || !Number.isFinite(date.getTime()) || !Number.isFinite(score) ||
      score < 1 || score > 100 || Math.abs(score * 100 - Math.round(score * 100)) > 0.000001) {
      setError("Nhập tên quiz, hạn nộp hợp lệ và điểm tối đa từ 1 đến 100, tối đa hai chữ số thập phân."); return;
    }
    pending.current = true; setBusy(true); setError("");
    try {
      const quiz = await quizService.create(course.id, {
        title: title.trim(), description: description.trim() || null,
        deadlineAt: date.toISOString(), allowLate, maxScore: score,
      });
      if (mounted.current) onCreated(quiz);
    } catch (err) { if (mounted.current) setError(getApiErrorMessage(err)); }
    finally { pending.current = false; if (mounted.current) setBusy(false); }
  };
  return <section className="card quiz-panel" aria-label="Tạo quiz mới">
    <h3>Tạo quiz mới</h3><p>{course.code} · {course.name}</p>
    <p>Quiz được tạo ở trạng thái bản nháp. Sau đó soạn, lưu câu hỏi và công bố cho sinh viên.</p>
    {error && <p className="quiz-error" role="alert">{error}</p>}
    <form onSubmit={create}><fieldset className="quiz-fieldset" disabled={busy}>
      <div className="field"><label htmlFor="quiz-new-title">Tên quiz</label>
        <input id="quiz-new-title" required maxLength={255} value={title} onChange={(event) => setTitle(event.target.value)} /></div>
      <div className="field"><label htmlFor="quiz-new-description">Mô tả</label>
        <textarea id="quiz-new-description" value={description} onChange={(event) => setDescription(event.target.value)} /></div>
      <div className="quiz-create-grid">
        <div className="field"><label htmlFor="quiz-new-deadline">Hạn nộp</label>
          <input id="quiz-new-deadline" type="datetime-local" required value={deadline} onChange={(event) => setDeadline(event.target.value)} /></div>
        <div className="field"><label htmlFor="quiz-new-score">Điểm tối đa</label>
          <input id="quiz-new-score" type="number" min="1" max="100" step="0.01" required value={maxScore} onChange={(event) => setMaxScore(event.target.value)} /></div>
      </div>
      <label className="quiz-correct"><input type="checkbox" checked={allowLate} onChange={(event) => setAllowLate(event.target.checked)} />Cho phép nộp trễ</label>
      <div className="quiz-actions"><button className="btn ghost" type="button" onClick={onCancel}>Hủy</button>
        <button className="btn" type="submit">{busy ? "Đang tạo…" : "Tạo bản nháp & soạn câu hỏi"}</button></div>
    </fieldset></form>
  </section>;
}
