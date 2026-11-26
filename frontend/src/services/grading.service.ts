import { apiClient } from './apiClient';

export interface GradingAssignment {
  id: number; title: string; type: 'FILE' | 'QUIZ'; maxScore: number; deadlineAt: string; allowLate: boolean;
  courseId: number; courseCode: string; courseName: string;
}
export interface GradingSubmission {
  id: number; assignmentId: number; studentId: number; attemptNo: number; status: 'SUBMITTED' | 'GRADED';
  isLate: boolean; note: string | null; score: number | null; feedback: string | null; gradedBy: number | null;
  gradedAt: string | null; submittedAt: string; assignmentTitle: string; type: 'FILE' | 'QUIZ'; maxScore: number;
  courseId: number; courseCode: string; courseName: string; studentName: string; studentCode: string;
  fileId: number | null; fileName: string | null;
}
export interface QuizAnswerDetail {
  questionId: number; position: number; content: string; points: number;
  selectedOptionId: number | null; selectedContent: string | null;
  correctOptionId: number | null; correctContent: string | null; isCorrect: boolean;
}
export const gradingService = {
  quizAnswers: (id: number) => apiClient.get<unknown, { submissionId: number; items: QuizAnswerDetail[] }>(`/submissions/${id}/quiz-answers`),
  assignments: () => apiClient.get<unknown, { items: GradingAssignment[] }>('/grading/assignments'),
  submissions: (id: number, classId?: string) => apiClient.get<unknown, { items: GradingSubmission[] }>(`/grading/assignments/${id}/submissions`, { params: classId ? { classId } : {} }),
  get: (id: number) => apiClient.get<unknown, GradingSubmission>(`/submissions/${id}`),
  mine: () => apiClient.get<unknown, { items: GradingSubmission[] }>('/grades/me'),
  grade: (id: number, score: number, feedback: string) => apiClient.put<unknown, GradingSubmission>(`/submissions/${id}/grade`, { score, feedback }),
  file: (id: number) => apiClient.get<unknown, Blob>(`/submissions/${id}/file`, { responseType: 'blob' }),
};
