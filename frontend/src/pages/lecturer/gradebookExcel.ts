import ExcelJS from 'exceljs';
import type { ReportGradebook } from '../../services/report.service';

const MIME_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export async function buildGradebookExcel(report: ReportGradebook, exportedAt = new Date()) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'HCMUT Learn';
  workbook.created = exportedAt;
  const sheet = workbook.addWorksheet('Bảng điểm', {
    views: [{ state: 'frozen', xSplit: 3, ySplit: 7 }],
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });
  const columnCount = 3 + report.assignments.length * 2;
  const metadata = [
    'BẢNG ĐIỂM TỔNG HỢP',
    `${report.course.code} · ${report.course.name}`,
    `Học kỳ: ${report.course.semester} · Lớp: ${report.classInfo?.code ?? 'Tất cả lớp'}`,
    `Xuất lúc: ${exportedAt.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })} · ${report.students.length} sinh viên`,
    'Điểm của lần nộp mới nhất; chưa nộp và chưa chấm không được tính thành điểm 0.',
  ];
  metadata.forEach((text, index) => {
    sheet.mergeCells(index + 1, 1, index + 1, columnCount);
    sheet.getCell(index + 1, 1).value = text;
  });
  sheet.getCell('A1').font = { name: 'Calibri', size: 18, bold: true, color: { argb: 'FF0B4F9E' } };
  sheet.getRow(1).height = 30;
  sheet.getRow(5).height = 32;
  sheet.getCell('A5').alignment = { wrapText: true, vertical: 'middle' };

  const headers = ['STT', 'MSSV', 'Họ và tên', ...report.assignments.flatMap((item) => [
    `${item.title} (${item.type})\nĐiểm /${item.maxScore}`,
    `${item.title}\nTrạng thái`,
  ])];
  const header = sheet.getRow(7);
  header.values = headers;
  header.height = 48;
  header.eachCell((cell) => {
    cell.font = { name: 'Calibri', bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0B4F9E' } };
    cell.alignment = { vertical: 'middle', wrapText: true };
  });
  sheet.getColumn(1).width = 8;
  sheet.getColumn(2).width = 18;
  sheet.getColumn(3).width = 30;
  report.assignments.forEach((_, index) => {
    sheet.getColumn(4 + index * 2).width = 24;
    sheet.getColumn(4 + index * 2).numFmt = '0.##';
    sheet.getColumn(5 + index * 2).width = 25;
  });
  // Assign strings as cell values, never formulas. This also preserves leading-zero student codes.
  report.students.forEach((student, index) => {
    const values = report.assignments.flatMap((assignment) => {
      const cell = student.results[assignment.id];
      if (!cell?.submissionId) return ['Chưa nộp', 'Chưa nộp'];
      const graded = cell.gradingStatus === 'GRADED' && cell.score !== null;
      return [graded ? cell.score! : 'Chưa chấm',
        `${graded ? 'Đã chấm' : 'Chưa chấm'}${cell.isLate === null ? '' : cell.isLate ? ' · Trễ' : ' · Đúng hạn'}`];
    });
    const row = sheet.addRow([index + 1, student.studentCode ?? '', student.studentName, ...values]);
    row.height = 24;
    row.eachCell((cell) => {
      cell.alignment = { vertical: 'middle', wrapText: true };
      if (index % 2 === 0) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F6FA' } };
    });
  });
  sheet.autoFilter = { from: { row: 7, column: 1 }, to: { row: 7 + report.students.length, column: columnCount } };
  sheet.pageSetup.printTitlesRow = '1:7';
  const safePart = (value: string) => value.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').slice(0, 80);
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(exportedAt);
  const fileName = `Bang-diem_${safePart(report.course.code)}_${safePart(report.classInfo?.code ?? 'Tat-ca-lop')}_${date}.xlsx`;
  const bytes = new Uint8Array(await workbook.xlsx.writeBuffer());
  return { bytes, fileName };
}

export async function downloadGradebookExcel(report: ReportGradebook) {
  const { bytes, fileName } = await buildGradebookExcel(report);
  const url = URL.createObjectURL(new Blob([bytes], { type: MIME_TYPE }));
  const link = document.createElement('a');
  try {
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
