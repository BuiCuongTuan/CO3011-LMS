import { Inject, Injectable } from '@nestjs/common';
import { PoolClient } from 'pg';
import { AuthUser } from '../auth/auth.types';
import { ApiError } from '../common/api-error';
import { ReplaceQuizQuestionsDto } from './dto/replace-quiz-questions.dto';
import { QuizAssignmentRow, QuizQuestionRow, QuizRepository } from './quiz.repository';
import { QuizQuestion, QuizQuestionsResponse, StaffQuizOption, StudentQuizOption } from './quiz.types';

function responseId(value: string): number {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error('Quiz ID exceeds the supported API range.');
  return id;
}

@Injectable()
export class QuizService {
  constructor(@Inject(QuizRepository) private readonly repository: QuizRepository) {}

  async getQuestions(assignmentId: number, user: AuthUser): Promise<QuizQuestionsResponse> {
    return this.repository.transaction(async (client) => {
      await this.requireAccess(client, assignmentId, user, false);
      return this.mapQuestions(await this.repository.readQuestions(client, assignmentId), user.role !== 'STUDENT');
    });
  }

  async replaceQuestions(assignmentId: number, user: AuthUser, input: ReplaceQuizQuestionsDto): Promise<QuizQuestionsResponse> {
    if (user.role === 'STUDENT') throw new ApiError(403, 'FORBIDDEN', 'Bạn không có quyền sửa đề.');
    return this.repository.transaction(async (client) => {
      await this.requireAccess(client, assignmentId, user, true);
      if (await this.repository.hasSubmissions(client, assignmentId)) {
        throw new ApiError(409, 'CONFLICT', 'Không được thay đề sau khi đã có bài nộp.');
      }
      await this.repository.replaceQuestions(client, assignmentId, input.questions);
      return this.mapQuestions(await this.repository.readQuestions(client, assignmentId), true);
    });
  }

  private async requireAccess(client: PoolClient, assignmentId: number, user: AuthUser, write: boolean): Promise<QuizAssignmentRow> {
    const assignment = await this.repository.findAssignment(client, assignmentId, write);
    if (!assignment) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy bài tập.');
    if (user.role !== 'ADMIN') {
      const member = await this.repository.isMember(client, assignment.courseId, user.id, user.role);
      if (!member || (user.role === 'STUDENT' && !assignment.publishedAt)) {
        throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy bài tập.');
      }
    }
    if (assignment.type !== 'QUIZ') throw new ApiError(409, 'CONFLICT', 'Bài tập không phải trắc nghiệm.');
    return assignment;
  }

  private mapQuestions(rows: QuizQuestionRow[], includeCorrect: boolean): QuizQuestionsResponse {
    const questions = new Map<string, QuizQuestion>();
    for (const row of rows) {
      let question = questions.get(row.questionId);
      if (!question) {
        question = { id: responseId(row.questionId), content: row.content, points: Number(row.points), position: row.position, options: [] };
        questions.set(row.questionId, question);
      }
      if (row.optionId !== null) {
        const option: StudentQuizOption | StaffQuizOption = {
          id: responseId(row.optionId), content: row.optionContent!, position: row.optionPosition!,
          ...(includeCorrect ? { isCorrect: row.isCorrect! } : {}),
        };
        question.options.push(option);
      }
    }
    return { items: [...questions.values()] };
  }
}
