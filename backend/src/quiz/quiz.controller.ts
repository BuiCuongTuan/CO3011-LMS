import { Controller, Inject, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { QuizService } from './quiz.service';

@Controller('assignments')
@UseGuards(AuthGuard, RolesGuard)
export class QuizController {
  constructor(@Inject(QuizService) private readonly quiz: QuizService) {}

  // No placeholder HTTP handlers: A8b routes are added when implemented.
  // Shared submission routes must have one owner; do not duplicate the A9a route here.
}
