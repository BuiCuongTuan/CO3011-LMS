import { Fragment, useMemo, useState } from 'react';
import { Icon } from '../../components/Icon';
import type { ReportAssignment, ReportGradeCell, ReportGradeRow, ReportGradebook } from '../../services/report.service';

type Filter = 'all' | 'missing' | 'pending' | 'late';
type Sort = 'name' | 'missing' | 'late' | 'pending';

interface Row {
  student: ReportGradeRow;
  submitted: number; missing: number; late: number; pending: number;
}

const norm = (v: string) => v.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();

function summarize(student: ReportGradeRow, assignments: ReportAssignment[]): Row {
  let submitted = 0, late = 0, pending = 0;
  for (const a of assignments) {
    const cell: ReportGradeCell | undefined = student.results[a.id];
    if (!cell?.submissionId) continue;
    submitted++;
    if (cell.isLate) late++;
    if (cell.gradingStatus === 'SUBMITTED') pending++;
  }
  return { student, submitted, missing: assignments.length - submitted, late, pending };
}

const selectStyle: React.CSSProperties = {
  boxSizing: 'border-box', height: 40, padding: '0 30px 0 12px', fontSize: 14, color: 'var(--ink)', background: 'var(--surface)',
  border: '1px solid var(--line-strong)', borderRadius: 8, cursor: 'pointer',
};
const count = (n: number, color: string) => (n ? <b style={{ color }}>{n}</b> : <span style={{ color: 'var(--muted)' }}>0</span>);

/**
 * Bảng điểm tổng hợp: MỖI SINH VIÊN MỘT DÒNG với số liệu tóm tắt (đã nộp, chưa nộp, nộp trễ, chờ chấm).
 * Điểm từng bài nằm trong phần mở rộng của dòng, nên số cột không phụ thuộc số bài tập của môn.
 */
export default function GradebookSummary({ gradebook, query, onOpen }: {
  gradebook: ReportGradebook; query: string; onOpen: (assignmentId: string, submissionId: string, type: string) => void;
}) {
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('name');
  const [open, setOpen] = useState<Set<string>>(new Set());
  const total = gradebook.assignments.length;

  const rows = useMemo(() => gradebook.students.map((s) => summarize(s, gradebook.assignments)), [gradebook]);
  const shown = useMemo(() => {
    const q = norm(query.trim());
    const list = rows.filter((r) =>
      (!q || norm(r.student.studentName).includes(q) || r.student.studentCode.toLowerCase().includes(q)) &&
      (filter === 'all' || (filter === 'missing' ? r.missing > 0 : filter === 'pending' ? r.pending > 0 : r.late > 0)));
    const byName = (a: Row, b: Row) => a.student.studentName.localeCompare(b.student.studentName, 'vi');
    return list.slice().sort(
      sort === 'missing' ? (a, b) => b.missing - a.missing || byName(a, b)
        : sort === 'late' ? (a, b) => b.late - a.late || byName(a, b)
          : sort === 'pending' ? (a, b) => b.pending - a.pending || byName(a, b)
            : byName,
    );
  }, [rows, query, filter, sort]);

  const toggle = (id: string) => setOpen((prev) => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; });

  if (!gradebook.students.length) return <div className="card pad">Không có sinh viên phù hợp.</div>;
  if (!total) return <div className="card pad">Chưa có bài tập đã công bố trong môn này.</div>;

  return (
    <div className="card">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid var(--line)' }}>
        <div style={{ minWidth: 0 }}>
          <b>{shown.length}/{rows.length} sinh viên · {total} bài đã công bố</b>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
            Bấm một dòng để xem điểm từng bài.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select aria-label="Lọc sinh viên" value={filter} onChange={(e) => setFilter(e.target.value as Filter)} style={selectStyle}>
            <option value="all">Tất cả sinh viên</option>
            <option value="missing">Còn bài chưa nộp</option>
            <option value="pending">Có bài chờ chấm</option>
            <option value="late">Có bài nộp trễ</option>
          </select>
          <select aria-label="Sắp xếp" value={sort} onChange={(e) => setSort(e.target.value as Sort)} style={selectStyle}>
            <option value="name">Sắp xếp: Tên A–Z</option>
            <option value="missing">Sắp xếp: Chưa nộp nhiều nhất</option>
            <option value="late">Sắp xếp: Nộp trễ nhiều nhất</option>
            <option value="pending">Sắp xếp: Chờ chấm nhiều nhất</option>
          </select>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Sinh viên</th><th>Đã nộp</th><th>Chưa nộp</th><th>Nộp trễ</th><th>Chờ chấm</th></tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const id = r.student.studentId;
              const isOpen = open.has(id);
              return (
                <Fragment key={id}>
                  <tr onClick={() => toggle(id)} style={{ cursor: 'pointer' }}>
                    <td className="cell-main">
                      <button
                        type="button" className="link-btn" aria-expanded={isOpen} aria-label={`${isOpen ? 'Thu gọn' : 'Xem'} điểm từng bài của ${r.student.studentName}`}
                        onClick={(e) => { e.stopPropagation(); toggle(id); }}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, textAlign: 'left' }}
                      >
                        <span style={{ display: 'inline-flex', transition: 'rotate .15s', rotate: isOpen ? '90deg' : '0deg' }}><Icon name="chevR" size={15} /></span>
                        <b>{r.student.studentName}</b>
                      </button>
                      <div className="mono" style={{ marginLeft: 21, fontSize: 12.5, color: 'var(--muted)' }}>{r.student.studentCode}</div>
                    </td>
                    <td>
                      <b>{r.submitted}</b><span style={{ color: 'var(--muted)' }}>/{total}</span>
                      <div style={{ height: 4, width: 90, marginTop: 5, borderRadius: 4, background: 'var(--line)' }}>
                        <div style={{ height: '100%', width: `${(r.submitted / total) * 100}%`, borderRadius: 4, background: 'var(--brand)' }} />
                      </div>
                    </td>
                    <td>{count(r.missing, 'var(--red)')}</td>
                    <td>{count(r.late, 'var(--amber)')}</td>
                    <td>{count(r.pending, 'var(--blue)')}</td>
                  </tr>
                  {isOpen && (
                    <tr>
                      <td colSpan={5} style={{ background: 'var(--surface-2)', padding: '8px 16px 14px 37px' }}>
                        <div style={{ display: 'grid', gap: 2 }}>
                          {gradebook.assignments.map((a) => {
                            const cell = r.student.results[a.id];
                            const has = !!cell?.submissionId;
                            return (
                              <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '7px 0', borderBottom: '1px dashed var(--line)' }}>
                                <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={a.title}>
                                  {a.title} <span style={{ color: 'var(--muted)', fontSize: 12 }}>· {a.type === 'QUIZ' ? 'Quiz' : 'Nộp file'}</span>
                                </span>
                                {!has ? (
                                  <span style={{ color: 'var(--red)', fontSize: 13.5 }}>Chưa nộp</span>
                                ) : (
                                  <>
                                    {cell.isLate && <span style={{ color: 'var(--amber)', fontSize: 13 }}>Nộp trễ</span>}
                                    <b style={{ minWidth: 64, textAlign: 'right' }}>
                                      {cell.gradingStatus === 'GRADED' && cell.score !== null ? `${cell.score}/${a.maxScore}` : <span style={{ color: 'var(--blue)', fontWeight: 600 }}>Chờ chấm</span>}
                                    </b>
                                    <button type="button" className="link-btn" onClick={() => onOpen(a.id, cell.submissionId!, a.type)}>
                                      {a.type === 'QUIZ' ? 'Xem kết quả' : 'Chấm điểm'}
                                    </button>
                                  </>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
            {!shown.length && <tr><td colSpan={5}>Không có sinh viên phù hợp.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
