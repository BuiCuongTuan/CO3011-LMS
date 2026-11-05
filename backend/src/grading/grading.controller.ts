import { Body, Controller, Get, Inject, Param, Put, Req, StreamableFile, UseGuards } from '@nestjs/common';
import { readFile, realpath } from 'node:fs/promises';
import { isAbsolute, relative, resolve } from 'node:path';
import { AuthGuard } from '../auth/auth.guard';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest } from '../auth/auth.types';
import { IdPipe } from '../common/id.pipe';
import { ApiError } from '../common/api-error';
import { GradeSubmissionDto } from './grading.dto';
import { GradingService } from './grading.service';

@Controller()
@UseGuards(AuthGuard, RolesGuard)
export class GradingController {
  constructor(@Inject(GradingService) private readonly grading: GradingService) {}
  @Get('grading/assignments') @Roles('ADMIN', 'LECTURER') assignments(@Req() req: AuthenticatedRequest) {
    return this.grading.assignments(req.user!);
  }
  @Get('grading/assignments/:assignmentId/submissions') @Roles('ADMIN', 'LECTURER') submissions(@Param('assignmentId', IdPipe) id: number, @Req() req: AuthenticatedRequest) {
    return this.grading.submissions(id, req.user!);
  }
  @Get('grades/me') @Roles('STUDENT') mine(@Req() req: AuthenticatedRequest) { return this.grading.mine(req.user!); }
  @Get('submissions/:submissionId') get(@Param('submissionId', IdPipe) id: number, @Req() req: AuthenticatedRequest) { return this.grading.get(id, req.user!); }
  @Put('submissions/:submissionId/grade') @Roles('ADMIN', 'LECTURER') grade(@Param('submissionId', IdPipe) id: number, @Body() body: GradeSubmissionDto, @Req() req: AuthenticatedRequest) {
    return this.grading.grade(id, body, req.user!);
  }
  @Get('submissions/:submissionId/file') async file(@Param('submissionId', IdPipe) id: number, @Req() req: AuthenticatedRequest) {
    const file = await this.grading.file(id, req.user!);
    try {
      const root = await realpath(resolve(process.env.UPLOAD_ROOT || 'uploads'));
      const path = await realpath(resolve(file.path));
      const rel = relative(root, path);
      if (rel.startsWith('..') || isAbsolute(rel)) throw new Error('Outside upload root');
      return new StreamableFile(await readFile(path), { type: 'application/octet-stream', disposition: `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}` });
    } catch { throw new ApiError(404, 'NOT_FOUND', 'Tệp không tồn tại trong kho lưu trữ.'); }
  }
}
