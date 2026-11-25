import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { AuthenticatedRequest } from '../auth/auth.types';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { ApiError } from '../common/api-error';
import { LmsFileUploadInterceptor } from '../common/file-upload.interceptor';
import { createValidationPipe } from '../configure-app';
import { SubmitQuizDto } from '../quiz/dto/submit-quiz.dto';
import { QuizAssignmentIdPipe } from '../quiz/quiz-assignment-id.pipe';
import { QuizService } from '../quiz/quiz.service';
import { SubmissionsService } from './submissions.service';

@Controller('assignments')
@UseGuards(AuthGuard, RolesGuard)
export class SubmissionsController {
  private readonly quizBodyPipe = createValidationPipe();
  private readonly quizIdPipe = new QuizAssignmentIdPipe();

  constructor(
    @Inject(SubmissionsService)
    private readonly submissions: SubmissionsService,
    @Inject(QuizService)
    private readonly quiz: QuizService,
  ) {}

  @Post(':assignmentId/submissions')
  @Roles('STUDENT')
  @UseInterceptors(LmsFileUploadInterceptor)
  async submit(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId') assignmentId: string,
    @Body() body: unknown,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (req.is('multipart/form-data')) {
      return this.submissions.submitFile(req.user!, assignmentId, file, req.body?.note, req.body?.requestId);
    }

    if (!req.is('application/json')) {
      throw new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Chỉ hỗ trợ application/json hoặc multipart/form-data.');
    }

    const id = this.quizIdPipe.transform(assignmentId);
    const input = await this.quizBodyPipe.transform(body, { type: 'body', metatype: SubmitQuizDto });
    return this.quiz.submit(Number(id), req.user!, input);
  }

  @Get(':assignmentId/submissions/me')
  @Roles('STUDENT')
  listMySubmissions(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId') assignmentId: string,
  ) {
    return this.submissions.listMySubmissions(req.user!, assignmentId);
  }
}
