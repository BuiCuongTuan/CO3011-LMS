import { apiClient } from "./apiClient";
import { quizApiClient } from "./quizApiClient";
import type { GradeSubmissionPayload, SubmissionItem, QuizAnswerSubmissionPayload, QuizSubmission } from "./types";

export const submissionService = {
  /**
   * [A9a] Sinh viên nộp bài tập dạng Tệp (FILE)
   * POST /api/v1/assignments/:assignmentId/submissions
   */
  submitFile(assignmentId: string, file: File, note = '', requestId?: string): Promise<SubmissionItem> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("note", note);
    if (requestId) formData.append("requestId", requestId);
    return apiClient.post(`/assignments/${assignmentId}/submissions`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 120000,
    });
  },

  downloadFile(submissionId: string): Promise<Blob> {
    return apiClient.get(`/submissions/${submissionId}/file`, { responseType: 'blob' });
  },

  /**
   * [A9b] Sinh viên nộp bài trắc nghiệm (QUIZ) & nhận điểm chấm tự động
   * POST /api/v1/assignments/:assignmentId/submissions
   */
  submitQuiz(assignmentId: string, answers: QuizAnswerSubmissionPayload["answers"]): Promise<QuizSubmission> {
    return quizApiClient.post(`/assignments/${assignmentId}/submissions`, { answers });
  },

  getQuizHistory(assignmentId: string): Promise<{ items: QuizSubmission[] }> {
    return quizApiClient.get(`/assignments/${assignmentId}/submissions/me`);
  },

  /**
   * [A9a] Lấy thông tin bài nộp gần nhất của sinh viên đang đăng nhập
   * GET /api/v1/assignments/:assignmentId/submissions/me
   */

async getMySubmission(
  assignmentId: string
): Promise<SubmissionItem | null> {
  const response = await apiClient.get<
    { items: SubmissionItem[] },
    { items: SubmissionItem[] }
  >(`/assignments/${assignmentId}/submissions/me`);

  return response.items[0] ?? null;
},

async getMySubmissionHistory(
  assignmentId: string
): Promise<SubmissionItem[]> {
  const response = await apiClient.get<
    { items: SubmissionItem[] },
    { items: SubmissionItem[] }
  >(`/assignments/${assignmentId}/submissions/me`);

  return response.items;
},


  /**
   * [A10] Xem chi tiết một bài nộp cụ thể (Giảng viên)
   * GET /api/v1/submissions/:submissionId
   */
  getSubmissionById(submissionId: string): Promise<SubmissionItem> {
    return apiClient.get(`/submissions/${submissionId}`);
  },

  /**
   * [A10] Giảng viên chấm điểm và nhập nhận xét cho bài nộp (kích hoạt thông báo in-app)
   * PUT /api/v1/submissions/:submissionId/grade
   */
  gradeSubmission(submissionId: string, payload: GradeSubmissionPayload): Promise<SubmissionItem> {
    return apiClient.put(`/submissions/${submissionId}/grade`, payload);
  },
};
