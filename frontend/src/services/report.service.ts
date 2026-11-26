import { apiClient } from './apiClient';
import type { GradebookResponse, SubmissionStatusResponse } from './types';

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

export interface ReportWeeklySubmissions { course: ReportCourse; weeks: { weekStart: string; count: number }[] }
export interface ReportActivityItem {
  kind: 'SUBMITTED' | 'GRADED'; submissionId: string; studentName: string; assignmentId: string;
  assignmentTitle: string; assignmentType: 'FILE' | 'QUIZ'; isLate: boolean; occurredAt: string;
}
export interface ReportRecentActivity { course: ReportCourse; items: ReportActivityItem[] }

const params = (classId?: string) => ({ params: classId ? { classId } : {} });
export const reportService = {
  /**
   * [A12] Thống kê tình trạng nộp bài của sinh viên cho một bài tập (View v_assignment_student_status)
   * GET /api/v1/assignments/:assignmentId/submission-status
   */
  getSubmissionStatus(assignmentId: string): Promise<SubmissionStatusResponse> {
    return apiClient.get(`/assignments/${assignmentId}/submission-status`);
  },

  /**
   * [A12] Xem bảng điểm tổng hợp của toàn bộ lớp học phần (View v_latest_submissions)
   * GET /api/v1/courses/:courseId/gradebook
   */
  getGradebook(courseId: string): Promise<GradebookResponse> {
    return apiClient.get(`/courses/${courseId}/gradebook`);
  },

  overview: (courseId: string, classId?: string) =>
    apiClient.get<unknown, ReportOverview>(`/reports/courses/${courseId}/overview`, params(classId)),
  assignmentStatus: (courseId: string, assignmentId: string, classId?: string) =>
    apiClient.get<unknown, ReportAssignmentStatus>(`/reports/courses/${courseId}/assignments/${assignmentId}/status`, params(classId)),
  weeklySubmissions: (courseId: string, weeks = 6) =>
    apiClient.get<unknown, ReportWeeklySubmissions>(`/reports/courses/${courseId}/weekly-submissions`, { params: { weeks } }),
  recentActivity: (courseId: string, limit = 5) =>
    apiClient.get<unknown, ReportRecentActivity>(`/reports/courses/${courseId}/recent-activity`, { params: { limit } }),
  gradebook: (courseId: string, classId?: string) =>
    apiClient.get<unknown, ReportGradebook>(`/reports/courses/${courseId}/gradebook`, params(classId)),
};
