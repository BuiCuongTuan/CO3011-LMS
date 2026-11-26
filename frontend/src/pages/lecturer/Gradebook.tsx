import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { getApiErrorMessage } from '../../services/apiClient';
import { courseService } from '../../services/course.service';
import { gradingService } from '../../services/grading.service';
import { reportService } from '../../services/report.service';
import type { ReportAssignmentStatus, ReportGradebook, ReportOverview, ReportStatusRow } from '../../services/report.service';
import type { CourseClassItem, CourseItem } from '../../services/types';
import './reports.css';

type Tab = 'overview' | 'status' | 'gradebook';
type Filter = 'all' | 'missing' | 'submitted' | 'late' | 'pending';
const dateText = (value: string | null) => value ? new Date(value).toLocaleString('vi-VN') : '—';
const matches = (name: string, code: string, query: string) =>
  `${name} ${code}`.toLocaleLowerCase('vi').includes(query.trim().toLocaleLowerCase('vi'));

export default function Gradebook() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const courseId = params.get('courseId') || '';
  const classId = params.get('classId') || '';
  const assignmentId = params.get('assignmentId') || '';
  const tab = (['overview', 'status', 'gradebook'].includes(params.get('tab') || '') ? params.get('tab') : 'overview') as Tab;
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [classes, setClasses] = useState<CourseClassItem[]>([]);
  const [overview, setOverview] = useState<ReportOverview | null>(null);
  const [status, setStatus] = useState<ReportAssignmentStatus | null>(null);
  const [gradebook, setGradebook] = useState<ReportGradebook | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [loading, setLoading] = useState(false);
  const [retry, setRetry] = useState(0);
  const [fileBusy, setFileBusy] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => value ? next.set(key, value) : next.delete(key));
    setParams(next);
  };

  useEffect(() => {
    let active = true;
    courseService.getCourses().then((items) => {
      if (!active) return;
      setCourses(items);
      if (!courseId && items.length) update({ courseId: items[0].id });
    }).catch((err) => { if (active) setError(getApiErrorMessage(err)); });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [retry]);

  useEffect(() => {
    let active = true;
    setClasses([]);
    if (!courseId) return;
    courseService.getCourseClasses(courseId).then((items) => { if (active) setClasses(items); })
      .catch((err) => { if (active) setError(getApiErrorMessage(err)); });
    return () => { active = false; };
  }, [courseId, retry]);

  useEffect(() => {
    let active = true;
    setOverview(null); setStatus(null); setGradebook(null); setError(''); setActionError(''); setExportError('');
    if (!courseId) return;
    setLoading(true);
    const load = async () => {
      const summary = await reportService.overview(courseId, classId || undefined);
      if (!active) return;
      setOverview(summary);
      if (tab === 'status' && summary.assignments.length) {
        const selected = summary.assignments.some((item) => item.id === assignmentId) ? assignmentId : summary.assignments[0].id;
        if (selected !== assignmentId) update({ assignmentId: selected });
        const details = await reportService.assignmentStatus(courseId, selected, classId || undefined);
        if (active) setStatus(details);
      }
      if (tab === 'gradebook') {
        const book = await reportService.gradebook(courseId, classId || undefined);
        if (active) setGradebook(book);
      }
    };
    load().catch((err) => { if (active) setError(getApiErrorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId, classId, assignmentId, tab, retry]);

  const shownStatus = useMemo(() => (status?.items || []).filter((row) => {
    if (!matches(row.studentName, row.studentCode, query)) return false;
    if (filter === 'missing') return row.submissionStatus === 'MISSING';
    if (filter === 'submitted') return row.submissionId !== null;
    if (filter === 'late') return row.submissionStatus === 'LATE';
    if (filter === 'pending') return row.gradingStatus === 'SUBMITTED';
    return true;
  }), [status, query, filter]);
  const shownGrades = useMemo(() => (gradebook?.students || []).filter((row) =>
    matches(row.studentName, row.studentCode, query)), [gradebook, query]);
  const openSubmission = (assignment: string, submission: string) =>
    navigate(`/lecturer/grading?assignId=${encodeURIComponent(assignment)}&submissionId=${encodeURIComponent(submission)}`);
  const exportExcel = async () => {
    if (!gradebook || exporting || gradebook.course.id !== courseId || (gradebook.classInfo?.id ?? '') !== classId) return;
    setExporting(true); setExportError('');
    try {
      const { downloadGradebookExcel } = await import('./gradebookExcel');
      await downloadGradebookExcel(gradebook);
    } catch {
      setExportError('Không xuất được bảng điểm Excel. Vui lòng thử lại.');
    } finally { setExporting(false); }
  };
  const download = async (row: ReportStatusRow) => {
    if (!row.submissionId) return;
    setFileBusy(row.submissionId); setActionError('');
    try {
      const [details, blob] = await Promise.all([
        gradingService.get(Number(row.submissionId)), gradingService.file(Number(row.submissionId)),
      ]);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a'); link.href = url; link.download = details.fileName || `bai-nop-${row.studentCode}`; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) { setActionError(getApiErrorMessage(err)); }
    finally { setFileBusy(null); }
  };

  return <section className="reports-page">
    <div className="page-head"><div><h3>Thống kê Báo cáo</h3><p>Theo dõi bài nộp và điểm của từng lớp học phần.</p></div>
      <button className="btn ghost sm" onClick={() => setRetry((n) => n + 1)}>Tải lại</button></div>
    <div className="card pad reports-controls">
      <label>Môn học<select aria-label="Chọn môn học" value={courseId} onChange={(event) => update({ courseId: event.target.value, classId: null, assignmentId: null })}>
        {!courseId && <option value="">Chọn môn học</option>}
        {courses.map((course) => <option key={course.id} value={course.id}>{course.code} · {course.name} · HK {course.semester}</option>)}
      </select></label>
      <label>Lớp học phần<select aria-label="Chọn lớp học phần" value={classId} onChange={(event) => update({ classId: event.target.value || null })}>
        <option value="">Tất cả lớp</option>{classes.map((item) => <option key={item.id} value={item.id}>{item.code} ({item.studentCount} sinh viên)</option>)}
      </select></label>
    </div>
    <div className="reports-tabs" role="tablist" aria-label="Nội dung báo cáo">
      {([['overview', 'Tổng quan lớp'], ['status', 'Từng bài tập'], ['gradebook', 'Bảng điểm tổng hợp']] as const).map(([key, label]) =>
        <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? 'active' : ''}
          onClick={() => update({ tab: key })}>{label}</button>)}
    </div>
    {error && <div className="note-box" role="alert">{error} <button className="link-btn" onClick={() => setRetry((n) => n + 1)}>Thử lại</button></div>}
    {actionError && <div className="note-box" role="alert">Không tải được bài nộp: {actionError}</div>}
    {loading && <p role="status">Đang tải báo cáo…</p>}
    {!loading && !error && !courses.length && <div className="card pad">Chưa có môn học để xem báo cáo.</div>}
    {!loading && !error && overview && tab === 'overview' && <>
      <div className="reports-kpis">{[
        ['Sinh viên', overview.studentCount], ['Bài đã công bố', overview.publishedAssignmentCount],
        ['Lượt đã nộp', overview.submissionCount], ['Lượt nộp trễ', overview.lateCount], ['Đang chờ chấm', overview.pendingCount],
      ].map(([label, value]) => <div className="card pad reports-kpi" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
      <div className="card table-wrap"><div className="reports-card-head"><b>Bài tập đã công bố</b><span>{overview.classInfo ? `Lớp ${overview.classInfo.code}` : 'Tất cả lớp'}</span></div>
        <table><thead><tr><th>Bài tập</th><th>Loại</th><th>Hạn nộp</th><th>Điểm tối đa</th><th></th></tr></thead><tbody>
          {overview.assignments.map((item) => <tr key={item.id}><td className="cell-main"><b>{item.title}</b></td><td>{item.type}</td><td>{dateText(item.deadlineAt)}</td><td>{item.maxScore}</td><td><button className="link-btn" onClick={() => update({ tab: 'status', assignmentId: item.id })}>Xem tình trạng</button></td></tr>)}
          {!overview.assignments.length && <tr><td colSpan={5}>Chưa có bài tập đã công bố.</td></tr>}
        </tbody></table></div>
    </>}
    {!loading && !error && overview && tab === 'status' && <>
      <div className="card pad reports-toolbar"><label>Bài tập<select aria-label="Chọn bài tập" value={status?.assignment.id || assignmentId || overview.assignments[0]?.id || ''} onChange={(event) => update({ assignmentId: event.target.value })}>
        {overview.assignments.map((item) => <option key={item.id} value={item.id}>{item.title} · {item.type}</option>)}
      </select></label>
        <label>Tìm sinh viên<div className="reports-search"><Icon name="search" size={16} /><input aria-label="Tìm sinh viên" placeholder="Tên hoặc MSSV" value={query} onChange={(event) => setQuery(event.target.value)} /></div></label>
        <label>Trạng thái<select aria-label="Lọc trạng thái" value={filter} onChange={(event) => setFilter(event.target.value as Filter)}>
          <option value="all">Tất cả</option><option value="missing">Chưa nộp</option><option value="submitted">Đã nộp</option><option value="late">Nộp trễ</option><option value="pending">Chưa chấm</option>
        </select></label></div>
      {status ? <div className="card table-wrap"><div className="reports-card-head"><b>{status.assignment.title}</b><span>{shownStatus.length}/{status.items.length} sinh viên · Hạn {dateText(status.assignment.deadlineAt)}</span></div>
        <table><thead><tr><th>Sinh viên</th><th>MSSV</th><th>Tình trạng nộp</th><th>Lần gần nhất</th><th>Thời gian</th><th>Điểm</th><th>Chấm điểm</th><th>Thao tác</th></tr></thead><tbody>
          {shownStatus.map((row) => <tr key={row.studentId}>
            <td className="cell-main"><b>{row.studentName}</b></td><td className="mono">{row.studentCode}</td>
            <td><span className={`reports-badge ${row.submissionStatus.toLowerCase()}`}>{row.submissionStatus === 'MISSING' ? 'Chưa nộp' : row.submissionStatus === 'LATE' ? 'Nộp trễ' : 'Đúng hạn'}</span></td>
            <td>{row.attemptNo ?? '—'}</td><td>{dateText(row.submittedAt)}</td>
            <td>{row.submissionId ? row.score === null ? 'Chưa chấm' : `${row.score}/${status.assignment.maxScore}` : '—'}</td>
            <td>{row.gradingStatus === 'GRADED' ? 'Đã chấm' : row.gradingStatus === 'SUBMITTED' ? 'Chưa chấm' : '—'}</td>
            <td>{row.submissionId && <span className="reports-actions">
              {status.assignment.type === 'FILE' && <button className="link-btn" disabled={fileBusy === row.submissionId} onClick={() => void download(row)}>Tải bài nộp</button>}
              <button className="link-btn" onClick={() => openSubmission(status.assignment.id, row.submissionId!)}>{status.assignment.type === 'FILE' ? 'Chấm điểm' : 'Xem kết quả'}</button>
            </span>}</td>
          </tr>)}
          {!shownStatus.length && <tr><td colSpan={8}>Không có sinh viên phù hợp bộ lọc.</td></tr>}
        </tbody></table></div> : <div className="card pad">Chưa có bài tập đã công bố.</div>}
    </>}
    {!loading && !error && gradebook && tab === 'gradebook' && <>
      <div className="card pad reports-toolbar"><div><b>Điểm theo từng bài</b><p>“Chưa nộp” và “Chưa chấm” được phân biệt riêng.</p>
        <p>Excel gồm toàn bộ sinh viên của môn/lớp đang chọn, không áp dụng ô tìm kiếm.</p></div>
        <button type="button" className="btn soft sm" disabled={exporting || !gradebook.students.length || gradebook.course.id !== courseId || (gradebook.classInfo?.id ?? '') !== classId}
          onClick={() => void exportExcel()}>{exporting ? 'Đang xuất Excel…' : 'Xuất Excel'}</button>
        <div className="reports-search"><Icon name="search" size={16} /><input aria-label="Tìm sinh viên trong bảng điểm" placeholder="Tên hoặc MSSV" value={query} onChange={(event) => setQuery(event.target.value)} /></div></div>
      {exportError && <div className="note-box" role="alert">{exportError}</div>}
      <div className="card table-wrap"><table><thead><tr><th>Sinh viên</th><th>MSSV</th>{gradebook.assignments.map((item) => <th key={item.id} title={item.title}>{item.title}<small>{item.type} · /{item.maxScore}</small></th>)}</tr></thead><tbody>
        {shownGrades.map((row) => <tr key={row.studentId}><td className="cell-main"><b>{row.studentName}</b></td><td className="mono">{row.studentCode}</td>
          {gradebook.assignments.map((item) => { const cell = row.results[item.id]; return <td key={item.id}>{!cell?.submissionId ? <span className="reports-muted">Chưa nộp</span> : <button className="link-btn" title="Mở bài nộp hoặc kết quả" onClick={() => openSubmission(item.id, cell.submissionId!)}>{cell.gradingStatus === 'GRADED' && cell.score !== null ? `${cell.score}/${item.maxScore}` : 'Chưa chấm'}{cell.isLate ? ' · Trễ' : ''}</button>}</td>; })}
        </tr>)}
        {!shownGrades.length && <tr><td colSpan={gradebook.assignments.length + 2}>Không có sinh viên phù hợp.</td></tr>}
      </tbody></table></div>
      {!gradebook.assignments.length && <p>Chưa có bài tập đã công bố trong môn này.</p>}
    </>}
  </section>;
}
