import { ReportsModule } from './reports/reports.module';
import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { ApiExceptionFilter } from './common/api-exception.filter';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { CoursesModule } from './courses/courses.module';
import { MaterialsModule } from './materials/materials.module';
import { AssignmentsModule } from './assignments/assignments.module';
import { SubmissionsModule } from './submissions/submissions.module';
import { UsersModule } from './users/users.module';
import { GradingModule } from './grading/grading.module';
import { QuizModule } from './quiz/quiz.module';
import { NotificationsModule } from './notifications/notifications.module';
import { UploadCleanupInterceptor } from './storage/upload-cleanup.interceptor';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    HealthModule,
    CoursesModule,
    MaterialsModule,
    AssignmentsModule,
    SubmissionsModule,
    UsersModule,
    GradingModule,
    QuizModule,
    NotificationsModule,
    ReportsModule,
  ],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: UploadCleanupInterceptor },
    {
      provide: APP_FILTER,
      useClass: ApiExceptionFilter,
    },
  ],
})
export class AppModule {}
