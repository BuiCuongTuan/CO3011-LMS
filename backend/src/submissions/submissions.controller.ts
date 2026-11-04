
import {
  Body,
  Controller,
  Inject,
  Param,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Get,
} from '@nestjs/common';

import { AuthGuard } from '../auth/auth.guard';
import {
  AuthenticatedRequest,
  AuthUser,
} from '../auth/auth.types';
import { Roles, RolesGuard } from '../auth/roles.guard';

import { LmsFileUploadInterceptor }
  from '../common/file-upload.interceptor';

import { SubmissionsService } from './submissions.service';

@Controller('assignments')
@UseGuards(AuthGuard, RolesGuard)
export class SubmissionsController {
  constructor(
    @Inject(SubmissionsService)
    private readonly submissions: SubmissionsService,
  ) {}

  @Post(':assignmentId/submissions')
  @Roles('STUDENT')
  @UseInterceptors(LmsFileUploadInterceptor)
  submitFile(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId') assignmentId: string,
    @UploadedFile() file?: Express.Multer.File,
    @Body('note') note?: string,
  ) {
    return this.submissions.submitFile(
      req.user as AuthUser,
      assignmentId,
      file,
      note,
    );
  }

  @Get(':assignmentId/submissions/me')
  @Roles('STUDENT')
  listMySubmissions(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId') assignmentId: string,
  ) {
    return this.submissions.listMySubmissions(
      req.user as AuthUser,
      assignmentId,
    );
  }

}
