// @vitest-environment node
import { expect, it } from 'vitest';
import ExcelJS from 'exceljs';
import { buildGradebookExcel } from './gradebookExcel';
import type { ReportGradebook } from '../../services/report.service';

const report: ReportGradebook = {
  course: { id: '1', code: 'CO3011', name: 'Quản lý dự án', semester: '261' },
  classInfo: { id: '2', code: 'L01' },
  assignments: [
    { id: '10', title: 'Bài FILE', type: 'FILE', maxScore: 20, deadlineAt: '' },
    { id: '11', title: 'Quiz', type: 'QUIZ', maxScore: 10, deadlineAt: '' },
  ],
  students: [
    { studentId: '1', studentName: '=1+1', studentCode: '0012345', results: {
      '10': { submissionId: '20', gradingStatus: 'GRADED', score: 0, isLate: false },
      '11': { submissionId: '21', gradingStatus: 'GRADED', score: 7.25, isLate: true },
    } },
    { studentId: '2', studentName: 'Nguyễn Văn An', studentCode: '0012346', results: {
      '11': { submissionId: '22', gradingStatus: 'SUBMITTED', score: null, isLate: false },
    } },
  ],
};

it('writes a readable XLSX with numeric scores, text IDs, literal names and distinct submission states', async () => {
  const { bytes, fileName } = await buildGradebookExcel(report, new Date('2026-11-25T18:00:00Z'));
  expect(fileName).toBe('Bang-diem_CO3011_L01_2026-11-26.xlsx');
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(bytes as unknown as ExcelJS.Buffer);
  const sheet = workbook.getWorksheet('Bảng điểm')!;
  expect(sheet.getCell('A2').value).toBe('CO3011 · Quản lý dự án');
  expect(sheet.getCell('A3').value).toBe('Học kỳ: 261 · Lớp: L01');
  expect(sheet.getCell('D7').value).toContain('Điểm /20');
  expect(sheet.getCell('B8').value).toBe('0012345');
  expect(sheet.getCell('C8').value).toBe('=1+1');
  expect(sheet.getCell('C8').type).toBe(ExcelJS.ValueType.String);
  expect(sheet.getCell('D8').value).toBe(0);
  expect(sheet.getCell('F8').value).toBe(7.25);
  expect(sheet.getCell('G8').value).toBe('Đã chấm · Trễ');
  expect(sheet.getCell('D9').value).toBe('Chưa nộp');
  expect(sheet.getCell('F9').value).toBe('Chưa chấm');
  expect(sheet.views[0]).toMatchObject({ state: 'frozen', xSplit: 3, ySplit: 7 });
});

it('supports all classes and courses without published assignments', async () => {
  const { bytes, fileName } = await buildGradebookExcel({ ...report, classInfo: null, assignments: [] });
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(bytes as unknown as ExcelJS.Buffer);
  const sheet = workbook.getWorksheet('Bảng điểm')!;
  expect(fileName).toContain('_Tat-ca-lop_');
  expect(sheet.getCell('A3').value).toContain('Tất cả lớp');
  expect(sheet.getRow(7).values).toEqual([undefined, 'STT', 'MSSV', 'Họ và tên']);
  expect(sheet.getCell('C9').value).toBe('Nguyễn Văn An');
});
