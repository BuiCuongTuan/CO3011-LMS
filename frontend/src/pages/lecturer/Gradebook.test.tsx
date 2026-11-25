import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import Gradebook from './Gradebook';
import { courseService } from '../../services/course.service';
import { reportService } from '../../services/report.service';
import { gradingService } from '../../services/grading.service';

vi.mock('../../services/course.service', () => ({ courseService: { getCourses: vi.fn(), getCourseClasses: vi.fn() } }));
vi.mock('../../services/report.service', () => ({ reportService: { overview: vi.fn(), assignmentStatus: vi.fn(), gradebook: vi.fn() } }));
vi.mock('../../services/grading.service', () => ({ gradingService: { get: vi.fn(), file: vi.fn() } }));

const assignment = { id: '10', title: 'Bài FILE', type: 'FILE' as const, deadlineAt: '2026-11-22T00:00:00Z', maxScore: 10 };
const overview = { course: { id: '1', code: 'CO3011', name: 'LMS', semester: '261' },
  classInfo: { id: '2', code: 'L01' }, assignments: [assignment], studentCount: 3,
  publishedAssignmentCount: 1, submissionCount: 2, lateCount: 1, pendingCount: 1 };
const rows = [
  { studentId: '4', studentName: 'An', studentCode: '2210004', submissionId: null, attemptNo: null, submittedAt: null, isLate: null, gradingStatus: null, score: null, submissionStatus: 'MISSING' },
  { studentId: '5', studentName: 'Bình', studentCode: '2210005', submissionId: '51', attemptNo: 2, submittedAt: '2026-11-23T00:00:00Z', isLate: true, gradingStatus: 'SUBMITTED', score: null, submissionStatus: 'LATE' },
  { studentId: '6', studentName: 'Chi', studentCode: '2210006', submissionId: '61', attemptNo: 1, submittedAt: '2026-11-21T00:00:00Z', isLate: false, gradingStatus: 'GRADED', score: 0, submissionStatus: 'ON_TIME' },
] as const;

function GradeTarget() { const location = useLocation(); return <p>Đích chấm bài: {location.search}</p>; }
function setup(tab: string) {
  return render(<MemoryRouter initialEntries={[`/lecturer/gradebook?courseId=1&classId=2&tab=${tab}&assignmentId=10`]}>
    <Routes><Route path="/lecturer/gradebook" element={<Gradebook />} /><Route path="/lecturer/grading" element={<GradeTarget />} /></Routes>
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

it('keeps missing, ungraded, and a zero grade distinct in the gradebook', async () => {
  setup('gradebook');
  expect(await screen.findByText('Chi')).toBeTruthy();
  expect(vi.mocked(reportService.gradebook)).toHaveBeenCalledWith('1', '2');
  expect(within(screen.getByText('An').closest('tr')!).getByText('Chưa nộp')).toBeTruthy();
  expect(within(screen.getByText('Bình').closest('tr')!).getByText(/Chưa chấm/)).toBeTruthy();
  expect(within(screen.getByText('Chi').closest('tr')!).getByText('0/10')).toBeTruthy();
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
