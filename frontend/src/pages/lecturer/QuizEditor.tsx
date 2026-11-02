import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { assignmentService } from "../../services/assignment.service";
import { quizService } from "../../services/quiz.service";
import { getApiErrorMessage } from "../../services/apiClient";
import type { QuizQuestionInput, QuizSummary } from "../../services/types";

interface DraftQuestion {
  key: string;
  content: string;
  points: string;
  options: { key: string; content: string; isCorrect: boolean }[];
}
const emptyOption = () => ({ key: crypto.randomUUID(), content: "", isCorrect: false });
const emptyQuestion = (): DraftQuestion => ({ key: crypto.randomUUID(), content: "", points: "1", options: [emptyOption(), emptyOption()] });

export default function QuizEditor() {
  const { assignId = "" } = useParams();
  const [summary, setSummary] = useState<QuizSummary | null>(null);
  const [questions, setQuestions] = useState<DraftQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [reload, setReload] = useState(0);
  const savingRef = useRef(false);
  const currentId = useRef(assignId);
  currentId.current = assignId;
  const [locked, setLocked] = useState(false);
  useEffect(() => {
    let active = true;
    setLoading(true); setError(""); setSuccess(""); setSummary(null); setQuestions([]); setLocked(false);
    Promise.all([quizService.detail(assignId), assignmentService.getQuizQuestions(assignId)]).then(([current, result]) => {
      if (!active) return;
      setSummary(current);
      setQuestions(result.items.length ? result.items.map((question) => ({
        key: String(question.id), content: question.content, points: String(question.points),
        options: question.options.map((option) => ({ key: String(option.id), content: option.content, isCorrect: option.isCorrect === true })),
      })) : [emptyQuestion()]);
    }).catch((err) => { if (active) setError(getApiErrorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [assignId, reload]);

  const changeQuestion = (index: number, patch: Partial<DraftQuestion>) => {
    setSuccess(""); setQuestions((all) => all.map((question, i) => i === index ? { ...question, ...patch } : question));
  };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (savingRef.current || locked) return;
    setError(""); setSuccess("");
    const input: QuizQuestionInput[] = questions.map((question) => ({
      content: question.content.trim(), points: Number(question.points),
      options: question.options.map((option) => ({ content: option.content.trim(), isCorrect: option.isCorrect })),
    }));
    const invalid = input.findIndex((q) => !q.content || !Number.isFinite(q.points) || q.points < 0.1 || q.points > 999.99 ||
      Math.abs(q.points * 100 - Math.round(q.points * 100)) > 0.000001 || q.options.length < 2 ||
      q.options.some((o) => !o.content) || q.options.filter((o) => o.isCorrect).length !== 1);
    if (invalid !== -1) { setError(`Câu ${invalid + 1}: nhập nội dung, điểm hợp lệ và đánh dấu đúng một đáp án đúng.`); return; }
    savingRef.current = true; setSaving(true);
    try {
      await assignmentService.saveQuizQuestions(assignId, input);
      if (currentId.current !== assignId) return;
      setSuccess("Đã lưu bộ câu hỏi.");
    } catch (err) {
      if (currentId.current !== assignId) return;
      setError("Các thay đổi chưa được lưu. " + getApiErrorMessage(err));
      if ((err as { code?: string }).code === "CONFLICT") setLocked(true);
    } finally { savingRef.current = false; setSaving(false); }
  };
  return <div className="quiz-workspace">
    <Link className="back-link" to="/lecturer/quizzes">← Danh sách trắc nghiệm</Link>
    <div className="quiz-heading"><div><h2>{summary?.title || "Soạn đề trắc nghiệm"}</h2>{summary && <p>Môn học #{summary.courseId}</p>}</div>
      <button className="btn ghost" disabled={loading || saving} onClick={() => {
        if (window.confirm("Tải lại đề đang lưu? Các thay đổi chưa lưu sẽ bị bỏ.")) setReload((n) => n + 1);
      }}>Tải lại đề</button></div>
    {loading && <p role="status">Đang tải bộ câu hỏi…</p>}
    {error && <p role="alert" className="quiz-error">{error}</p>}
    {success && <p role="status" className="quiz-success">{success}</p>}
    {!loading && summary && <form onSubmit={save}>
      {locked && <p className="quiz-notice">Backend đã từ chối sửa đề. Bộ câu hỏi hiện chỉ được xem; các thay đổi vừa nhập chưa được lưu.</p>}
      <fieldset className="quiz-fieldset" disabled={saving || locked}>
        {questions.map((question, index) => <section className="card quiz-panel" key={question.key}>
          <div className="quiz-heading"><h3>Câu {index + 1}</h3><button className="btn ghost sm" type="button" disabled={questions.length <= 1}
            onClick={() => { setSuccess(""); setQuestions((all) => all.filter((_, i) => i !== index)); }}>Xóa câu</button></div>
          <div className="field"><label htmlFor={`content-${question.key}`}>Nội dung câu hỏi</label><textarea id={`content-${question.key}`} required value={question.content}
            onChange={(e) => changeQuestion(index, { content: e.target.value })} /></div>
          <div className="field"><label htmlFor={`points-${question.key}`}>Điểm trọng số</label><input id={`points-${question.key}`} type="number" min="0.1" max="999.99" step="0.01" required value={question.points}
            onChange={(e) => changeQuestion(index, { points: e.target.value })} /></div>
          <p>Đánh dấu một đáp án đúng:</p>
          {question.options.map((option, optionIndex) => <div className="quiz-option-editor" key={option.key}>
            <label className="quiz-correct"><input type="radio" name={`correct-${question.key}`} checked={option.isCorrect} aria-label={`Câu ${index + 1}: đáp án ${optionIndex + 1} đúng`}
              onChange={() => changeQuestion(index, { options: question.options.map((o, i) => ({ ...o, isCorrect: i === optionIndex })) })} /><span>Đúng</span></label>
            <input aria-label={`Câu ${index + 1}: nội dung đáp án ${optionIndex + 1}`} required value={option.content}
              onChange={(e) => changeQuestion(index, { options: question.options.map((o, i) => i === optionIndex ? { ...o, content: e.target.value } : o) })} />
            <button type="button" className="btn ghost sm" disabled={question.options.length <= 2} aria-label={`Xóa đáp án ${optionIndex + 1} của câu ${index + 1}`}
              onClick={() => changeQuestion(index, { options: question.options.filter((_, i) => i !== optionIndex) })}>Xóa</button>
          </div>)}
          <button className="btn ghost sm" type="button" onClick={() => changeQuestion(index, { options: [...question.options, emptyOption()] })}>Thêm lựa chọn</button>
        </section>)}
        <div className="quiz-actions"><button className="btn ghost" type="button" onClick={() => { setSuccess(""); setQuestions((all) => [...all, emptyQuestion()]); }}>Thêm câu hỏi</button>
          <button className="btn" type="submit">{saving ? "Đang lưu…" : "Lưu bộ câu hỏi"}</button></div>
      </fieldset>
    </form>}
  </div>;
}
