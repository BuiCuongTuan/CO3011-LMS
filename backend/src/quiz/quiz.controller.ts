import { Body, Controller, Get, Inject, Param, Put, Req, UseGuards } from '@nestjs/common';
import { AuthenticatedRequest } from '../auth/auth.types';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { ReplaceQuizQuestionsDto } from './dto/replace-quiz-questions.dto';
import { QuizAssignmentIdPipe } from './quiz-assignment-id.pipe';
import { QuizAuthGuard } from './quiz-auth.guard';
import { QuizService } from './quiz.service';

@Controller('assignments')
@UseGuards(QuizAuthGuard, RolesGuard)
export class QuizController {
  constructor(@Inject(QuizService) private readonly quiz: QuizService) {}

  @Get(':assignmentId/questions')
  @Roles('ADMIN', 'LECTURER', 'STUDENT')
  getQuestions(@Param('assignmentId', QuizAssignmentIdPipe) id: string, @Req() request: AuthenticatedRequest) {
    return this.quiz.getQuestions(Number(id), request.user!);
  }

  @Put(':assignmentId/questions')
  @Roles('ADMIN', 'LECTURER')
  replaceQuestions(
    @Param('assignmentId', QuizAssignmentIdPipe) id: string,
    @Body() input: ReplaceQuizQuestionsDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.quiz.replaceQuestions(Number(id), request.user!, input);
  }
}
