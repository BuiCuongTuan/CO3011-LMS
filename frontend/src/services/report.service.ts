import { apiClient } from './apiClient';

export interface ReportCourse { id: string; code: string; name: string; semester: string }
export interface ReportClass { id: string; code: string }
export interface ReportAssignment { id: string; title: string; type: 'FILE' | 'QUIZ'; deadlineAt: string; maxScore: number }
export interface ReportOverview {
  course: ReportCourse; classInfo: ReportClass | null; assignments: ReportAssignment[];
  studentCount: number; publishedAssignmentCount: number; submissionCount: number; lateCount: number; pendingCount: number;
}
export interface ReportStatusRow {
  studentId: string; studentName: string; studentCode: string; submissionId: string | null;
  attemptNo: number | null; submittedAt: string | null; isLate: boolean | null;
  gradingStatus: 'SUBMITTED' | 'GRADED' | null; score: number | null;
  submissionStatus: 'MISSING' | 'ON_TIME' | 'LATE';
}
export interface ReportAssignmentStatus {
  course: ReportCourse; classInfo: ReportClass | null; assignment: ReportAssignment; items: ReportStatusRow[];
}
export interface ReportGradeCell {
  submissionId: string | null; gradingStatus: 'SUBMITTED' | 'GRADED' | null;
  isLate: boolean | null; score: number | null;
}
export interface ReportGradeRow {
  studentId: string; studentName: string; studentCode: string; results: Record<string, ReportGradeCell>;
}
export interface ReportGradebook {
  course: ReportCourse; classInfo: ReportClass | null; assignments: ReportAssignment[]; students: ReportGradeRow[];
}

const params = (classId?: string) => ({ params: classId ? { classId } : {} });
export const reportService = {
  overview: (courseId: string, classId?: string) =>
    apiClient.get<unknown, ReportOverview>(`/reports/courses/${courseId}/overview`, params(classId)),
  assignmentStatus: (courseId: string, assignmentId: string, classId?: string) =>
    apiClient.get<unknown, ReportAssignmentStatus>(`/reports/courses/${courseId}/assignments/${assignmentId}/status`, params(classId)),
  gradebook: (courseId: string, classId?: string) =>
    apiClient.get<unknown, ReportGradebook>(`/reports/courses/${courseId}/gradebook`, params(classId)),
};
