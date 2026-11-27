import { Body, Controller, Get, Inject, Param, Put, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { sendStoredFile } from '../storage/file-storage';
import { AuthGuard } from '../auth/auth.guard';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest } from '../auth/auth.types';
import { IdPipe } from '../common/id.pipe';
import { GradeSubmissionDto } from './grading.dto';
import { GradingService } from './grading.service';

@Controller()
@UseGuards(AuthGuard, RolesGuard)
export class GradingController {
  constructor(@Inject(GradingService) private readonly grading: GradingService) {}
  @Get('grading/assignments') @Roles('ADMIN', 'LECTURER') assignments(@Req() req: AuthenticatedRequest) {
    return this.grading.assignments(req.user!);
  }
  @Get('grading/assignments/:assignmentId/submissions') @Roles('ADMIN', 'LECTURER') submissions(@Param('assignmentId', IdPipe) id: number, @Req() req: AuthenticatedRequest, @Query('classId') classId?: string) {
    return this.grading.submissions(id, req.user!, classId);
  }
  @Get('grades/me') @Roles('STUDENT') mine(@Req() req: AuthenticatedRequest) { return this.grading.mine(req.user!); }
  @Get('submissions/:submissionId') get(@Param('submissionId', IdPipe) id: number, @Req() req: AuthenticatedRequest) { return this.grading.get(id, req.user!); }
  @Get('submissions/:submissionId/quiz-answers') @Roles('ADMIN', 'LECTURER') quizAnswers(@Param('submissionId', IdPipe) id: number, @Req() req: AuthenticatedRequest) {
    return this.grading.quizAnswers(id, req.user!);
  }
  @Put('submissions/:submissionId/grade') @Roles('ADMIN', 'LECTURER') grade(@Param('submissionId', IdPipe) id: number, @Body() body: GradeSubmissionDto, @Req() req: AuthenticatedRequest) {
    return this.grading.grade(id, body, req.user!);
  }
  @Get('submissions/:submissionId/file') async file(@Param('submissionId', IdPipe) id: number, @Req() req: AuthenticatedRequest, @Res() res: Response) {
    const file = await this.grading.file(id, req.user!);
    await sendStoredFile(file.path, file.name, res);
  }
}
