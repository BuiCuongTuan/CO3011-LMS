import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { gradingService } from '../../services/grading.service';
import type { GradingAssignment, GradingSubmission } from '../../services/grading.service';
import { getApiErrorMessage } from '../../services/apiClient';
import { courseService } from '../../services/course.service';
import type { CourseClassItem } from '../../services/types';
import { Icon } from '../../components/Icon';
import { useApp } from '../../context/AppContext';

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

// Ô nhập/chọn kích thước "small" (36px) kiểu MUI outlined; focus đổi viền + viền trong 1px (không bị cắt bởi overflow).
const controlStyle: React.CSSProperties = {
  boxSizing: 'border-box', width: '100%', height: 36, margin: 0, padding: '0 12px', fontSize: 14, lineHeight: '20px',
  border: '1px solid var(--line-strong)', borderRadius: 8, background: 'var(--surface)', outline: 'none', appearance: 'none', WebkitAppearance: 'none',
};
const focusProps = {
  onFocus: (e: React.FocusEvent<HTMLElement>) => { e.currentTarget.style.borderColor = 'var(--brand)'; e.currentTarget.style.boxShadow = 'inset 0 0 0 1px var(--brand)'; },
  onBlur: (e: React.FocusEvent<HTMLElement>) => { e.currentTarget.style.borderColor = 'var(--line-strong)'; e.currentTarget.style.boxShadow = 'none'; },
};
function FieldShell({ grow, children }: { grow?: boolean; children: React.ReactNode }) {
  return <div style={{ position: 'relative', display: 'flex', flex: grow ? '1 1 140px' : 'none', minWidth: 0, maxWidth: grow ? 280 : undefined }}>{children}</div>;
}

export default function Grade() {
  const { toast } = useApp();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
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
  const [classes, setClasses] = useState<CourseClassItem[]>([]);
  const [touched, setTouched] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'graded' | 'late'>('all');
  const [query, setQuery] = useState('');
  const assignmentId = Number(params.get('assignId')) || assignments[0]?.id;
  const submissionId = Number(params.get('submissionId'));
  const classId = params.get('classId') || '';
  const assignment = assignments.find((a) => a.id === assignmentId);
  const isQuiz = assignment?.type === 'QUIZ';
  const courseId = assignment?.courseId;
  useEffect(() => {
    let active = true;
    setClasses([]);
    if (!courseId) return;
    courseService.getCourseClasses(String(courseId)).then((list) => { if (active) setClasses(list); }).catch(() => { if (active) setClasses([]); });
    return () => { active = false; };
  }, [courseId]);
  const openQuiz = (id: number) => navigate(`/lecturer/grading/quiz/${id}?assignId=${assignmentId}`);
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    gradingService.assignments().then(({ items }) => { if (active) setAssignments(items); })
      .catch((err) => { if (active) setError(getApiErrorMessage(err)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [retry]);
  useEffect(() => { setStatusFilter('all'); setQuery(''); }, [assignmentId]);
  useEffect(() => {
    let active = true;
    setSelected(null); setSubmissions([]); setMessage('');
    if (!assignmentId) return;
    setLoading(true); setError('');
    gradingService.submissions(assignmentId, classId || undefined).then(({ items }) => {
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
  }, [assignmentId, submissionId, classId, retry]);
  const scoreError = (() => {
    if (!assignment) return '';
    if (!score.trim()) return touched ? 'Vui lòng nhập điểm.' : '';
    const v = Number(score.replace(',', '.'));
    if (!Number.isFinite(v)) return 'Điểm phải là một số.';
    if (v < 0) return 'Điểm không được nhỏ hơn 0.';
    if (v > assignment.maxScore) return `Điểm không được lớn hơn ${assignment.maxScore}.`;
    return '';
  })();
  const q = query.trim().toLowerCase();
  const shown = submissions.filter((s) =>
    (statusFilter === 'all' || (statusFilter === 'graded' ? s.status === 'GRADED' : statusFilter === 'pending' ? s.status !== 'GRADED' : s.isLate)) &&
    (!q || s.studentName.toLowerCase().includes(q) || (s.studentCode || '').toLowerCase().includes(q)));
  const select = (submission: GradingSubmission) => { if (busy) return; setSelected(submission); setScore(submission.score === null ? '' : String(submission.score)); setFeedback(submission.feedback || ''); setMessage(''); setTouched(false); };
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selected || !assignment || busy) return;
    const value = Number(score.replace(',', '.'));
    setTouched(true);
    if (!score.trim() || scoreError) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const updated = await gradingService.grade(selected.id, value, feedback);
      setSubmissions((list) => list.map((item) => item.id === updated.id ? updated : item)); setSelected(updated);
      setScore(String(updated.score)); setFeedback(updated.feedback || ''); toast(`Đã lưu điểm cho <b>${esc(updated.studentName)}</b>: ${updated.score}/${updated.maxScore}. Sinh viên đã có thể xem kết quả.`);
    } catch (err) { const msg = getApiErrorMessage(err); setError(msg); toast(esc(msg), 'alert'); }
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
    {loading ? <p role="status">Đang tải bài nộp…</p> : !assignment ? <p className="card pad">Không có bài tập phù hợp.</p> : <>
      <p>{assignment.courseName} · Hạn: {new Date(assignment.deadlineAt).toLocaleString('vi-VN')} · {submissions.length} bài nộp · {submissions.filter((s) => s.status === 'GRADED').length} đã chấm</p>
      <div id="grade-grid" style={isQuiz ? { gridTemplateColumns: '1fr' } : undefined}><div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '12px 16px', borderBottom: '1px solid var(--line)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '1 1 auto', minWidth: 0 }}>
            <FieldShell grow>
              <span style={{ position: 'absolute', left: 10, top: 0, bottom: 0, display: 'flex', alignItems: 'center', color: 'var(--muted)', pointerEvents: 'none' }}><Icon name="search" size={16} /></span>
              <input type="text" aria-label="Tìm sinh viên" placeholder="Tìm theo tên hoặc MSSV" value={query} onChange={(e) => setQuery(e.target.value)} style={{ ...controlStyle, paddingLeft: 34 }} {...focusProps} />
            </FieldShell>
            {classes.length > 0 && (
              <FieldShell>
                <select aria-label="Lọc theo lớp" value={classId} disabled={busy} onChange={(e) => setParams(e.target.value ? { assignId: String(assignmentId), classId: e.target.value } : { assignId: String(assignmentId) })} style={{ ...controlStyle, paddingRight: 30, cursor: 'pointer' }} {...focusProps}>
                  <option value="">Tất cả lớp</option>
                  {classes.map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}
                </select>
                <span style={{ position: 'absolute', right: 8, top: 0, bottom: 0, display: 'flex', alignItems: 'center', color: 'var(--muted)', pointerEvents: 'none' }}><Icon name="chevD" size={16} /></span>
              </FieldShell>
            )}
            <FieldShell>
              <select aria-label="Lọc theo trạng thái" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} style={{ ...controlStyle, paddingRight: 30, cursor: 'pointer' }} {...focusProps}>
                <option value="all">Tất cả ({submissions.length})</option>
                <option value="pending">Chờ chấm ({submissions.filter((s) => s.status !== 'GRADED').length})</option>
                <option value="graded">Đã chấm ({submissions.filter((s) => s.status === 'GRADED').length})</option>
                <option value="late">Nộp trễ ({submissions.filter((s) => s.isLate).length})</option>
              </select>
              <span style={{ position: 'absolute', right: 8, top: 0, bottom: 0, display: 'flex', alignItems: 'center', color: 'var(--muted)', pointerEvents: 'none' }}><Icon name="chevD" size={16} /></span>
            </FieldShell>
          </div>
          <button type="button" aria-label="Tải lại" title="Tải lại" disabled={busy || loading} onClick={() => setRetry((n) => n + 1)}
            style={{ flex: 'none', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--line-strong)', borderRadius: 8, background: 'var(--surface)', color: 'var(--ink-2)', cursor: busy || loading ? 'not-allowed' : 'pointer', opacity: busy || loading ? 0.5 : 1 }}>
            <Icon name="refresh" size={17} />
          </button>
        </div><div className="table-wrap"><table><thead><tr><th>Sinh viên</th><th>Lần nộp</th><th>Thời gian</th><th>Trạng thái</th><th>Điểm</th>{isQuiz && <th>Bài làm</th>}</tr></thead><tbody>
        {shown.map((s) => <tr key={s.id} className={selected?.id === s.id ? 'row-sel' : ''}><td className="cell-main"><button className="link-btn" disabled={busy} onClick={() => (isQuiz ? openQuiz(s.id) : select(s))}>{s.studentName}</button><div>{s.studentCode}</div></td><td>{s.attemptNo}</td><td>{new Date(s.submittedAt).toLocaleString('vi-VN')}</td><td>{s.status === 'GRADED' ? 'Đã chấm' : 'Chờ chấm'}{s.isLate ? ' · Nộp trễ' : ''}</td><td>{s.score ?? '—'}/{s.maxScore}</td>{isQuiz && <td><button className="btn ghost sm" onClick={() => openQuiz(s.id)}>Xem bài làm</button></td>}</tr>)}
        {!shown.length && <tr><td colSpan={isQuiz ? 6 : 5}>{submissions.length ? 'Không có bài nộp nào khớp bộ lọc.' : 'Chưa có bài nộp cho bài tập này.'}</td></tr>}
      </tbody></table></div></div>{!isQuiz && <div className="card pad" id="grade-panel">{!selected ? <p>Chọn sinh viên để xem và chấm bài nộp.</p> : <form onSubmit={save}>
        <h4>{selected.studentName} · {selected.studentCode}</h4><p>{selected.note}</p>
        {selected.fileId && <button type="button" className="btn ghost" disabled={busy} onClick={() => void download()}>Tải bài nộp: {selected.fileName}</button>}
        <div className="field"><label htmlFor="grade-score">Điểm (tối đa {assignment.maxScore})</label><input id="grade-score" required inputMode="decimal" disabled={busy || assignment.type !== 'FILE'} aria-invalid={!!scoreError} aria-describedby={scoreError ? 'grade-score-err' : undefined} style={scoreError ? { borderColor: 'var(--red)' } : undefined} value={score} onChange={(e) => { setScore(e.target.value); setTouched(true); }} />
          {scoreError && <p id="grade-score-err" role="alert" style={{ color: 'var(--red)', fontSize: 13, margin: '4px 0 0' }}>{scoreError}</p>}</div>
        <div className="field"><label htmlFor="grade-feedback">Phản hồi</label><textarea id="grade-feedback" rows={5} maxLength={10000} disabled={busy || assignment.type !== 'FILE'} value={feedback} onChange={(e) => setFeedback(e.target.value)} /></div>
        {assignment.type === 'FILE' ? <button className="btn" disabled={busy} type="submit">{busy ? 'Đang xử lý…' : 'Lưu điểm & phản hồi'}</button> : <p>Bài trắc nghiệm được chấm tự động, không chỉnh điểm ở A10.</p>}
      </form>}</div>}</div>
    </>}
  </>;
}
