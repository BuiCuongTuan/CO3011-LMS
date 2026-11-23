import { Controller, Get, HttpCode, Inject, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { AuthenticatedRequest } from '../auth/auth.types';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { IdPipe } from '../common/id.pipe';
import { ListNotificationsDto } from './notifications.dto';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN', 'LECTURER', 'STUDENT')
export class NotificationsController {
  constructor(
    @Inject(NotificationsService)
    private readonly notifications: NotificationsService,
  ) {}

  @Get()
  list(@Req() req: AuthenticatedRequest, @Query() query: ListNotificationsDto) {
    return this.notifications.list(req.user!.id, query);
  }

  @Get('unread-count')
  unreadCount(@Req() req: AuthenticatedRequest) {
    return this.notifications.unreadCount(req.user!.id);
  }

  @Post('read-all')
  @HttpCode(200)
  markAllRead(@Req() req: AuthenticatedRequest) {
    return this.notifications.markAllRead(req.user!.id);
  }

  @Patch(':notificationId/read')
  markRead(
    @Param('notificationId', IdPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.notifications.markRead(id, req.user!.id);
  }
}
