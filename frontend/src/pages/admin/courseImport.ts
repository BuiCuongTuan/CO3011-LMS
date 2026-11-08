import type { ImportCoursesPayload } from '../../services/types';

// Match the backend's default JSON body limit, including the UTF-8 wire size.
export const MAX_IMPORT_BYTES = 100 * 1024;

export function parseCourseImport(text: string): ImportCoursesPayload {
  if (new TextEncoder().encode(text).length > MAX_IMPORT_BYTES) throw new Error('Tệp JSON tối đa 100 KB. Hãy chia nhỏ danh sách.');
  let source: unknown;
  try { source = JSON.parse(text.replace(/^\uFEFF/, '')); }
  catch { throw new Error('JSON không hợp lệ. Kiểm tra dấu ngoặc, dấu phẩy và dấu nháy trong tệp.'); }
  const object = (value: unknown, keys: string[], path: string): Record<string, unknown> => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${path}: phải là đối tượng JSON.`);
    const item = value as Record<string, unknown>;
    const extra = Object.keys(item).find((key) => !keys.includes(key));
    if (extra) throw new Error(`${path}: trường không được hỗ trợ “${extra}”.`);
    return item;
  };
  const field = (value: unknown, max: number, path: string) => {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > max) throw new Error(`${path}: cần chuỗi từ 1 đến ${max} ký tự.`);
    return value.trim();
  };
  const array = (value: unknown, min: number, max: number, path: string): unknown[] => {
    if (!Array.isArray(value) || value.length < min || value.length > max) throw new Error(`${path}: cần danh sách từ ${min} đến ${max} phần tử.`);
    return value;
  };
  const unique = (values: string[], path: string) => {
    if (new Set(values).size !== values.length) throw new Error(`${path}: có dữ liệu trùng lặp.`);
  };
  let memberCount = 0;
  const courses = array(object(source, ['courses'], 'Tệp').courses, 1, 20, 'courses').map((value, ci) => {
    const cp = `courses[${ci}]`;
    const course = object(value, ['code', 'name', 'semester', 'classes'], cp);
    const classes = array(course.classes, 1, 50, `${cp}.classes`).map((value, li) => {
      const lp = `${cp}.classes[${li}]`;
      const item = object(value, ['code', 'lecturers', 'students'], lp);
      const person = (value: unknown, student: boolean, path: string) => {
        const item = object(value, student ? ['email', 'fullName', 'studentCode'] : ['email', 'fullName'], path);
        const email = field(item.email, 255, `${path}.email`).toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error(`${path}.email: email không hợp lệ.`);
        return { email, fullName: field(item.fullName, 255, `${path}.fullName`) };
      };
      const lecturers = array(item.lecturers, 1, 20, `${lp}.lecturers`).map((value, i) => person(value, false, `${lp}.lecturers[${i}]`));
      const students = array(item.students, 0, 500, `${lp}.students`).map((value, i) => ({
        ...person(value, true, `${lp}.students[${i}]`),
        studentCode: field((value as Record<string, unknown>).studentCode, 50, `${lp}.students[${i}].studentCode`),
      }));
      unique(lecturers.map((p) => p.email), `${lp}.lecturers`);
      unique(students.map((p) => p.email), `${lp}.students`);
      unique(students.map((p) => p.studentCode), `${lp}.students.MSSV`);
      memberCount += lecturers.length + students.length;
      return { code: field(item.code, 50, `${lp}.code`), lecturers, students };
    });
    unique(classes.map((c) => c.code), `${cp}.classes`);
    return { code: field(course.code, 50, `${cp}.code`), name: field(course.name, 255, `${cp}.name`),
      semester: field(course.semester, 50, `${cp}.semester`), classes };
  });
  unique(courses.map((c) => JSON.stringify([c.code, c.semester])), 'courses (mã môn + học kỳ)');
  if (memberCount > 5000) throw new Error('Tối đa 5000 lượt thành viên mỗi lần import.');
  return { courses };
}
