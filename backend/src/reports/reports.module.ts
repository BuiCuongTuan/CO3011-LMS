import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CoursesModule } from '../courses/courses.module';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';

@Module({
  imports: [AuthModule, CoursesModule],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
