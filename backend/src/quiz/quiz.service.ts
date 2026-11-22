import { Inject, Injectable } from '@nestjs/common';
import { PoolClient } from 'pg';
import { AuthUser } from '../auth/auth.types';
import { ApiError } from '../common/api-error';
import { NotificationsService } from '../notifications/notifications.service';
import { ReplaceQuizQuestionsDto } from './dto/replace-quiz-questions.dto';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { gradeQuiz } from './quiz-grading';
import { QuizAssignmentRow, QuizQuestionRow, QuizRepository, QuizSubmissionRow } from './quiz.repository';
import { QuizQuestion, QuizQuestionsResponse, QuizSubmissionHistoryItem, QuizSubmissionResult, StaffQuizOption, StudentQuizOption } from './quiz.types';

function responseId(value: string): number {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error('Quiz ID exceeds the supported API range.');
  return id;
}

@Injectable()
export class QuizService {
  constructor(
    @Inject(QuizRepository) private readonly repository: QuizRepository,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
  ) {}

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

  async submit(assignmentId: number, user: AuthUser, input: SubmitQuizDto): Promise<QuizSubmissionResult> {
    this.requireStudent(user);
    return this.repository.transaction(async (client) => {
      const assignment = await this.requireAccess(client, assignmentId, user, true);
      const clock = await this.repository.submissionClock(client, assignmentId);
      if (clock.isLate && !assignment.allowLate) {
        throw new ApiError(409, 'CONFLICT', 'Bài tập đã hết hạn và không cho phép nộp trễ.', [
          { field: 'deadlineAt', message: 'Đã quá hạn nộp bài theo giờ máy chủ.' },
        ]);
      }
      const result = gradeQuiz(await this.repository.readQuestions(client, assignmentId), input, assignment.maxScore);
      const submission = await this.repository.createSubmission(client, assignmentId, user.id, result.score, clock.submittedAt, clock.isLate);
      await this.repository.saveAnswers(client, submission.id, assignmentId, result.selectedAnswers);
      await this.notifications.createForUser(client, {
        userId: user.id,
        type: 'SUBMISSION_GRADED',
        title: `Đã có điểm: ${assignment.title ?? 'Bài trắc nghiệm'}`,
        message: `Điểm: ${result.score}/${Number(assignment.maxScore)} (chấm tự động).`,
        courseId: assignment.courseId,
        assignmentId,
      });
      return {
        ...this.mapSubmission(submission), status: 'GRADED', score: result.score,
        gradedAt: submission.gradedAt!.toISOString(), gradedBy: null, note: null, feedback: null,
      };
    });
  }

  async listMySubmissions(assignmentId: number, user: AuthUser): Promise<{ items: QuizSubmissionHistoryItem[] }> {
    this.requireStudent(user);
    return this.repository.transaction(async (client) => {
      await this.requireAccess(client, assignmentId, user, false);
      const rows = await this.repository.listMySubmissions(client, assignmentId, user.id);
      return { items: rows.map((row) => this.mapSubmission(row)) };
    });
  }

  private requireStudent(user: AuthUser): void {
    if (user.role !== 'STUDENT') throw new ApiError(403, 'FORBIDDEN', 'Chỉ sinh viên được thực hiện thao tác này.');
  }

  private mapSubmission(row: QuizSubmissionRow): QuizSubmissionHistoryItem {
    return {
      id: responseId(row.id), assignmentId: responseId(row.assignmentId), studentId: responseId(row.studentId),
      attemptNo: row.attemptNo, status: row.status, isLate: row.isLate, submittedAt: row.submittedAt.toISOString(),
      score: row.score === null ? null : Number(row.score), gradedAt: row.gradedAt?.toISOString() ?? null,
      gradedBy: row.gradedBy === null ? null : responseId(row.gradedBy), file: null, note: row.note, feedback: row.feedback,
    };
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
