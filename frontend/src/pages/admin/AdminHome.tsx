import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { userService } from '../../services/user.service';
import { getApiErrorMessage } from '../../services/apiClient';
import { useCreateCourse } from '../lecturer/modals';

export default function AdminHome() {
  const createCourse = useCreateCourse();
  const [counts, setCounts] = useState<number[] | null>(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setError(''); setCounts(null);
    Promise.all([userService.getUsers({ pageSize: 1 }), userService.getUsers({ role: 'STUDENT', pageSize: 1 }), userService.getUsers({ role: 'LECTURER', pageSize: 1 }), userService.getUsers({ status: 'DISABLED', pageSize: 1 })])
      .then((items) => { if (active) setCounts(items.map((item) => item.total)); })
      .catch((err) => { if (active) setError(getApiErrorMessage(err)); });
    return () => { active = false; };
  }, [retry]);
  return <>
    <div className="page-head">
      <div><h3>Quản trị hệ thống</h3><p>Thống kê tài khoản từ cơ sở dữ liệu.</p></div>
      <button className="btn ghost" type="button" onClick={createCourse}>Tạo môn học</button>
    </div>
    {error ? <p role="alert">{error} <button className="btn ghost" onClick={() => setRetry((n) => n + 1)}>Thử lại</button></p> : !counts ? <p role="status">Đang tải…</p> : <div className="grid c2">{['Tổng tài khoản', 'Sinh viên', 'Giảng viên', 'Đã khóa'].map((label, i) => <div key={label} className="card pad"><h4>{label}</h4><strong style={{ fontSize: 32 }}>{counts[i]}</strong></div>)}</div>}
    <div style={{ display: 'flex', gap: 12, marginTop: 20 }}><Link className="btn" to="/admin/users">Quản lý tài khoản</Link><Link className="btn ghost" to="/admin/import">Import danh sách lớp</Link><Link className="btn ghost" to="/admin/permissions">Phân quyền vai trò</Link></div>
  </>;
}
