import type { ReactNode } from 'react';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Person, Role, Screen } from '../types';
import type { AuthUser } from '../services/types';
import { authService } from '../services/auth.service';
import { getApiErrorMessage } from '../services/apiClient';
import { HOME_ROUTES } from '../routes/navigation';

export interface AuthContextValue {
  isAuthenticated: boolean; role: Role; lastRole: Role; screen: Screen;
  enterApp: (user: AuthUser) => void; logout: () => void; people: Person;
  demo: AuthUser['demo'];
}
const AuthCtx = createContext<AuthContextValue | null>(null);
export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const role: Role = user?.role === 'ADMIN' ? 'admin' : user?.role === 'LECTURER' ? 'lecturer' : 'student';
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    for (const key of ['lms_auth', 'lms_role', 'lms_token', 'lms_last_role']) localStorage.removeItem(key);
    authService.getMe().then(({ user: current }) => { if (active) setUser(current); }).catch((err: unknown) => {
      if (!active) return;
      setUser(null);
      if (!['UNAUTHORIZED', 'FORBIDDEN'].includes((err as { code?: string }).code || '')) setError(getApiErrorMessage(err));
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [retry]);
  useEffect(() => {
    const unauthorized = () => { setUser(null); navigate('/login', { replace: true }); };
    window.addEventListener('lms:unauthorized', unauthorized);
    return () => window.removeEventListener('lms:unauthorized', unauthorized);
  }, [navigate]);
  const enterApp = useCallback((current: AuthUser) => {
    setUser(current);
    const key = current.role === 'ADMIN' ? 'admin' : current.role === 'LECTURER' ? 'lecturer' : 'student';
    navigate(HOME_ROUTES[key], { replace: true });
  }, [navigate]);
  const logout = useCallback(() => {
    void authService.logout().then(() => { setUser(null); navigate('/login', { replace: true }); }).catch((err: unknown) => {
      if ((err as { code?: string }).code === 'UNAUTHORIZED') { setUser(null); navigate('/login'); }
      else window.alert(getApiErrorMessage(err, 'Không thể đăng xuất. Vui lòng thử lại.'));
    });
  }, [navigate]);
  if (loading) return <div className="card pad" role="status">Đang kiểm tra phiên đăng nhập…</div>;
  if (error) return <div className="card pad" role="alert">{error} <button className="btn" onClick={() => setRetry((n) => n + 1)}>Kết nối lại</button></div>;
  const people: Person = {
    name: user?.fullName || '', email: user?.email || '', id: String(user?.id || ''), code: user?.studentCode || '',
    av: 'av-1', codeLabel: user?.role === 'STUDENT' ? 'MSSV' : 'Mã tài khoản', unit: 'Đại học Bách khoa',
  };
  return <AuthCtx.Provider value={{ isAuthenticated: !!user, role, lastRole: role, screen: user ? 'app' : 'login', enterApp, logout, people, demo: user?.demo }}>{children}</AuthCtx.Provider>;
}
