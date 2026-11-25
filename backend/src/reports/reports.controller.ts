import { Controller, Get, Inject, Param, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest } from '../auth/auth.types';
import { IdPipe } from '../common/id.pipe';
import { ReportsService } from './reports.service';
@Controller()
@UseGuards(AuthGuard, RolesGuard)
export class ReportsController {
  constructor(@Inject(ReportsService) private readonly reports: ReportsService) {}
  @Get('assignments/:assignmentId/submission-status')
  @Roles('ADMIN', 'LECTURER')
  status(@Param('assignmentId', IdPipe) id: number, @Req() req: AuthenticatedRequest) {
    return this.reports.status(id, req.user!);
  }
  @Get('courses/:courseId/gradebook')
  @Roles('ADMIN', 'LECTURER', 'STUDENT')
  gradebook(@Param('courseId', IdPipe) id: number, @Req() req: AuthenticatedRequest) {
    return this.reports.gradebook(id, req.user!);
  }
}
