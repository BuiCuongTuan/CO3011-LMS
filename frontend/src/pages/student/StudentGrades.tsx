import { useEffect, useState } from 'react';
import { gradingService } from '../../services/grading.service';
import type { GradingSubmission } from '../../services/grading.service';
import { getApiErrorMessage } from '../../services/apiClient';

export default function StudentGrades() {
  const [items, setItems] = useState<GradingSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    const refresh = () => {
      gradingService.mine().then((result) => { if (active) { setItems(result.items); setError(''); } })
        .catch((err) => { if (active) setError(getApiErrorMessage(err)); }).finally(() => { if (active) setLoading(false); });
    };
    setLoading(true); refresh();
    const timer = setInterval(refresh, 15000);
    window.addEventListener('focus', refresh);
    return () => { active = false; clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, [retry]);
  return <>
    <div className="page-head"><div><h3>Điểm &amp; phản hồi</h3><p>Kết quả của bài nộp mới nhất. Trang tự cập nhật mỗi 15 giây.</p></div><button className="btn ghost" disabled={loading} onClick={() => setRetry((n) => n + 1)}>Tải lại</button></div>
    {error && <p role="alert" className="note-box">{error}</p>}
    {loading ? <p role="status">Đang tải kết quả…</p> : items.length ? items.map((s) => <div className="grade-card" key={s.id}>
      <div className="grade-main"><div className="grade-meta">{s.courseCode} · {s.courseName} · {s.isLate ? 'Nộp trễ' : 'Đúng hạn'}</div><h4>{s.assignmentTitle}</h4>
        <p>Lần nộp {s.attemptNo} · {new Date(s.submittedAt).toLocaleString('vi-VN')}</p>
        {s.status === 'GRADED' ? <><div className="feedback-box"><b>Phản hồi:</b> {s.feedback || 'Chưa có nhận xét.'}</div><p>Chấm lúc {s.gradedAt ? new Date(s.gradedAt).toLocaleString('vi-VN') : '—'}</p></> : <p>Đã nhận bài · Chờ giảng viên chấm.</p>}
      </div><div className="grade-score"><strong className="score gs-num">{s.score ?? '—'}</strong><div>/ {s.maxScore} điểm</div></div>
    </div>) : <p className="card pad">Chưa có bài nộp nào. Điểm và phản hồi sẽ hiển thị sau khi giảng viên chấm.</p>}
  </>;
}
