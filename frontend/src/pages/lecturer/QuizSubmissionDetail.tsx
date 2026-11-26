import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { getApiErrorMessage } from '../../services/apiClient';
import { gradingService } from '../../services/grading.service';
import type { GradingSubmission, QuizAnswerDetail } from '../../services/grading.service';

const fmt = (iso: string) => new Date(iso).toLocaleString('vi-VN');

/** Chi tiết bài làm trắc nghiệm (tự chấm) của một sinh viên — chỉ xem, không chấm tay. */
export default function QuizSubmissionDetail() {
  const { submissionId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const id = Number(submissionId);
  const [submission, setSubmission] = useState<GradingSubmission | null>(null);
  const [answers, setAnswers] = useState<QuizAnswerDetail[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setSubmission(null); setAnswers(null); setError('');
    if (!Number.isInteger(id) || id <= 0) { setError('Mã bài nộp không hợp lệ.'); return; }
    Promise.all([gradingService.get(id), gradingService.quizAnswers(id)])
      .then(([sub, res]) => { if (active) { setSubmission(sub); setAnswers(res.items); } })
      .catch((err) => { if (active) setError(getApiErrorMessage(err)); });
    return () => { active = false; };
  }, [id]);

  const back = () => navigate(`/lecturer/grading${params.get('assignId') ? `?assignId=${params.get('assignId')}` : ''}`);
  const correct = answers?.filter((q) => q.isCorrect).length ?? 0;
  const earned = answers?.filter((q) => q.isCorrect).reduce((n, q) => n + q.points, 0) ?? 0;
  const total = answers?.reduce((n, q) => n + q.points, 0) ?? 0;

  return (
    <>
      <button type="button" className="back-link" onClick={back}><Icon name="chevL" size={16} /> Quay lại danh sách chấm bài</button>
      {error ? (
        <div className="note-box" role="alert" style={{ marginTop: 12 }}>{error}</div>
      ) : !submission || !answers ? (
        <p role="status" style={{ color: 'var(--muted)' }}>Đang tải bài làm…</p>
      ) : (
        <div style={{ maxWidth: 920, margin: '0 auto', display: 'grid', gap: 16 }}>
          <div className="card pad" style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', fontWeight: 700, letterSpacing: '.05em', textTransform: 'uppercase' }}>
                {submission.courseCode} · {submission.assignmentTitle}
              </div>
              <h3 style={{ margin: '4px 0 2px' }}>{submission.studentName}</h3>
              <div style={{ color: 'var(--muted)', fontSize: 14 }}>
                MSSV {submission.studentCode} · Lần nộp {submission.attemptNo} · {fmt(submission.submittedAt)}
                {submission.isLate ? ' · Nộp trễ' : ''}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1, color: 'var(--brand-ink)' }}>
                {submission.score ?? '—'}<span style={{ fontSize: 18, color: 'var(--muted)', fontWeight: 600 }}>/{submission.maxScore}</span>
              </div>
              <div style={{ marginTop: 6, fontSize: 13.5, color: 'var(--muted)' }}>
                Đúng {correct}/{answers.length} câu · {earned}/{total} điểm · tự động chấm
              </div>
            </div>
          </div>

          {!answers.length && <p className="card pad" style={{ color: 'var(--muted)' }}>Bài trắc nghiệm này chưa có câu hỏi.</p>}
          {answers.map((q) => {
            const tone = q.isCorrect ? 'var(--good)' : 'var(--red)';
            return (
              <div key={q.questionId} className="card pad" style={{ borderLeft: `4px solid ${tone}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'baseline' }}>
                  <b style={{ fontSize: 15 }}>Câu {q.position}. {q.content}</b>
                  <span style={{ flex: 'none', fontSize: 13, color: 'var(--muted)' }}>{q.isCorrect ? q.points : 0}/{q.points} điểm</span>
                </div>
                <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
                  <div style={{ padding: '10px 14px', borderRadius: 10, background: q.isCorrect ? 'rgba(23,138,80,.08)' : 'rgba(214,61,47,.07)', border: `1px solid ${tone}` }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: tone, textTransform: 'uppercase', letterSpacing: '.04em' }}>
                      {q.isCorrect ? '✓ Sinh viên chọn đúng' : q.selectedContent ? '✗ Sinh viên chọn sai' : '✗ Không trả lời'}
                    </div>
                    <div style={{ fontSize: 14.5, marginTop: 2 }}>{q.selectedContent ?? '—'}</div>
                  </div>
                  {!q.isCorrect && (
                    <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(23,138,80,.08)', border: '1px solid var(--good)' }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--good)', textTransform: 'uppercase', letterSpacing: '.04em' }}>Đáp án đúng</div>
                      <div style={{ fontSize: 14.5, marginTop: 2 }}>{q.correctContent ?? '—'}</div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
