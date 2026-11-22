import { Inject, Injectable } from '@nestjs/common';
import { PoolClient } from 'pg';
import { ApiError } from '../common/api-error';
import { DatabaseService } from '../database/database.service';
import { ListNotificationsDto } from './notifications.dto';

export type NotificationType = 'ASSIGNMENT_PUBLISHED' | 'SUBMISSION_GRADED';

export interface NotificationRecord {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  courseId: number | null;
  assignmentId: number | null;
  isRead: boolean;
  createdAt: Date | string;
}

export type QueryExecutor = Pick<PoolClient, 'query'>;

const notificationFields = `
  id::int AS id,
  type,
  title,
  message,
  course_id::int AS "courseId",
  assignment_id::int AS "assignmentId",
  is_read AS "isRead",
  created_at AS "createdAt"
`;

@Injectable()
export class NotificationsService {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}

  async list(userId: number, filter: ListNotificationsDto) {
    const params: unknown[] = [userId];
    const conditions = ['user_id = $1'];
    if (filter.unreadOnly) {
      conditions.push('is_read = FALSE');
    }
    const where = `WHERE ${conditions.join(' AND ')}`;
    const limitParam = `$${params.length + 1}`;
    const offsetParam = `$${params.length + 2}`;
    const offset = (filter.page - 1) * filter.pageSize;

    const [countResult, itemsResult] = await Promise.all([
      this.db.query<{ total: number }>(
        `SELECT COUNT(*)::int AS total FROM notifications ${where}`,
        params,
      ),
      this.db.query<NotificationRecord>(
        `SELECT ${notificationFields}
         FROM notifications
         ${where}
         ORDER BY created_at DESC, id DESC
         LIMIT ${limitParam} OFFSET ${offsetParam}`,
        [...params, filter.pageSize, offset],
      ),
    ]);

    return {
      page: filter.page,
      pageSize: filter.pageSize,
      total: countResult.rows[0]?.total ?? 0,
      items: itemsResult.rows,
    };
  }

  async unreadCount(userId: number) {
    const { rows } = await this.db.query<{ unreadCount: number }>(
      'SELECT COUNT(*)::int AS "unreadCount" FROM notifications WHERE user_id = $1 AND is_read = FALSE',
      [userId],
    );
    return { unreadCount: rows[0]?.unreadCount ?? 0 };
  }

  async markRead(notificationId: number, userId: number) {
    const { rows } = await this.db.query<NotificationRecord>(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE id = $1 AND user_id = $2
       RETURNING ${notificationFields}`,
      [notificationId, userId],
    );
    if (!rows.length) {
      throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy thông báo.');
    }
    return rows[0];
  }

  async markAllRead(userId: number) {
    const result = await this.db.query(
      'UPDATE notifications SET is_read = TRUE WHERE user_id = $1 AND is_read = FALSE',
      [userId],
    );
    return { updatedCount: result.rowCount ?? 0 };
  }

  private truncateTitle(title: string): string {
    return title.length > 255 ? `${title.slice(0, 252)}...` : title;
  }

  async createForUser(
    executor: QueryExecutor,
    input: {
      userId: number | string;
      type: NotificationType;
      title: string;
      message: string;
      courseId?: number | string | null;
      assignmentId?: number | string | null;
    },
  ): Promise<void> {
    await executor.query(
      `INSERT INTO notifications (user_id, type, title, message, course_id, assignment_id)
       VALUES ($1::bigint, $2::notification_type, $3, $4, $5::bigint, $6::bigint)`,
      [
        input.userId,
        input.type,
        this.truncateTitle(input.title),
        input.message,
        input.courseId ?? null,
        input.assignmentId ?? null,
      ],
    );
  }

  async createForCourseStudents(
    executor: QueryExecutor,
    input: {
      courseId: number | string;
      assignmentId?: number | string | null;
      type: NotificationType;
      title: string;
      message: string;
    },
  ): Promise<number> {
    const result = await executor.query(
      `INSERT INTO notifications (user_id, type, title, message, course_id, assignment_id)
       SELECT cm.user_id, $2::notification_type, $3, $4, $1::bigint, $5::bigint
       FROM course_members cm
       WHERE cm.course_id = $1::bigint AND cm.member_role = 'STUDENT'`,
      [
        input.courseId,
        input.type,
        this.truncateTitle(input.title),
        input.message,
        input.assignmentId ?? null,
      ],
    );
    return result.rowCount ?? 0;
  }
}
