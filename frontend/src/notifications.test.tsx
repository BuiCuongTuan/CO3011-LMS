import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { toNotification } from './data/apiMappers';
import { authService } from './services/auth.service';
import { courseService } from './services/course.service';
import { materialService } from './services/material.service';
import { assignmentService } from './services/assignment.service';
import { submissionService } from './services/submission.service';
import { notificationService } from './services/notification.service';
import type { NotificationItem } from './services/types';

vi.mock('./services/auth.service', () => ({
  authService: { getMe: vi.fn(), requestOtp: vi.fn(), verifyOtp: vi.fn(), logout: vi.fn() },
}));
vi.mock('./services/course.service', () => ({
  courseService: { getCourses: vi.fn() },
}));
vi.mock('./services/material.service', () => ({
  materialService: { getMaterials: vi.fn() },
}));
vi.mock('./services/assignment.service', () => ({
  assignmentService: { getAssignments: vi.fn(), getAssignmentById: vi.fn() },
}));
vi.mock('./services/submission.service', () => ({
  submissionService: { getMySubmissionHistory: vi.fn() },
}));
vi.mock('./services/notification.service', () => ({
  notificationService: {
    getNotifications: vi.fn(),
    getUnreadCount: vi.fn(),
    markAsRead: vi.fn(),
    markAllAsRead: vi.fn(),
  },
}));

const studentUser = {
  id: 4,
  email: 'sv@hcmut.edu.vn',
  fullName: 'Sinh viên A11',
  studentCode: '2210001',
  role: 'STUDENT' as const,
  status: 'ACTIVE' as const,
};

const apiNotifs: NotificationItem[] = [
  {
    id: 11,
    type: 'ASSIGNMENT_PUBLISHED',
    title: 'Bài tập mới: Lab 1',
    message: 'Hạn nộp 25/11/2026, 23:59 · Cho phép nộp trễ.',
    courseId: 1,
    assignmentId: 10,
    isRead: false,
    createdAt: new Date(Date.now() - 5 * 60000).toISOString(),
  },
  {
    id: 12,
    type: 'SUBMISSION_GRADED',
    title: 'Đã có điểm: Milestone 1',
    message: 'Điểm: 9/10. Tốt.',
    courseId: 1,
    assignmentId: 9,
    isRead: false,
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    id: 13,
    type: 'ASSIGNMENT_PUBLISHED',
    title: 'Bài tập cũ đã đọc',
    message: 'Hạn nộp 20/11/2026, 23:59 · Không cho phép nộp trễ.',
    courseId: 1,
    assignmentId: 8,
    isRead: true,
    createdAt: '2026-11-10T08:00:00.000Z',
  },
];

beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
  window.scrollTo = vi.fn();
  vi.mocked(authService.getMe).mockResolvedValue({ user: studentUser });
  vi.mocked(authService.logout).mockResolvedValue(undefined);
  vi.mocked(courseService.getCourses).mockResolvedValue([
    { id: '1', code: 'CO3011', name: 'Quản lý Dự án Phần mềm', semester: 'HK261' },
  ]);
  vi.mocked(materialService.getMaterials).mockResolvedValue([]);
  vi.mocked(assignmentService.getAssignments).mockResolvedValue([]);
  vi.mocked(assignmentService.getAssignmentById).mockResolvedValue({ id: '10', courseId: '1', title: 'Lab 1', description: 'Đề bài từ thông báo', type: 'FILE', deadlineAt: '2099-01-01T00:00:00Z', allowLate: true, maxScore: 10, isPublished: true });
  vi.mocked(submissionService.getMySubmissionHistory).mockResolvedValue([]);
  vi.mocked(notificationService.getNotifications).mockResolvedValue({
    page: 1,
    pageSize: 50,
    total: apiNotifs.length,
    items: apiNotifs,
  });
  vi.mocked(notificationService.getUnreadCount).mockResolvedValue({ unreadCount: 2 });
  vi.mocked(notificationService.markAsRead).mockImplementation(async (id) => {
    const found = apiNotifs.find((item) => item.id === id)!;
    return { ...found, isRead: true };
  });
  vi.mocked(notificationService.markAllAsRead).mockResolvedValue({ updatedCount: 2 });
});

afterEach(() => {
  cleanup();
});

describe('A11 notification mapper', () => {
  it('maps OpenAPI NotificationItem to UI Notification correctly', () => {
    const published = toNotification(apiNotifs[0]);
    expect(published.icon).toBe('clipboard');
    expect(published.view).toBe('s-detail');
    expect(published.course).toBe('1');
    expect(published.assign).toBe('10');
    expect(published.unread).toBe(true);
    expect(published.body).toBe(apiNotifs[0].message);

    const graded = toNotification(apiNotifs[1]);
    expect(graded.icon).toBe('star');
    expect(graded.view).toBe('s-grades');
    expect(graded.unread).toBe(true);
  });
});

describe('A11 notifications UI integration', () => {
  it('loads real notifications, filters unread, marks single read on click, and navigates', async () => {
    const actor = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/notifications']}>
        <App />
      </MemoryRouter>,
    );

    await screen.findByText('Bài tập mới: Lab 1');
    expect(screen.getByText('3 thông báo · 2 chưa đọc')).toBeTruthy();

    await actor.click(screen.getByRole('button', { name: /^Chưa đọc \(2\)$/ }));
    expect(screen.queryByText('Bài tập cũ đã đọc')).toBeNull();
    expect(screen.getByText('Đã có điểm: Milestone 1')).toBeTruthy();

    await actor.click(screen.getByRole('button', { name: /Bài tập mới: Lab 1/ }));
    await waitFor(() => expect(notificationService.markAsRead).toHaveBeenCalledWith(11));
  });

  it('marks all notifications read and rolls back if API fails', async () => {
    const actor = userEvent.setup();
    vi.mocked(notificationService.markAllAsRead).mockRejectedValueOnce({
      code: 'HTTP_500',
      message: 'Lỗi máy chủ',
    });

    render(
      <MemoryRouter initialEntries={['/notifications']}>
        <App />
      </MemoryRouter>,
    );

    await screen.findByText('3 thông báo · 2 chưa đọc');

    const markAllBtn = screen.getByRole('button', { name: 'Đánh dấu đã đọc tất cả' }) as HTMLButtonElement;
    expect(markAllBtn.disabled).toBe(false);
    await actor.click(markAllBtn);
    await waitFor(() => expect(notificationService.markAllAsRead).toHaveBeenCalledTimes(1));

    expect(await screen.findByText('Lỗi máy chủ')).toBeTruthy();
    expect(screen.getByText('3 thông báo · 2 chưa đọc')).toBeTruthy();

    await actor.click(markAllBtn);
    await screen.findByText('Đã đánh dấu tất cả thông báo là đã đọc.');
    expect(screen.getByText('3 thông báo · 0 chưa đọc')).toBeTruthy();
  });

  it('clears notifications when logging out', async () => {
    const actor = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/notifications']}>
        <App />
      </MemoryRouter>,
    );

    await screen.findByText('Bài tập mới: Lab 1');
    await actor.click(screen.getByRole('button', { name: 'Đăng xuất' }));

    await waitFor(() => expect(authService.logout).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.queryByText('Bài tập mới: Lab 1')).toBeNull());
  });
});
