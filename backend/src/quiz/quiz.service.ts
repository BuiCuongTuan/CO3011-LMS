import { Inject, Injectable } from '@nestjs/common';
import { QuizRepository } from './quiz.repository';

@Injectable()
export class QuizService {
  constructor(@Inject(QuizRepository) private readonly repository: QuizRepository) {}

  // A8b question operations and A9b grading will be added in the following steps.
  // Membership, assignment type, deadline and answer ownership belong here, not in DTOs.
}
