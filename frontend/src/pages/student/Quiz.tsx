import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { assignmentService } from "../../services/assignment.service";
import { submissionService } from "../../services/submission.service";
import { quizService } from "../../services/quiz.service";
import { getApiErrorMessage } from "../../services/apiClient";
import type { QuizQuestionDto, QuizSubmission, QuizSummary } from "../../services/types";
import { QuizHistory, quizDate, quizScore } from "../quiz/QuizHistory";

export default function Quiz() {
  const { assignId = "" } = useParams();
  const validId = /^\d+$/.test(assignId) && Number.isSafeInteger(Number(assignId)) && Number(assignId) > 0;
  const [summary, setSummary] = useState<QuizSummary | null>(null);
  const [questions, setQuestions] = useState<QuizQuestionDto[]>([]);
  const [history, setHistory] = useState<QuizSubmission[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<QuizSubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const submitRef = useRef(false);
  const currentId = useRef(assignId);
  currentId.current = assignId;
  useEffect(() => {
    let active = true;
    setLoading(true); setError(""); setResult(null); setAnswers({}); setSummary(null);
    if (!validId) { setError("Bài trắc nghiệm không hợp lệ. Hãy mở bài từ danh sách Trắc nghiệm."); setLoading(false); return; }
    Promise.all([quizService.detail(assignId), assignmentService.getQuizQuestions(assignId), submissionService.getQuizHistory(assignId)])
      .then(([current, quiz, attempts]) => {
        if (!active) return;
        setSummary(current); setQuestions(quiz.items); setHistory(attempts.items);
      }).catch((err) => { if (active) setError(getApiErrorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [assignId, reload, validId]);
  useEffect(() => {
    if (!Object.keys(answers).length || result) return;
    const beforeUnload = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [answers, result]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitRef.current || result || !questions.length) return;
    submitRef.current = true; setSubmitting(true); setError("");
    try {
      const attempt = await submissionService.submitQuiz(assignId, questions.map((question) => ({
        questionId: question.id,
        selectedOptionIds: answers[question.id] === undefined ? [] : [answers[question.id]],
      })));
      if (currentId.current !== assignId) return;
      setResult(attempt);
      setHistory((items) => [attempt, ...items.filter((item) => item.id !== attempt.id)]);
    } catch (err) { if (currentId.current === assignId) setError(getApiErrorMessage(err)); }
    finally { submitRef.current = false; setSubmitting(false); }
  };
  return <div className="quiz-workspace">
    <Link className="back-link" to="/student/quizzes">← Danh sách trắc nghiệm</Link>
    <div className="quiz-heading"><div><h2>{summary?.title || "Làm bài trắc nghiệm"}</h2>
      {summary && <p>Môn học #{summary.courseId}</p>}</div>
      <button className="btn ghost" disabled={loading || submitting} onClick={() => {
        if (!Object.keys(answers).length || result || window.confirm("Tải lại đề sẽ bỏ các lựa chọn chưa nộp. Tiếp tục?")) setReload((n) => n + 1);
      }}>Tải lại đề</button></div>
    {loading && <p role="status">Đang tải đề và lịch sử…</p>}
    {error && <p className="quiz-error" role="alert">{error}</p>}
    {!loading && summary && <>
      <section className="card quiz-panel">
        {summary.description && <p className="quiz-description">{summary.description}</p>}
        <p>Hạn nộp: {quizDate(summary.deadlineAt)} · Điểm tối đa: {quizScore(summary.maxScore)}</p>
        <p>{summary.allowLate ? "Cho phép nộp trễ, bài nộp sẽ được đánh dấu riêng." : "Không cho phép nộp trễ."}</p>
        <p>{questions.length} câu · Chọn một đáp án cho mỗi câu. Câu bỏ trống được tính 0 điểm.</p>
      </section>
      {result ? <section className="card quiz-panel quiz-result" aria-label="Kết quả bài làm" role="status">
        <h3>Đã nộp bài thành công</h3><p className="quiz-result-score">{quizScore(result.score)} / {quizScore(summary.maxScore)}</p>
        <p>Lần nộp {result.attemptNo} · {quizDate(result.submittedAt)} · {result.isLate ? "Nộp trễ" : "Đúng hạn"}</p>
        <button className="btn" onClick={() => setReload((n) => n + 1)}>Làm lại</button>
      </section> : !questions.length ? <p className="quiz-notice">Bài trắc nghiệm chưa có câu hỏi.</p> : <form onSubmit={submit}>
        <fieldset className="quiz-fieldset" disabled={submitting}>
          {questions.map((question, index) => <fieldset className="card quiz-panel" key={question.id}>
            <legend>Câu {index + 1} · Trọng số {quizScore(question.points)}</legend>
            <p className="quiz-question-content">{question.content}</p>
            <div className="quiz-options">{question.options.map((option, optionIndex) => <label className={"quiz-choice" + (answers[question.id] === option.id ? " selected" : "")} key={option.id}>
              <input type="radio" name={`question-${question.id}`} checked={answers[question.id] === option.id}
                onChange={() => setAnswers((current) => ({ ...current, [question.id]: option.id }))} />
              <span className="quiz-choice-number">{optionIndex + 1}</span><span>{option.content}</span>
            </label>)}</div>
            {answers[question.id] !== undefined && <button className="link-btn" type="button" onClick={() => setAnswers((current) => {
              const next = { ...current }; delete next[question.id]; return next;
            })}>Bỏ chọn câu này</button>}
          </fieldset>)}
          <div className="quiz-actions"><p>Đã trả lời {Object.keys(answers).length}/{questions.length} câu</p>
            <button className="btn" type="submit">{submitting ? "Đang nộp bài…" : "Nộp bài & xem điểm"}</button></div>
        </fieldset>
      </form>}
      <QuizHistory items={history} />
    </>}
  </div>;
}
