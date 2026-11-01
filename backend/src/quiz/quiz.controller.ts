import { Body, Controller, Get, Inject, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { AuthenticatedRequest } from '../auth/auth.types';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { ReplaceQuizQuestionsDto } from './dto/replace-quiz-questions.dto';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { QuizAssignmentIdPipe } from './quiz-assignment-id.pipe';
import { QuizAuthGuard } from './quiz-auth.guard';
import { QuizService } from './quiz.service';
import { QuizJsonGuard } from './quiz-json.guard';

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

  // These shared paths currently have no A9a handlers in the application.
  // When FILE is integrated, retain one dispatcher and delegate the QUIZ branch here.
  @Post(':assignmentId/submissions')
  @Roles('STUDENT')
  @UseGuards(QuizJsonGuard)
  submit(
    @Param('assignmentId', QuizAssignmentIdPipe) id: string,
    @Body() input: SubmitQuizDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.quiz.submit(Number(id), request.user!, input);
  }

  @Get(':assignmentId/submissions/me')
  @Roles('STUDENT')
  listMySubmissions(@Param('assignmentId', QuizAssignmentIdPipe) id: string, @Req() request: AuthenticatedRequest) {
    return this.quiz.listMySubmissions(Number(id), request.user!);
  }
}
