import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import FileSubmissionPanel from './pages/student/FileSubmissionPanel';
import { submissionService } from './services/submission.service';
import type { Assignment, Role } from './types';

const { auth, app } = vi.hoisted(() => ({
  auth: { isAuthenticated: true, role: 'student' as Role },
  app: { updateMine: vi.fn(), toast: vi.fn() },
}));
vi.mock('./context/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('./context/AppContext', () => ({ useApp: () => app }));
vi.mock('./services/submission.service', () => ({ submissionService: {
  getMySubmissionHistory: vi.fn(), submitFile: vi.fn(), downloadFile: vi.fn(),
} }));

beforeEach(() => {
  vi.resetAllMocks();
  auth.isAuthenticated = true;
  auth.role = 'student';
  vi.mocked(submissionService.getMySubmissionHistory).mockResolvedValue([]);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

function openAdminUsers() {
  render(<MemoryRouter initialEntries={['/admin/users']}><Routes>
    <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
      <Route path="/admin/users" element={<p>Admin Users</p>} />
    </Route>
    <Route path="/student" element={<p>Student Home</p>} />
    <Route path="/login" element={<p>Login required</p>} />
  </Routes></MemoryRouter>);
}

it('TC-06 student opening /admin/users is redirected by the role guard', async () => {
  openAdminUsers();
  expect(await screen.findByText('Student Home')).toBeTruthy();
  expect(screen.queryByText('Admin Users')).toBeNull();
});
it('TC-06 admin opening /admin/users is admitted by the role guard', async () => {
  auth.role = 'admin';
  openAdminUsers();
  expect(await screen.findByText('Admin Users')).toBeTruthy();
});
it('TC-05 unauthenticated user opening a protected route is redirected to login', async () => {
  auth.isAuthenticated = false;
  openAdminUsers();
  expect(await screen.findByText('Login required')).toBeTruthy();
  expect(screen.queryByText('Admin Users')).toBeNull();
});

it('TC-39 client clock ahead must not prevent submitting before the server deadline', async () => {
  // Server fixture is still one minute before the deadline. Only the client
  // clock is simulated ahead. The HTTP endpoint is covered by qa-workflow.
  const deadline = '2099-01-01T00:00:00Z';
  const serverNow = Date.parse(deadline) - 60_000;
  const assignment: Assignment = {
    id: '1', course: '1', title: 'QA FILE', type: 'file', desc: '',
    deadline: '01/01/2099, 00:00', deadlineAt: deadline, max: 10,
    allowLate: false, mine: { state: 'todo' }, subs: [],
  };
  const clock = vi.spyOn(Date, 'now').mockReturnValue(serverNow);
  render(<FileSubmissionPanel assignment={assignment} />);
  const before = await screen.findByLabelText('Chọn file bài nộp') as HTMLInputElement;
  expect(before.disabled).toBe(false);
  cleanup();
  clock.mockReturnValue(serverNow + 120_000);
  render(<FileSubmissionPanel assignment={assignment} />);
  const after = await screen.findByLabelText('Chọn file bài nộp') as HTMLInputElement;
  // Requirement assertion: keep the upload path available so that the
  // server, not the client's clock, decides whether submission is late.
  // Current source may fail here; do not invert this assertion to hide it.
  expect(after.disabled, 'Client clock must not block a server-on-time upload').toBe(false);
});
