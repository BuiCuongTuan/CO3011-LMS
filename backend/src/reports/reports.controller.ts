import { Controller, Get, Inject, Param, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { AuthenticatedRequest } from '../auth/auth.types';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { IdPipe } from '../common/id.pipe';
import { ReportsService } from './reports.service';

@Controller()
@UseGuards(AuthGuard, RolesGuard)
@Roles('LECTURER', 'ADMIN')
export class ReportsController {
  constructor(@Inject(ReportsService) private readonly reports: ReportsService) {}

  @Get('reports/courses/:courseId/overview')
  overview(@Param('courseId', IdPipe) courseId: number, @Query('classId') classId: string | undefined, @Req() req: AuthenticatedRequest) {
    return this.reports.overview(req.user!, courseId, classId);
  }

  @Get('reports/courses/:courseId/assignments/:assignmentId/status')
  assignmentStatus(@Param('courseId', IdPipe) courseId: number, @Param('assignmentId', IdPipe) assignmentId: number,
    @Query('classId') classId: string | undefined, @Req() req: AuthenticatedRequest) {
    return this.reports.assignmentStatus(req.user!, courseId, assignmentId, classId);
  }

  @Get('reports/courses/:courseId/gradebook')
  gradebook(@Param('courseId', IdPipe) courseId: number, @Query('classId') classId: string | undefined, @Req() req: AuthenticatedRequest) {
    return this.reports.gradebook(req.user!, courseId, classId);
  }

  @Get('assignments/:assignmentId/submission-status')
  @Roles('ADMIN', 'LECTURER')
  status(@Param('assignmentId', IdPipe) id: number, @Req() req: AuthenticatedRequest) {
    return this.reports.status(id, req.user!);
  }
  @Get('courses/:courseId/gradebook')
  @Roles('ADMIN', 'LECTURER', 'STUDENT')
  gradebookSummary(@Param('courseId', IdPipe) id: number, @Req() req: AuthenticatedRequest) {
    return this.reports.gradebookSummary(id, req.user!);
  }

  @Get('reports/courses/:courseId/weekly-submissions')
  weeklySubmissions(@Param('courseId', IdPipe) courseId: number, @Query('weeks') weeks: string | undefined, @Req() req: AuthenticatedRequest) {
    return this.reports.weeklySubmissions(req.user!, courseId, weeks);
  }

  @Get('reports/courses/:courseId/recent-activity')
  recentActivity(@Param('courseId', IdPipe) courseId: number, @Query('limit') limit: string | undefined, @Req() req: AuthenticatedRequest) {
    return this.reports.recentActivity(req.user!, courseId, limit);
  }
}
