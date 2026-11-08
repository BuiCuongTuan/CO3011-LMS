import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { userService } from '../../services/user.service';
import { getApiErrorMessage } from '../../services/apiClient';
import type { AccountStatus, CreateUserPayload, UserItem, UserRole, UsersListResponse } from '../../services/types';

const roles: Record<UserRole, string> = { ADMIN: 'Admin', LECTURER: 'Giảng viên', STUDENT: 'Sinh viên' };
const statuses: Record<AccountStatus, string> = { ACTIVE: 'Đang hoạt động', INVITED: 'Chờ đăng nhập', DISABLED: 'Đã khóa' };
const labelToRole: Record<string, UserRole> = { 'Sinh viên': 'STUDENT', 'Giảng viên': 'LECTURER', Admin: 'ADMIN' };

export default function AdminUsers() {
  const [params] = useSearchParams();
  const [role, setRole] = useState<UserRole | ''>(labelToRole[params.get('filter') || ''] || '');
  const [status, setStatus] = useState<AccountStatus | ''>(params.get('filter') === 'locked' ? 'DISABLED' : '');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<UsersListResponse>({ items: [], total: 0, page: 1, pageSize: 20 });
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState<UserItem | null | undefined>(undefined);
  const [form, setForm] = useState({ email: '', fullName: '', studentCode: '', role: 'STUDENT' as UserRole, status: 'INVITED' as AccountStatus });
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    const timer = setTimeout(() => {
      userService.getUsers({ page, pageSize: 20, search, role: role || undefined, status: status || undefined })
        .then((result) => { if (active) setData(result); }).catch((err) => { if (active) { setError(getApiErrorMessage(err)); setData({ items: [], total: 0, page, pageSize: 20 }); } })
        .finally(() => { if (active) setLoading(false); });
    }, 200);
    return () => { active = false; clearTimeout(timer); };
  }, [page, search, role, status, reload]);
  const open = (user: UserItem | null) => {
    setEditing(user); setError(''); setMessage('');
    setForm({ email: user?.email || '', fullName: user?.fullName || '', studentCode: user?.studentCode || '', role: user?.role || 'STUDENT', status: user?.status || 'INVITED' });
  };
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError(''); setMessage('');
    const input = { fullName: form.fullName.trim(), role: form.role, studentCode: form.role === 'STUDENT' ? form.studentCode.trim() : null };
    try {
      if (editing) await userService.updateUser(editing.id, { ...input, status: form.status });
      else await userService.createUser({ ...input, email: form.email.trim().toLowerCase() });
      setEditing(undefined); setReload((n) => n + 1); setMessage('Đã lưu tài khoản vào hệ thống.');
    } catch (err) { setError(getApiErrorMessage(err)); }
    finally { setBusy(false); }
  };
  const toggle = async (user: UserItem) => {
    if (busy || !window.confirm(`${user.status === 'DISABLED' ? 'Mở khóa' : 'Khóa'} tài khoản ${user.email}?`)) return;
    setBusy(true); setError(''); setMessage('');
    try {
      await userService.updateUser(user.id, { status: user.status === 'DISABLED' ? 'ACTIVE' : 'DISABLED' });
      setReload((n) => n + 1); setMessage('Đã cập nhật trạng thái tài khoản.');
    } catch (err) { setError(getApiErrorMessage(err)); }
    finally { setBusy(false); }
  };
  const importFile = async (file?: File) => {
    if (!file || busy) return;
    setBusy(true); setError(''); setMessage('');
    try {
      if (file.size > 512000) throw new Error('Tệp JSON tối đa 500 KB.');
      const content: unknown = JSON.parse(await file.text());
      if (!content || typeof content !== 'object' || !('users' in content) || !Array.isArray(content.users)) throw new Error('Tệp phải chứa đối tượng {"users": [...]}.');
      const result = await userService.importUsers(content.users as CreateUserPayload[]);
      setMessage(`Đã tạo ${result.createdCount} tài khoản; bỏ qua ${result.skippedCount} tài khoản trùng email/MSSV.`); setReload((n) => n + 1);
    } catch (err) { setError(getApiErrorMessage(err)); }
    finally { setBusy(false); if (fileRef.current) fileRef.current.value = ''; }
  };
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  return <>
    <div className="page-head"><div><h3>Quản lý tài khoản</h3><p>Mỗi tài khoản có một vai trò. Tài khoản mới ở trạng thái chờ đăng nhập OTP.</p></div>
      <div style={{ display: 'flex', gap: 8 }}><Link className="btn ghost" to="/admin/import">Import danh sách lớp</Link><button className="btn ghost" disabled={busy} onClick={() => fileRef.current?.click()}>Import tài khoản JSON</button><button className="btn" disabled={busy} onClick={() => open(null)}>Thêm tài khoản</button></div></div>
    <input hidden type="file" accept="application/json,.json" ref={fileRef} onChange={(e) => void importFile(e.target.files?.[0])} />
    {error && <div className="note-box" role="alert">{error} <button className="btn ghost sm" onClick={() => setReload((n) => n + 1)}>Thử lại</button></div>}
    {message && <p role="status">{message}</p>}
    {editing !== undefined && <form className="card pad" onSubmit={save} style={{ marginBottom: 20 }}>
      <h4>{editing ? 'Sửa tài khoản' : 'Tạo tài khoản'}</h4>
      <div className="grid c2">
        <div className="field"><label htmlFor="user-name">Họ tên</label><input id="user-name" required maxLength={255} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
        <div className="field"><label htmlFor="user-email">Email trường</label><input id="user-email" required type="email" maxLength={255} disabled={!!editing} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <div className="field"><label htmlFor="user-role">Vai trò</label><select id="user-role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}>{Object.entries(roles).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></div>
        {form.role === 'STUDENT' && <div className="field"><label htmlFor="student-code">MSSV</label><input id="student-code" required maxLength={50} value={form.studentCode} onChange={(e) => setForm({ ...form, studentCode: e.target.value })} /></div>}
        {editing && <div className="field"><label htmlFor="user-status">Trạng thái</label><select id="user-status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as AccountStatus })}>{Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></div>}
      </div><button type="submit" className="btn" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu tài khoản'}</button> <button type="button" className="btn ghost" disabled={busy} onClick={() => setEditing(undefined)}>Hủy</button>
    </form>}
    <div className="card pad" style={{ marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <input aria-label="Tìm tài khoản" placeholder="Tên, email hoặc MSSV…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      <select aria-label="Lọc vai trò" value={role} onChange={(e) => { setRole(e.target.value as UserRole | ''); setPage(1); }}><option value="">Mọi vai trò</option>{Object.entries(roles).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
      <select aria-label="Lọc trạng thái" value={status} onChange={(e) => { setStatus(e.target.value as AccountStatus | ''); setPage(1); }}><option value="">Mọi trạng thái</option>{Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
    </div>
    {loading ? <p role="status">Đang tải tài khoản…</p> : <div className="card table-wrap"><table><thead><tr><th>Người dùng</th><th>MSSV</th><th>Vai trò</th><th>Trạng thái</th><th>Đăng nhập gần nhất</th><th>Thao tác</th></tr></thead><tbody>
      {data.items.map((user) => <tr key={user.id}><td className="cell-main"><b>{user.fullName}</b><div>{user.email}</div></td><td>{user.studentCode || '—'}</td><td>{roles[user.role]}</td><td>{statuses[user.status]}</td><td>{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString('vi-VN') : 'Chưa đăng nhập'}</td><td><button className="btn ghost sm" disabled={busy} onClick={() => open(user)}>Sửa</button> <button className="btn ghost sm" disabled={busy} onClick={() => void toggle(user)}>{user.status === 'DISABLED' ? 'Mở khóa' : 'Khóa'}</button></td></tr>)}
      {!data.items.length && <tr><td colSpan={6}>Không tìm thấy tài khoản phù hợp.</td></tr>}
    </tbody></table><div className="pager"><span>{data.total} tài khoản · Trang {page}/{pages}</span><div><button className="btn ghost sm" disabled={page <= 1} onClick={() => setPage((n) => n - 1)}>Trước</button> <button className="btn ghost sm" disabled={page >= pages} onClick={() => setPage((n) => n + 1)}>Sau</button></div></div></div>}
    <p className="note">Import tối đa 500 tài khoản/lần, định dạng: {'{"users":[{"email":"sv@hcmut.edu.vn","fullName":"Nguyễn Văn A","role":"STUDENT","studentCode":"2211234"}]}'}.</p>
  </>;
}
