import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { authService } from './services/auth.service';
import { userService } from './services/user.service';
import { gradingService } from './services/grading.service';
import { courseService } from './services/course.service';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import AdminUsers from './pages/admin/AdminUsers';
import Grade from './pages/lecturer/Grade';
import StudentGrades from './pages/student/StudentGrades';

const { enterApp, toast } = vi.hoisted(() => ({ enterApp: vi.fn(), toast: vi.fn() }));
vi.mock('./context/AppContext', () => ({ useApp: () => ({ enterApp, toast }) }));
vi.mock('./services/course.service', () => ({ courseService: { getCourseClasses: vi.fn() } }));
vi.mock('./services/auth.service', () => ({ authService: { getMe: vi.fn(), requestOtp: vi.fn(), verifyOtp: vi.fn(), logout: vi.fn() } }));
vi.mock('./services/user.service', () => ({ userService: { getUsers: vi.fn(), createUser: vi.fn(), updateUser: vi.fn(), importUsers: vi.fn() } }));
vi.mock('./services/grading.service', () => ({ gradingService: { assignments: vi.fn(), submissions: vi.fn(), grade: vi.fn(), mine: vi.fn() } }));
const user = { id: 4, email: 'sv@hcmut.edu.vn', fullName: 'Sinh viên thật', studentCode: '2210001', role: 'STUDENT' as const, status: 'ACTIVE' as const };
const account = { ...user, createdAt: '2026-10-31T00:00:00Z', lastLoginAt: null };
const assignment = { id: 1, title: 'Milestone 1', type: 'FILE' as const, maxScore: 10, deadlineAt: '2026-11-07T00:00:00Z', allowLate: true, courseId: 1, courseCode: 'CO3011', courseName: 'Quản lý dự án' };
const submission = { id: 1, assignmentId: 1, studentId: 4, attemptNo: 1, status: 'SUBMITTED' as const, isLate: true, note: null, score: null, feedback: null, gradedBy: null, gradedAt: null, submittedAt: '2026-10-31T00:00:00Z', assignmentTitle: 'Milestone 1', type: 'FILE' as const, maxScore: 10, courseId: 1, courseCode: 'CO3011', courseName: 'Quản lý dự án', studentName: 'Sinh viên thật', studentCode: '2210001', fileId: null, fileName: null };
beforeEach(() => { vi.resetAllMocks(); vi.mocked(courseService.getCourseClasses).mockResolvedValue([]); localStorage.clear(); });
afterEach(() => { cleanup(); });

describe('A5 session and real login UI', () => {
  it('returns to login when a restored demo session no longer has permission', async () => {
    vi.mocked(authService.getMe).mockRejectedValue({ code: 'FORBIDDEN', message: 'Demo access revoked' });
    function Probe() { const auth = useAuth(); return <p>{auth.isAuthenticated ? 'Signed in' : 'Login required'}</p>; }
    render(<MemoryRouter><AuthProvider><Probe /></AuthProvider></MemoryRouter>);
    expect(await screen.findByText('Login required')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });
  it('restores server user instead of trusting localStorage role', async () => {
    localStorage.setItem('lms_auth', 'true'); localStorage.setItem('lms_role', 'admin');
    vi.mocked(authService.getMe).mockResolvedValue({ user });
    function Probe() { const auth = useAuth(); return <p>{auth.people.name} · {auth.role}</p>; }
    render(<MemoryRouter><AuthProvider><Probe /></AuthProvider></MemoryRouter>);
    expect(await screen.findByText('Sinh viên thật · student')).toBeTruthy();
    expect(localStorage.getItem('lms_auth')).toBeNull();
  });
  it('requests OTP and uses the verified server user, rejecting a wrong OTP', async () => {
    vi.mocked(authService.requestOtp).mockResolvedValue({ message: 'Accepted' });
    vi.mocked(authService.verifyOtp).mockRejectedValueOnce({ code: 'UNAUTHORIZED', message: 'OTP sai' }).mockResolvedValueOnce({ user });
    const actor = userEvent.setup(); render(<Login />);
    await actor.type(screen.getByLabelText('Email trường'), 'SV@HCMUT.EDU.VN');
    await actor.click(screen.getByRole('button', { name: 'Gửi mã OTP' }));
    await screen.findByText('Nhập mã OTP');
    expect(authService.requestOtp).toHaveBeenCalledWith({ email: 'sv@hcmut.edu.vn' });
    await actor.type(screen.getByLabelText('Số 1'), '654321');
    await actor.click(screen.getByRole('button', { name: 'Xác thực & đăng nhập' }));
    expect(await screen.findByText('OTP sai')).toBeTruthy(); expect(enterApp).not.toHaveBeenCalled();
    await actor.click(screen.getByRole('button', { name: 'Xác thực & đăng nhập' }));
    await waitFor(() => expect(enterApp).toHaveBeenCalledWith(user));
    expect(authService.verifyOtp).toHaveBeenLastCalledWith({ email: 'sv@hcmut.edu.vn', code: '654321' });
  });
});

describe('A6 account management UI', () => {
  it('creates an invited student through API and reloads persisted list', async () => {
    vi.mocked(userService.getUsers).mockResolvedValue({ items: [account], total: 1, page: 1, pageSize: 20 });
    vi.mocked(userService.createUser).mockResolvedValue(account);
    const actor = userEvent.setup(); render(<MemoryRouter><AdminUsers /></MemoryRouter>);
    await screen.findByText('Sinh viên thật');
    await actor.click(screen.getByRole('button', { name: 'Thêm tài khoản' }));
    await actor.type(screen.getByLabelText('Họ tên'), 'Nguyễn Văn Mới');
    await actor.type(screen.getByLabelText('Email trường'), 'new@hcmut.edu.vn');
    await actor.type(screen.getByLabelText('MSSV'), '2299999');
    await actor.click(screen.getByRole('button', { name: 'Lưu tài khoản' }));
    await screen.findByText('Đã lưu tài khoản vào hệ thống.');
    expect(userService.createUser).toHaveBeenCalledWith({ fullName: 'Nguyễn Văn Mới', email: 'new@hcmut.edu.vn', role: 'STUDENT', studentCode: '2299999' });
    await waitFor(() => expect(userService.getUsers).toHaveBeenCalledTimes(2));
  });
  it('shows backend conflict instead of reporting a successful update', async () => {
    vi.mocked(userService.getUsers).mockResolvedValue({ items: [account], total: 1, page: 1, pageSize: 20 });
    vi.mocked(userService.updateUser).mockRejectedValue({ code: 'CONFLICT', message: 'Không thể đổi vai trò khi còn thuộc môn học.' });
    const actor = userEvent.setup(); render(<MemoryRouter><AdminUsers /></MemoryRouter>);
    await screen.findByText('Sinh viên thật');
    await actor.click(screen.getByRole('button', { name: 'Sửa' }));
    await actor.selectOptions(screen.getByLabelText('Vai trò'), 'LECTURER');
    await actor.click(screen.getByRole('button', { name: 'Lưu tài khoản' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.queryByText('Đã lưu tài khoản vào hệ thống.')).toBeNull();
    expect(userService.updateUser).toHaveBeenCalledWith(4, { fullName: user.fullName, role: 'LECTURER', studentCode: null, status: 'ACTIVE' });
  });
});

describe('A10 grading and student result UI', () => {
  it('saves feedback for the selected submission and reflects persisted grade', async () => {
    vi.mocked(gradingService.assignments).mockResolvedValue({ items: [assignment] });
    vi.mocked(gradingService.submissions).mockResolvedValue({ items: [submission] });
    vi.mocked(gradingService.grade).mockResolvedValue({ ...submission, status: 'GRADED', score: 8.5, feedback: 'Bài làm tốt.', gradedBy: 2, gradedAt: '2026-10-31T02:00:00Z' });
    const actor = userEvent.setup(); render(<MemoryRouter><Grade /></MemoryRouter>);
    await actor.click(await screen.findByRole('button', { name: 'Sinh viên thật' }));
    await actor.type(screen.getByLabelText('Điểm (tối đa 10)'), '8,5');
    await actor.type(screen.getByLabelText('Phản hồi'), 'Bài làm tốt.');
    await actor.click(screen.getByRole('button', { name: 'Lưu điểm & phản hồi' }));
    expect(await screen.findByText('8.5/10')).toBeTruthy();
    expect(gradingService.grade).toHaveBeenCalledWith(1, 8.5, 'Bài làm tốt.');
    expect(toast).toHaveBeenCalledWith(expect.stringContaining('Đã lưu điểm cho'));
  });
  it('renders real student feedback as text and refreshes from the API', async () => {
    vi.mocked(gradingService.mine).mockResolvedValueOnce({ items: [{ ...submission, status: 'GRADED', score: 8.5, feedback: '<img src=x onerror=alert(1)>' }] })
      .mockResolvedValue({ items: [{ ...submission, status: 'GRADED', score: 9, feedback: 'Đã cập nhật.' }] });
    const actor = userEvent.setup(); const { container } = render(<StudentGrades />);
    await screen.findByText('<img src=x onerror=alert(1)>'); expect(container.querySelector('img')).toBeNull();
    await actor.click(screen.getByRole('button', { name: 'Tải lại' }));
    expect(await screen.findByText('Đã cập nhật.')).toBeTruthy();
  });
});
