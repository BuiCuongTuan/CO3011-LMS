
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Param,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Res,
} from '@nestjs/common';

import { AuthGuard } from '../auth/auth.guard';
import {
  AuthenticatedRequest,
  AuthUser,
} from '../auth/auth.types';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { AssignmentsService } from './assignments.service';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { UpdateAssignmentDto } from './dto/update-assignment.dto';
import { LmsFileUploadInterceptor } from '../common/file-upload.interceptor';
import type { Response } from 'express';
import { sendStoredFile } from '../storage/file-storage';

@Controller()
@UseGuards(AuthGuard, RolesGuard)
export class AssignmentsController {
  constructor(
    @Inject(AssignmentsService)
    private readonly assignments: AssignmentsService,
  ) {}

@Get('courses/:courseId/assignments')
list(
  @Req() req: AuthenticatedRequest,
  @Param('courseId') courseId: string,
) {
  return this.assignments.list(
    req.user as AuthUser,
    courseId,
  );
}

  // GET: Xem chi tiết một bài tập
  @Get('assignments/:assignmentId')
  getById(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId') assignmentId: string,
  ) {
    return this.assignments.getById(
      req.user as AuthUser,
      assignmentId,
    );
  }

  @Patch('assignments/:assignmentId')
  @Roles('ADMIN', 'LECTURER')
  update(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId') assignmentId: string,
    @Body() dto: UpdateAssignmentDto,
  ) {
    return this.assignments.update(
      req.user as AuthUser,
      assignmentId,
      dto,
    );
  }

  @Delete('assignments/:assignmentId')
  @HttpCode(204)
  @Roles('ADMIN', 'LECTURER')
  async remove(
  @Req() req: AuthenticatedRequest,
  @Param('assignmentId') assignmentId: string,
): Promise<void> {
  await this.assignments.remove(
    req.user as AuthUser,
    assignmentId,
  );
}

@Post('assignments/:assignmentId/attachments')
@Roles('ADMIN', 'LECTURER')
@UseInterceptors(LmsFileUploadInterceptor)
addAttachment(
  @Req() req: AuthenticatedRequest,
  @Param('assignmentId') assignmentId: string,
  @UploadedFile() file?: Express.Multer.File,
) {
  return this.assignments.addAttachment(
    req.user as AuthUser,
    assignmentId,
    file,
  );
}

  @Get('assignments/:assignmentId/attachments/:fileId/download')
  async downloadAttachment(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId') assignmentId: string,
    @Param('fileId') fileId: string,
    @Res() res: Response,
  ) {
    const file = await this.assignments.getAttachmentDownload(
      req.user as AuthUser,
      assignmentId,
      fileId,
    );

    await sendStoredFile(file.path, file.name, res);
  }

  @Delete('assignments/:assignmentId/attachments/:fileId')
  @HttpCode(204)
  @Roles('ADMIN', 'LECTURER')
  async removeAttachment(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId') assignmentId: string,
    @Param('fileId') fileId: string,
  ): Promise<void> {
    await this.assignments.removeAttachment(
      req.user as AuthUser,
      assignmentId,
      fileId,
    );
  }

  @Post('assignments/:assignmentId/publish')
  @Roles('ADMIN', 'LECTURER')
  publish(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId') assignmentId: string,
  ) {
    return this.assignments.publish(
      req.user as AuthUser,
      assignmentId,
    );
  }
  @Post('courses/:courseId/assignments')
  @Roles('ADMIN', 'LECTURER')
create(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string,
    @Body() dto: CreateAssignmentDto,
  ) {
    return this.assignments.create(
      req.user as AuthUser,
      courseId,
      dto,
    );
  }
}
