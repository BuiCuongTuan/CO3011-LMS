import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AdminCourseImport from './AdminCourseImport';
import { parseCourseImport } from './courseImport';
import { courseService } from '../../services/course.service';
import type { ImportCoursesResponse } from '../../services/types';

const { reloadCourses } = vi.hoisted(() => ({ reloadCourses: vi.fn() }));
vi.mock('../../context/AppContext', () => ({ useApp: () => ({ reloadCourses }) }));
vi.mock('../../services/course.service', () => ({ courseService: { importCourses: vi.fn() } }));
const payload = { courses: [{ code: 'CO3011', name: 'Môn thử', semester: '261', classes: [{ code: 'L01',
  lecturers: [{ email: 'gv@hcmut.edu.vn', fullName: 'Giảng viên Một' }],
  students: [{ email: 'sv@hcmut.edu.vn', fullName: 'Sinh viên Một', studentCode: '2210001' }],
}] }] };
const result: ImportCoursesResponse = { createdCourseCount: 1, createdClassCount: 1, createdUserCount: 2,
  addedCourseMemberCount: 2, addedClassMemberCount: 2, skippedClassMemberCount: 0,
  items: [{ courseId: '1', classId: '1', code: 'L01', lecturerCount: 1, studentCount: 1 }] };
beforeEach(() => { vi.resetAllMocks(); reloadCourses.mockResolvedValue(undefined); });
afterEach(cleanup);
function setup() {
  const actor = userEvent.setup();
  render(<MemoryRouter><AdminCourseImport /></MemoryRouter>);
  const upload = async (data: unknown = payload) => {
    await actor.upload(screen.getByLabelText('Tệp JSON môn học và lớp'), new File([JSON.stringify(data)], 'roster.json', { type: 'application/json' }));
  };
  return { actor, upload };
}

it('previews names, course, class and roster without submitting; imports once and shows persisted counts', async () => {
  let finish!: (value: ImportCoursesResponse) => void;
  vi.mocked(courseService.importCourses).mockImplementation(() => new Promise((resolve) => { finish = resolve; }));
  const { actor, upload } = setup();
  const sample = screen.getByRole('link', { name: 'Tải JSON mẫu' });
  expect(sample.getAttribute('href')).toBe('/course-import-sample.json');
  await upload();
  await screen.findByText('CO3011');
  expect(screen.getByText('Giảng viên Một')).toBeTruthy();
  expect(screen.getByText(/Sinh viên Một · 2210001/)).toBeTruthy();
  expect(courseService.importCourses).not.toHaveBeenCalled();
  await actor.click(screen.getByRole('button', { name: 'Import danh sách' }));
  expect((screen.getByRole('button', { name: 'Đang import…' }) as HTMLButtonElement).disabled).toBe(true);
  expect((screen.getByLabelText('Tệp JSON môn học và lớp') as HTMLInputElement).disabled).toBe(true);
  finish(result);
  await screen.findByText('Import thành công. Dữ liệu đã được lưu vào hệ thống.');
  expect(courseService.importCourses).toHaveBeenCalledTimes(1);
  expect(courseService.importCourses).toHaveBeenCalledWith(payload);
  expect(reloadCourses).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('button', { name: 'Import danh sách' })).toBeNull();
});

it('clears the prior preview for invalid files and allows selecting the same filename again', async () => {
  const { upload } = setup();
  await upload(); await screen.findByText('CO3011');
  await upload({ users: [] });
  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Import danh sách' })).toBeNull();
  expect(screen.queryByText('CO3011')).toBeNull();
  await upload(); expect(await screen.findByText('CO3011')).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
  expect(courseService.importCourses).not.toHaveBeenCalled();
});

it('rejects malformed and oversized JSON without submitting', async () => {
  const { actor } = setup();
  await actor.upload(screen.getByLabelText('Tệp JSON môn học và lớp'), new File(['{'], 'bad.json'));
  expect((await screen.findByRole('alert')).textContent).toContain('JSON không hợp lệ');
  await actor.upload(screen.getByLabelText('Tệp JSON môn học và lớp'), new File([' '.repeat(102401)], 'big.json'));
  await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('100 KB'));
  expect(courseService.importCourses).not.toHaveBeenCalled();
});

it('shows backend conflicts, preserves preview for retry and resets result when selecting another file', async () => {
  vi.mocked(courseService.importCourses).mockRejectedValueOnce({ code: 'CONFLICT', message: 'MSSV không khớp tài khoản.' }).mockResolvedValueOnce(result);
  const { actor, upload } = setup();
  await upload();
  await actor.click(await screen.findByRole('button', { name: 'Import danh sách' }));
  expect((await screen.findByRole('alert')).textContent).toBe('MSSV không khớp tài khoản.');
  expect(screen.queryByText(/Import thành công/)).toBeNull();
  await actor.click(screen.getByRole('button', { name: 'Import danh sách' }));
  await screen.findByText(/Import thành công/);
  await upload();
  expect(await screen.findByRole('button', { name: 'Import danh sách' })).toBeTruthy();
  expect(screen.queryByText(/Import thành công/)).toBeNull();
});

it('keeps successful import results when refreshing course data fails', async () => {
  vi.mocked(courseService.importCourses).mockResolvedValue(result);
  reloadCourses.mockRejectedValue(new Error('Refresh failed'));
  const { actor, upload } = setup();
  await upload(); await actor.click(await screen.findByRole('button', { name: 'Import danh sách' }));
  expect(await screen.findByText(/Import thành công/)).toBeTruthy();
  expect(await screen.findByText(/Hãy tải lại trang/)).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
});

it('validates nested fields and duplicates while allowing lecturer-only classes and shared users across classes', () => {
  const copy = () => JSON.parse(JSON.stringify(payload));
  for (const mutate of [
    (p: typeof payload) => { p.courses[0].classes[0].lecturers = []; },
    (p: typeof payload) => { p.courses[0].classes[0].students[0].studentCode = ' '; },
    (p: typeof payload) => { p.courses[0].classes.push(p.courses[0].classes[0]); },
    (p: typeof payload) => { p.courses[0].classes[0].students.push(p.courses[0].classes[0].students[0]); },
  ]) { const p = copy(); mutate(p); expect(() => parseCourseImport(JSON.stringify(p))).toThrow(); }
  expect(() => parseCourseImport('{"courses":[null]}')).toThrow();
  const p = copy(); p.courses[0].classes.push({ ...p.courses[0].classes[0], code: 'L02', students: [] });
  p.courses[0].classes[0].lecturers[0].email = ' GV@HCMUT.EDU.VN ';
  const parsed = parseCourseImport('\uFEFF' + JSON.stringify(p));
  expect(parsed.courses[0].classes[0].lecturers[0].email).toBe('gv@hcmut.edu.vn');
  expect(parsed.courses[0].classes.length).toBe(2);
});
