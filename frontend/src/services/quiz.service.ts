import { quizApiClient as apiClient } from "./quizApiClient";
import type { CreateQuizInput, QuizSummary } from "./types";

export interface QuizCourse { id: number; code: string; name: string; semester: string }

// Reuse the existing A7/A8a contracts; this adapter adds no backend routes.
export const quizService = {
  create(courseId: number, input: CreateQuizInput): Promise<QuizSummary> {
    return apiClient.post(`/courses/${courseId}/assignments`, { ...input, type: 'QUIZ' });
  },
  publish(assignmentId: string): Promise<QuizSummary> {
    return apiClient.post(`/assignments/${assignmentId}/publish`);
  },
  courses(page: number): Promise<{ items: QuizCourse[]; page: number; pageSize: number; total: number }> {
    return apiClient.get('/courses', { params: { page, pageSize: 20 } });
  },
  async list(courseId: number): Promise<{ items: QuizSummary[] }> {
    const result: { items: QuizSummary[] } = await apiClient.get(`/courses/${courseId}/assignments`);
    return { items: result.items.filter((item) => item.type === 'QUIZ') };
  },
  async detail(assignmentId: string): Promise<QuizSummary> {
    const result: QuizSummary = await apiClient.get(`/assignments/${assignmentId}`);
    if (result.type !== 'QUIZ') throw new Error('Bài tập này không phải bài trắc nghiệm.');
    return result;
  },
};
