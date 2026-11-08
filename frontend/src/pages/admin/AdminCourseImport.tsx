import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { courseService } from '../../services/course.service';
import { getApiErrorMessage } from '../../services/apiClient';
import type { ImportCoursesPayload, ImportCoursesResponse } from '../../services/types';
import { MAX_IMPORT_BYTES, parseCourseImport } from './courseImport';

export default function AdminCourseImport() {
  const { reloadCourses } = useApp();
  const [payload, setPayload] = useState<ImportCoursesPayload | null>(null);
  const [filename, setFilename] = useState('');
  const [reading, setReading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [result, setResult] = useState<ImportCoursesResponse | null>(null);
  const pending = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const selectFile = async (file?: File) => {
    if (!file || pending.current) return;
    pending.current = true;
    setReading(true); setPayload(null); setResult(null); setError(''); setNotice(''); setFilename(file.name);
    try {
      if (!file.name.toLowerCase().endsWith('.json')) throw new Error('Hãy chọn tệp có đuôi .json.');
      if (file.size > MAX_IMPORT_BYTES) throw new Error('Tệp JSON tối đa 100 KB. Hãy chia nhỏ danh sách.');
      const text = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Không đọc được tệp. Hãy chọn lại.'));
        reader.readAsText(file, 'UTF-8');
      });
      setPayload(parseCourseImport(text));
    } catch (err) { setError(getApiErrorMessage(err)); }
    finally { pending.current = false; setReading(false); if (fileRef.current) fileRef.current.value = ''; }
  };

  const importFile = async () => {
    if (!payload || pending.current || result) return;
    pending.current = true; setBusy(true); setError(''); setNotice('');
    try {
      const imported = await courseService.importCourses(payload);
      setResult(imported);
      try { await reloadCourses(); }
      catch { setNotice('Import đã thành công. Hãy tải lại trang để cập nhật danh sách môn học.'); }
    } catch (err) {
      const code = err && typeof err === 'object' && 'code' in err ? err.code : '';
      const message = code === 'HTTP_413' ? 'Dữ liệu gửi vượt giới hạn 100 KB. Hãy chia nhỏ tệp JSON.' : getApiErrorMessage(err);
      setError(code === 'NETWORK_ERROR' ? `${message} Hãy kiểm tra kết quả hoặc thử lại cùng tệp; liên kết trùng sẽ được bỏ qua.` : message);
    } finally { pending.current = false; setBusy(false); }
  };

  const classes = payload?.courses.flatMap((course) => course.classes.map((item) => ({ course, item }))) ?? [];
  const studentCount = new Set(classes.flatMap(({ item }) => item.students.map((p) => p.email))).size;
  const lecturerCount = new Set(classes.flatMap(({ item }) => item.lecturers.map((p) => p.email))).size;
  const stats = result ? [
    ['Môn học mới', result.createdCourseCount], ['Lớp mới', result.createdClassCount], ['Tài khoản mới', result.createdUserCount],
    ['Thành viên môn được thêm', result.addedCourseMemberCount], ['Thành viên lớp được thêm', result.addedClassMemberCount], ['Liên kết lớp đã có', result.skippedClassMemberCount],
  ] : [['Môn học', payload?.courses.length ?? 0], ['Lớp', classes.length], ['Giảng viên', lecturerCount], ['Sinh viên', studentCount]];

  return <>
    <div className="page-head"><div><h3>Import danh sách lớp</h3><p>Nhập môn học, phân công giảng viên và danh sách sinh viên từ tệp JSON.</p></div>
      <a className="btn ghost" href="/course-import-sample.json" download="course-import-sample.json">Tải JSON mẫu</a>
    </div>
    <div className="card pad" style={{ marginBottom: 20 }}>
      <h4>1. Chọn tệp danh sách</h4>
      <p>Tệp tối đa 100 KB. Mỗi lớp cần ít nhất một giảng viên; có thể để danh sách sinh viên trống để phân công giảng dạy trước.</p>
      <div className="field"><label htmlFor="course-import-file">Tệp JSON môn học và lớp</label>
        <input ref={fileRef} id="course-import-file" type="file" accept=".json,application/json" disabled={reading || busy} onChange={(e) => void selectFile(e.target.files?.[0])} />
      </div>
      {filename && <p>Tệp đã chọn: <b>{filename}</b></p>}
      {reading && <p role="status">Đang kiểm tra tệp…</p>}
      <p className="note">Import bổ sung vào danh sách hiện có. Tài khoản mới chờ đăng nhập OTP; dữ liệu trùng được bỏ qua. Nếu có xung đột, toàn bộ lần import sẽ được hoàn tác.</p>
    </div>
    {error && <div className="note-box" role="alert" style={{ marginBottom: 20, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{error}</div>}
    {notice && <p role="status">{notice}</p>}
    {payload && <>
      <h4>{result ? 'Kết quả import' : '2. Kiểm tra danh sách trước khi import'}</h4>
      {result && <p role="status">Import thành công. Dữ liệu đã được lưu vào hệ thống.</p>}
      <div className="grid c2" style={{ marginBottom: 20 }}>{stats.map(([label, count]) => <div className="card pad" key={label}><span>{label}</span><div style={{ fontSize: 28, fontWeight: 700 }}>{count}</div></div>)}</div>
      {!result && <>
        <div className="card table-wrap" style={{ marginBottom: 20 }}><table><thead><tr><th>Môn học</th><th>Học kỳ</th><th>Lớp</th><th>Giảng viên phụ trách</th><th>Sinh viên</th></tr></thead>
          <tbody>{classes.map(({ course, item }) => <tr key={JSON.stringify([course.code, course.semester, item.code])}>
            <td className="cell-main"><b>{course.code}</b><div>{course.name}</div></td><td>{course.semester}</td><td>{item.code}</td>
            <td>{item.lecturers.map((p) => <div key={p.email}>{p.fullName}<div className="note">{p.email}</div></div>)}</td>
            <td>{item.students.length} sinh viên<details><summary>Xem danh sách</summary><ul style={{ maxHeight: 240, overflowY: 'auto', overflowWrap: 'anywhere' }}>{item.students.map((p) => <li key={p.email}>{p.fullName} · {p.studentCode} · {p.email}</li>)}</ul>{!item.students.length && <p>Chưa có sinh viên.</p>}</details></td>
          </tr>)}</tbody></table></div>
        <button className="btn" type="button" disabled={busy || reading} onClick={() => void importFile()}>{busy ? 'Đang import…' : 'Import danh sách'}</button>
        <p className="note">Kiểm tra đúng mã môn, học kỳ và mã lớp. Họ tên, email, MSSV và vai trò phải khớp nếu tài khoản đã tồn tại.</p>
      </>}
      {result && <>
        <div className="card table-wrap" style={{ marginBottom: 20 }}><table><thead><tr><th>Môn học</th><th>Học kỳ</th><th>Lớp</th><th>Giảng viên hiện có</th><th>Sinh viên hiện có</th></tr></thead>
          <tbody>{result.items.map((item, i) => <tr key={item.classId}><td>{classes[i]?.course.code}</td><td>{classes[i]?.course.semester}</td><td>{item.code}</td><td>{item.lecturerCount}</td><td>{item.studentCount}</td></tr>)}</tbody>
        </table></div>
        <Link className="btn ghost" to="/admin/users">Xem tài khoản</Link>
        <p className="note">Chọn tệp khác ở trên để tiếp tục import.</p>
      </>}
    </>}
  </>;
}
