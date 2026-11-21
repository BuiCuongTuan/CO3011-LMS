import { apiClient } from "./apiClient";
import { quizApiClient } from "./quizApiClient";
import type {
  AssignmentItem,
  CreateAssignmentPayload,
  FileMetadata,
  QuizQuestionInput,
  QuizQuestionsResponse,
  UpdateAssignmentPayload,
} from "./types";

export const assignmentService = {
  /**
   * [A8a] Lấy danh sách bài tập của môn học
   * GET /api/v1/courses/:courseId/assignments
   */
  async getAssignments(
  courseId: string
): Promise<AssignmentItem[]> {
  const response = await apiClient.get<
    { items: AssignmentItem[] },
    { items: AssignmentItem[] }
  >(`/courses/${courseId}/assignments`);

  return response.items;
},

  /**
   * [A8a] Xem chi tiết bài tập
   * GET /api/v1/assignments/:assignmentId
   */
  getAssignmentById(assignmentId: string): Promise<AssignmentItem> {
    return apiClient.get(`/assignments/${assignmentId}`);
  },

  /**
   * [A8a] Tạo bài tập mới (FILE hoặc QUIZ)
   * POST /api/v1/courses/:courseId/assignments
   */
  createAssignment(courseId: string, payload: CreateAssignmentPayload): Promise<AssignmentItem> {
    return apiClient.post(`/courses/${courseId}/assignments`, payload);
  },

  /**
   * [A8a] Cập nhật thông tin bài tập
   * PATCH /api/v1/assignments/:assignmentId
   */
  updateAssignment(assignmentId: string, payload: UpdateAssignmentPayload): Promise<AssignmentItem> {
    return apiClient.patch(`/assignments/${assignmentId}`, payload);
  },

  /**
   * [A8a] Xóa bài tập
   * DELETE /api/v1/assignments/:assignmentId
   */
  async deleteAssignment(
  assignmentId: string
): Promise<void> {
  await apiClient.delete(
    `/assignments/${assignmentId}`
  );
},

  /**
   * [A8a] Công bố bài tập cho sinh viên (kích hoạt thông báo in-app)
   * POST /api/v1/assignments/:assignmentId/publish
   */
  publishAssignment(assignmentId: string): Promise<AssignmentItem> {
    return apiClient.post(`/assignments/${assignmentId}/publish`);
  },

  /**
   * [A8a] Đính kèm tệp đề bài / hướng dẫn vào bài tập
   * POST /api/v1/assignments/:assignmentId/attachments
   */
  uploadAttachment(assignmentId: string, file: File): Promise<FileMetadata> {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.post(`/assignments/${assignmentId}/attachments`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 120000,
    });
  },

  /**
   * [A8a] Gỡ tệp đính kèm khỏi bài tập
   * DELETE /api/v1/assignments/:assignmentId/attachments/:fileId
   */
  async deleteAttachment(
  assignmentId: string,
  fileId: string
): Promise<void> {
  await apiClient.delete(
    `/assignments/${assignmentId}/attachments/${fileId}`
  );
},

  /**
   * [A8b] Lấy danh sách câu hỏi và các lựa chọn trắc nghiệm
   * GET /api/v1/assignments/:assignmentId/questions
   */
  getQuizQuestions(assignmentId: string): Promise<QuizQuestionsResponse> {
    return quizApiClient.get(`/assignments/${assignmentId}/questions`);
  },

  /**
   * [A8b] Cập nhật ngân hàng câu hỏi trắc nghiệm
   * PUT /api/v1/assignments/:assignmentId/questions
   */
  saveQuizQuestions(assignmentId: string, questions: QuizQuestionInput[]): Promise<QuizQuestionsResponse> {
    return quizApiClient.put(`/assignments/${assignmentId}/questions`, { questions });
  },
};

