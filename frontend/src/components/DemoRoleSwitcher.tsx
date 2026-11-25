import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/auth.service';
import { getApiErrorMessage } from '../services/apiClient';
import type { UserRole } from '../services/types';
import { HOME_ROUTES } from '../routes/navigation';

const labels = { ACCOUNT: 'Tài khoản thật', ADMIN: 'Quản trị viên', LECTURER: 'Giảng viên', STUDENT: 'Sinh viên' };

export function DemoRoleSwitcher() {
  const { demo } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!demo) return null;
  async function switchRole(role: UserRole | 'ACCOUNT') {
    setBusy(true); setError('');
    try {
      const { user } = await authService.switchDemoRole(role);
      // A full navigation discards forms, caches and pending requests of the old identity.
      window.location.assign(HOME_ROUTES[user.role === 'ADMIN' ? 'admin' : user.role === 'LECTURER' ? 'lecturer' : 'student']);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Không thể chuyển vai trò. Vui lòng thử lại.'));
      setBusy(false);
    }
  }
  return <div className="card pad" style={{ marginBottom: 20 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <label htmlFor="demo-role"><b>Chuyển vai trò demo</b></label>
      <select id="demo-role" value={demo.activeRole} disabled={busy}
        onChange={(event) => void switchRole(event.target.value as UserRole | 'ACCOUNT')}>
        {(['ACCOUNT', ...demo.roles] as const).map((role) => <option key={role} value={role}>{labels[role]}</option>)}
      </select>
      <span style={{ color: 'var(--muted)', overflowWrap: 'anywhere' }}>{demo.accountEmail}</span>
      {busy && <span role="status">Đang chuyển vai trò…</span>}
    </div>
    <p style={{ margin: '8px 0 0', color: 'var(--muted)', fontSize: 13 }}>
      Các vai trò demo dùng hồ sơ riêng trong môn LMS-DEMO. Hãy lưu nội dung đang soạn trước khi chuyển.
    </p>
    {error && <p role="alert">{error}</p>}
  </div>;
}
