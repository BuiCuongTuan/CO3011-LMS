import { Controller, Get, Inject, Param, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { AuthenticatedRequest } from '../auth/auth.types';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { IdPipe } from '../common/id.pipe';
import { ReportsService } from './reports.service';

@Controller('reports')
@UseGuards(AuthGuard, RolesGuard)
@Roles('LECTURER', 'ADMIN')
export class ReportsController {
  constructor(@Inject(ReportsService) private readonly reports: ReportsService) {}

  @Get('courses/:courseId/overview')
  overview(@Param('courseId', IdPipe) courseId: number, @Query('classId') classId: string | undefined, @Req() req: AuthenticatedRequest) {
    return this.reports.overview(req.user!, courseId, classId);
  }

  @Get('courses/:courseId/assignments/:assignmentId/status')
  assignmentStatus(@Param('courseId', IdPipe) courseId: number, @Param('assignmentId', IdPipe) assignmentId: number,
    @Query('classId') classId: string | undefined, @Req() req: AuthenticatedRequest) {
    return this.reports.assignmentStatus(req.user!, courseId, assignmentId, classId);
  }

  @Get('courses/:courseId/gradebook')
  gradebook(@Param('courseId', IdPipe) courseId: number, @Query('classId') classId: string | undefined, @Req() req: AuthenticatedRequest) {
    return this.reports.gradebook(req.user!, courseId, classId);
  }
}
