import { Body, Controller, Get, Inject, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { AuthenticatedRequest, AuthUser } from '../auth/auth.types';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { CoursesService } from './courses.service';
import { AddMemberDto, CreateCourseDto, UpdateCourseDto } from './dto/course.dto';

@Controller('courses')
@UseGuards(AuthGuard, RolesGuard)
export class CoursesController {
  constructor(@Inject(CoursesService) private readonly courses: CoursesService) {}

  @Get()
  list(@Req() req: AuthenticatedRequest, @Query('semester') semester?: string) {
    return this.courses.list(req.user as AuthUser, semester);
  }

  @Get(':courseId')
  get(@Req() req: AuthenticatedRequest, @Param('courseId') courseId: string) {
    return this.courses.get(req.user as AuthUser, courseId);
  }

  @Post()
  @Roles('ADMIN')
  create(@Body() dto: CreateCourseDto) {
    return this.courses.create(dto);
  }

  @Patch(':courseId')
  @Roles('ADMIN')
  update(@Param('courseId') courseId: string, @Body() dto: UpdateCourseDto) {
    return this.courses.update(courseId, dto);
  }

  @Get(':courseId/members')
  members(@Req() req: AuthenticatedRequest, @Param('courseId') courseId: string) {
    return this.courses.listMembers(req.user as AuthUser, courseId);
  }

  @Post(':courseId/members')
  @Roles('ADMIN')
  addMember(@Param('courseId') courseId: string, @Body() dto: AddMemberDto) {
    return this.courses.addMember(courseId, dto);
  }
}
