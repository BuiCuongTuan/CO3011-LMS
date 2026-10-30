import { apiClient } from "./apiClient";
import type { GradebookItem, SubmissionStatusItem } from "./types";

export const reportService = {
  /**
   * [A12] Thống kê tình trạng nộp bài của sinh viên cho một bài tập (View v_assignment_student_status)
   * GET /api/v1/assignments/:assignmentId/submission-status
   */
  getSubmissionStatus(assignmentId: string): Promise<SubmissionStatusItem[]> {
    return apiClient.get(`/assignments/${assignmentId}/submission-status`);
  },

  /**
   * [A12] Xem bảng điểm tổng hợp của toàn bộ lớp học phần (View v_latest_submissions)
   * GET /api/v1/courses/:courseId/gradebook
   */
  getGradebook(courseId: string): Promise<GradebookItem[]> {
    return apiClient.get(`/courses/${courseId}/gradebook`);
  },
};

