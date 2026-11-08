import { quizApiClient as apiClient } from "./quizApiClient";
import type { CreateQuizInput, QuizSummary } from "./types";

export interface QuizCourse { id: string; code: string; name: string; semester: string }

type ApiQuizCourse = Omit<QuizCourse, "id"> & { id: string | number };

// Reuse the existing A7/A8a contracts; this adapter adds no backend routes.
export const quizService = {
  create(courseId: string, input: CreateQuizInput): Promise<QuizSummary> {
    return apiClient.post(`/courses/${courseId}/assignments`, { ...input, type: 'QUIZ' });
  },
  publish(assignmentId: string): Promise<QuizSummary> {
    return apiClient.post(`/assignments/${assignmentId}/publish`);
  },
  async courses(page: number): Promise<{ items: QuizCourse[]; page: number; pageSize: number; total: number }> {
    const pageSize = 20;
    const result = await apiClient.get<unknown, ApiQuizCourse[] | { items: ApiQuizCourse[]; page: number; pageSize: number; total: number }>(
      '/courses', { params: { page, pageSize } },
    );
    // A7 returns all courses, while the quiz demo fixture returns a page.
    const coursePage = Array.isArray(result)
      ? { items: result.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: result.length }
      : result;
    return { ...coursePage, items: coursePage.items.map((course) => ({ ...course, id: String(course.id) })) };
  },
  async list(courseId: string): Promise<{ items: QuizSummary[] }> {
    const result: { items: QuizSummary[] } = await apiClient.get(`/courses/${courseId}/assignments`);
    return { items: result.items.filter((item) => item.type === 'QUIZ') };
  },
  async detail(assignmentId: string): Promise<QuizSummary> {
    const result: QuizSummary = await apiClient.get(`/assignments/${assignmentId}`);
    if (result.type !== 'QUIZ') throw new Error('Bài tập này không phải bài trắc nghiệm.');
    return result;
  },
};
