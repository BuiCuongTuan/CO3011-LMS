import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { gradingService } from '../../services/grading.service';
import type { GradingAssignment, GradingSubmission } from '../../services/grading.service';
import { getApiErrorMessage } from '../../services/apiClient';

export default function Grade() {
  const [params, setParams] = useSearchParams();
  const [assignments, setAssignments] = useState<GradingAssignment[]>([]);
  const [submissions, setSubmissions] = useState<GradingSubmission[]>([]);
  const [selected, setSelected] = useState<GradingSubmission | null>(null);
  const [score, setScore] = useState('');
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [retry, setRetry] = useState(0);
  const assignmentId = Number(params.get('assignId')) || assignments[0]?.id;
  const submissionId = Number(params.get('submissionId'));
  const assignment = assignments.find((a) => a.id === assignmentId);
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    gradingService.assignments().then(({ items }) => { if (active) setAssignments(items); })
      .catch((err) => { if (active) setError(getApiErrorMessage(err)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [retry]);
  useEffect(() => {
    let active = true;
    setSelected(null); setSubmissions([]); setMessage('');
    if (!assignmentId) return;
    setLoading(true); setError('');
    gradingService.submissions(assignmentId).then(({ items }) => {
      if (!active) return;
      setSubmissions(items);
      const match = items.find((item) => item.id === submissionId);
      if (match) {
        setSelected(match);
        setScore(match.score === null ? '' : String(match.score));
        setFeedback(match.feedback || '');
      }
    })
      .catch((err) => { if (active) setError(getApiErrorMessage(err)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [assignmentId, submissionId, retry]);
  const select = (submission: GradingSubmission) => { if (busy) return; setSelected(submission); setScore(submission.score === null ? '' : String(submission.score)); setFeedback(submission.feedback || ''); setMessage(''); };
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selected || !assignment || busy) return;
    const value = Number(score.replace(',', '.'));
    if (!score.trim() || !Number.isFinite(value) || value < 0 || value > assignment.maxScore) { setError(`Điểm phải từ 0 đến ${assignment.maxScore}.`); return; }
    setBusy(true); setError(''); setMessage('');
    try {
      const updated = await gradingService.grade(selected.id, value, feedback);
      setSubmissions((list) => list.map((item) => item.id === updated.id ? updated : item)); setSelected(updated);
      setScore(String(updated.score)); setFeedback(updated.feedback || ''); setMessage('Đã lưu điểm và phản hồi. Sinh viên có thể xem kết quả.');
    } catch (err) { setError(getApiErrorMessage(err)); }
    finally { setBusy(false); }
  };
  const download = async () => {
    if (!selected || busy) return;
    setBusy(true); setError('');
    try {
      const blob = await gradingService.file(selected.id); const url = URL.createObjectURL(blob);
      const link = document.createElement('a'); link.href = url; link.download = selected.fileName || 'bai-nop'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) { setError(getApiErrorMessage(err)); }
    finally { setBusy(false); }
  };
  return <>
    <div className="page-head"><div><h3>Chấm điểm &amp; phản hồi</h3><p>Bài nộp mới nhất của từng sinh viên trong môn bạn phụ trách.</p></div>
      <select aria-label="Chọn bài tập" disabled={busy} value={assignmentId || ''} onChange={(e) => setParams({ assignId: e.target.value })}><option value="" disabled>Chọn bài tập</option>{assignments.map((a) => <option key={a.id} value={a.id}>{a.courseCode} · {a.title}</option>)}</select></div>
    {error && <div className="note-box" role="alert">{error}</div>}{message && <p role="status">{message}</p>}
    <button className="btn ghost sm" disabled={busy || loading} onClick={() => setRetry((n) => n + 1)}>Tải lại</button>
    {loading ? <p role="status">Đang tải bài nộp…</p> : !assignment ? <p className="card pad">Không có bài tập phù hợp.</p> : <>
      <p>{assignment.courseName} · Hạn: {new Date(assignment.deadlineAt).toLocaleString('vi-VN')} · {submissions.length} bài nộp · {submissions.filter((s) => s.status === 'GRADED').length} đã chấm</p>
      <div id="grade-grid"><div className="card table-wrap"><table><thead><tr><th>Sinh viên</th><th>Lần nộp</th><th>Thời gian</th><th>Trạng thái</th><th>Điểm</th></tr></thead><tbody>
        {submissions.map((s) => <tr key={s.id} className={selected?.id === s.id ? 'row-sel' : ''}><td className="cell-main"><button className="link-btn" disabled={busy} onClick={() => select(s)}>{s.studentName}</button><div>{s.studentCode}</div></td><td>{s.attemptNo}</td><td>{new Date(s.submittedAt).toLocaleString('vi-VN')}</td><td>{s.status === 'GRADED' ? 'Đã chấm' : 'Chờ chấm'}{s.isLate ? ' · Nộp trễ' : ''}</td><td>{s.score ?? '—'}/{s.maxScore}</td></tr>)}
        {!submissions.length && <tr><td colSpan={5}>Chưa có bài nộp cho bài tập này.</td></tr>}
      </tbody></table></div><div className="card pad" id="grade-panel">{!selected ? <p>Chọn sinh viên để xem và chấm bài nộp.</p> : <form onSubmit={save}>
        <h4>{selected.studentName} · {selected.studentCode}</h4><p>{selected.note}</p>
        {selected.fileId && <button type="button" className="btn ghost" disabled={busy} onClick={() => void download()}>Tải bài nộp: {selected.fileName}</button>}
        <div className="field"><label htmlFor="grade-score">Điểm (tối đa {assignment.maxScore})</label><input id="grade-score" required inputMode="decimal" disabled={busy || assignment.type !== 'FILE'} value={score} onChange={(e) => setScore(e.target.value)} /></div>
        <div className="field"><label htmlFor="grade-feedback">Phản hồi</label><textarea id="grade-feedback" rows={5} maxLength={10000} disabled={busy || assignment.type !== 'FILE'} value={feedback} onChange={(e) => setFeedback(e.target.value)} /></div>
        {assignment.type === 'FILE' ? <button className="btn" disabled={busy} type="submit">{busy ? 'Đang xử lý…' : 'Lưu điểm & phản hồi'}</button> : <p>Bài trắc nghiệm được chấm tự động, không chỉnh điểm ở A10.</p>}
      </form>}</div></div>
    </>}
  </>;
}
