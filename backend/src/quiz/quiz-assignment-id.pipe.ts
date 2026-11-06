import { Injectable, PipeTransform } from '@nestjs/common';
import { ApiError } from '../common/api-error';

@Injectable()
export class QuizAssignmentIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    const id = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || id <= 0) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'ID bài tập phải là số nguyên dương hợp lệ.', [
        { field: 'assignmentId', message: 'ID phải nằm trong miền số nguyên an toàn.' },
      ]);
    }
    return value;
  }
}
