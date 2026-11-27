import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import Gradebook from './Gradebook';
import { courseService } from '../../services/course.service';
import { reportService } from '../../services/report.service';
import { gradingService } from '../../services/grading.service';
import { downloadGradebookExcel } from './gradebookExcel';

vi.mock('../../services/course.service', () => ({ courseService: { getCourses: vi.fn(), getCourseClasses: vi.fn() } }));
vi.mock('../../services/report.service', () => ({ reportService: { overview: vi.fn(), assignmentStatus: vi.fn(), gradebook: vi.fn() } }));
vi.mock('../../services/grading.service', () => ({ gradingService: { get: vi.fn(), file: vi.fn() } }));
vi.mock('./gradebookExcel', () => ({ downloadGradebookExcel: vi.fn() }));

const assignment = { id: '10', title: 'Bài FILE', type: 'FILE' as const, deadlineAt: '2026-11-22T00:00:00Z', maxScore: 10 };
const overview = { course: { id: '1', code: 'CO3011', name: 'LMS', semester: '261' },
  classInfo: { id: '2', code: 'L01' }, assignments: [assignment], studentCount: 3,
  publishedAssignmentCount: 1, submissionCount: 2, lateCount: 1, pendingCount: 1 };
const rows = [
  { studentId: '4', studentName: 'An', studentCode: '2210004', submissionId: null, attemptNo: null, submittedAt: null, isLate: null, gradingStatus: null, score: null, submissionStatus: 'MISSING' },
  { studentId: '5', studentName: 'Bình', studentCode: '2210005', submissionId: '51', attemptNo: 2, submittedAt: '2026-11-23T00:00:00Z', isLate: true, gradingStatus: 'SUBMITTED', score: null, submissionStatus: 'LATE' },
  { studentId: '6', studentName: 'Chi', studentCode: '2210006', submissionId: '61', attemptNo: 1, submittedAt: '2026-11-21T00:00:00Z', isLate: false, gradingStatus: 'GRADED', score: 0, submissionStatus: 'ON_TIME' },
] as const;

function GradeTarget() { const location = useLocation(); return <p>Đích chấm bài: {location.pathname}{location.search}</p>; }
function setup(tab: string) {
  return render(<MemoryRouter initialEntries={[`/lecturer/gradebook?courseId=1&classId=2&tab=${tab}&assignmentId=10`]}>
    <Routes><Route path="/lecturer/gradebook" element={<Gradebook />} /><Route path="/lecturer/grading" element={<GradeTarget />} /><Route path="/lecturer/grading/quiz/:submissionId" element={<GradeTarget />} /></Routes>
  </MemoryRouter>);
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(courseService.getCourses).mockResolvedValue([{ id: '1', code: 'CO3011', name: 'LMS', semester: '261' }]);
  vi.mocked(courseService.getCourseClasses).mockResolvedValue([{ id: '2', courseId: '1', code: 'L01', studentCount: 3, lecturers: [] }]);
  vi.mocked(reportService.overview).mockResolvedValue(overview);
  vi.mocked(reportService.assignmentStatus).mockResolvedValue({ ...overview, assignment, items: [...rows] } as Awaited<ReturnType<typeof reportService.assignmentStatus>>);
  vi.mocked(reportService.gradebook).mockResolvedValue({ course: overview.course, classInfo: overview.classInfo, assignments: [assignment], students: [
    { studentId: '4', studentName: 'An', studentCode: '2210004', results: { '10': { submissionId: null, gradingStatus: null, isLate: null, score: null } } },
    { studentId: '5', studentName: 'Bình', studentCode: '2210005', results: { '10': { submissionId: '51', gradingStatus: 'SUBMITTED', isLate: true, score: null } } },
    { studentId: '6', studentName: 'Chi', studentCode: '2210006', results: { '10': { submissionId: '61', gradingStatus: 'GRADED', isLate: false, score: 0 } } },
  ] });
});
afterEach(cleanup);

it.each(['status', 'gradebook'])('opens the exact quiz submission from the %s tab', async (tab) => {
  const user = userEvent.setup();
  const quiz = { ...assignment, title: 'Bài QUIZ', type: 'QUIZ' as const };
  vi.mocked(reportService.overview).mockResolvedValue({ ...overview, assignments: [quiz] });
  vi.mocked(reportService.assignmentStatus).mockResolvedValue({ ...overview, assignment: quiz, items: [...rows] } as Awaited<ReturnType<typeof reportService.assignmentStatus>>);
  const book = await reportService.gradebook('1', '2');
  vi.mocked(reportService.gradebook).mockResolvedValue({ ...book, assignments: [quiz] });
  setup(tab);
  await screen.findByText('Bình');
  if (tab === 'gradebook') await user.click(screen.getByRole('button', { name: /Xem điểm từng bài của Bình/ }));
  await user.click(screen.getAllByRole('button', { name: 'Xem kết quả' })[0]);
  expect(screen.getByText(/\/lecturer\/grading\/quiz\/51\?assignId=10/)).toBeTruthy();
});

it('shows every student in the selected class, filters pending work, and opens the exact submission', async () => {
  const user = userEvent.setup();
  setup('status');
  expect(await screen.findByText('Bình')).toBeTruthy();
  expect(vi.mocked(reportService.assignmentStatus)).toHaveBeenCalledWith('1', '10', '2');
  expect(within(screen.getByText('An').closest('tr')!).getByText('Chưa nộp')).toBeTruthy();
  expect(within(screen.getByText('Chi').closest('tr')!).getByText('0/10')).toBeTruthy();
  await user.selectOptions(screen.getByLabelText('Lọc trạng thái'), 'pending');
  expect(screen.getByText('Bình')).toBeTruthy();
  expect(screen.queryByText('An')).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Chấm điểm' }));
  expect(screen.getByText(/assignId=10&submissionId=51/)).toBeTruthy();
});

it('summarises one row per student and keeps missing, ungraded, and a zero grade distinct when expanded', async () => {
  const user = userEvent.setup();
  setup('gradebook');
  expect(await screen.findByText('Chi')).toBeTruthy();
  expect(vi.mocked(reportService.gradebook)).toHaveBeenCalledWith('1', '2');
  // Tóm tắt: An chưa nộp bài nào; Bình có 1 bài nộp trễ chờ chấm; Chi được 0 điểm (không phải "chưa chấm")
  const an = within(screen.getByText('An').closest('tr')!);
  expect(an.getByText('0', { selector: 'b' })).toBeTruthy(); // đã nộp 0
  expect(an.getByText('1', { selector: 'b' })).toBeTruthy(); // chưa nộp 1
  // Mở rộng từng dòng để xem điểm từng bài
  await user.click(screen.getByRole('button', { name: /Xem điểm từng bài của An/ }));
  expect(screen.getAllByText('Chưa nộp').length).toBeGreaterThan(0);
  await user.click(screen.getByRole('button', { name: /Xem điểm từng bài của Bình/ }));
  expect(screen.getByText('Chờ chấm', { selector: 'span' })).toBeTruthy();
  await user.click(screen.getByRole('button', { name: /Xem điểm từng bài của Chi/ }));
  expect(screen.getByText('0/10')).toBeTruthy();
  // Lọc: chỉ sinh viên còn bài chưa nộp
  await user.selectOptions(screen.getByLabelText('Lọc sinh viên'), 'missing');
  expect(screen.queryByText('Chi')).toBeNull();
  expect(screen.getByText('An')).toBeTruthy();
});

it('keeps the status table visible if downloading a submission fails', async () => {
  const user = userEvent.setup();
  vi.mocked(gradingService.get).mockRejectedValue({ message: 'Tệp không còn trong kho lưu trữ.' });
  vi.mocked(gradingService.file).mockResolvedValue(new Blob(['demo']));
  setup('status');
  expect(await screen.findByText('Bình')).toBeTruthy();
  await user.click(within(screen.getByText('Bình').closest('tr')!).getByRole('button', { name: 'Tải bài nộp' }));
  expect((await screen.findByRole('alert')).textContent).toContain('Tệp không còn trong kho lưu trữ.');
  expect(screen.getByText('Bình')).toBeTruthy();
});

it('exports the entire selected class even when the search narrows visible students', async () => {
  const user = userEvent.setup();
  setup('gradebook');
  await screen.findByText('Chi');
  await user.type(screen.getByLabelText('Tìm sinh viên trong bảng điểm'), 'Chi');
  expect(screen.queryByText('An')).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Xuất Excel' }));
  await waitFor(() => expect(downloadGradebookExcel).toHaveBeenCalledOnce());
  const exported = vi.mocked(downloadGradebookExcel).mock.calls[0][0];
  expect(exported.course.id).toBe('1');
  expect(exported.classInfo?.id).toBe('2');
  expect(exported.students).toHaveLength(3);
});

it('shows an export failure and allows retry without losing the gradebook', async () => {
  const user = userEvent.setup();
  vi.mocked(downloadGradebookExcel).mockRejectedValueOnce(new Error('Write failed')).mockResolvedValueOnce(undefined);
  setup('gradebook');
  await screen.findByText('Chi');
  await user.click(screen.getByRole('button', { name: 'Xuất Excel' }));
  expect((await screen.findByRole('alert')).textContent).toContain('Không xuất được');
  expect(screen.getByText('Chi')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'Xuất Excel' }));
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  expect(downloadGradebookExcel).toHaveBeenCalledTimes(2);
});

it('disables export when the class has no students', async () => {
  vi.mocked(reportService.gradebook).mockResolvedValueOnce({ course: overview.course, classInfo: overview.classInfo, assignments: [], students: [] });
  setup('gradebook');
  await screen.findByText('Không có sinh viên phù hợp.');
  expect((screen.getByRole('button', { name: 'Xuất Excel' }) as HTMLButtonElement).disabled).toBe(true);
});
