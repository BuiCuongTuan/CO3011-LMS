import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { GradingController } from './grading.controller';
import { GradingService } from './grading.service';

@Module({ imports: [AuthModule, NotificationsModule], controllers: [GradingController], providers: [GradingService] })
export class GradingModule {}
