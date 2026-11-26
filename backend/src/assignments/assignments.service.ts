
import { Inject, Injectable } from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { ApiError } from '../common/api-error';
import { CoursesService } from '../courses/courses.service';
import { DatabaseService } from '../database/database.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { UpdateAssignmentDto } from './dto/update-assignment.dto';
import { removeStoredFile } from '../storage/file-storage';

function formatDeadline(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';
  return `${pick('day')}/${pick('month')}/${pick('year')}, ${pick('hour')}:${pick('minute')}`;
}

// Count enrolled students and only their latest attempt for each assignment.
const submissionCountSql = `CASE WHEN $2::text <> 'STUDENT' THEN (
  SELECT json_build_object(
    'total', COUNT(*),
    'submitted', COUNT(s.id),
    'graded', COUNT(s.id) FILTER (WHERE s.status = 'GRADED'),
    'late', COUNT(s.id) FILTER (WHERE s.is_late)
  )
  FROM course_members cm
  LEFT JOIN v_latest_submissions s
    ON s.assignment_id = a.id AND s.student_id = cm.user_id
  WHERE cm.course_id = a.course_id AND cm.member_role = 'STUDENT'
) ELSE NULL END AS "submissionCount"`;

@Injectable()
export class AssignmentsService {
  constructor(
    @Inject(DatabaseService)
    private readonly db: DatabaseService,

    @Inject(CoursesService)
    private readonly courses: CoursesService,

    @Inject(NotificationsService)
    private readonly notifications: NotificationsService,
  ) {}

  
async list(user: AuthUser, courseId: string) {
  // 1. Kiểm tra ID môn học
  if (!/^[1-9]\d*$/.test(courseId)) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Không tìm thấy môn học.',
    );
  }

  // 2. Kiểm tra môn học có tồn tại
  const course = await this.db.query(
    'SELECT id FROM courses WHERE id = $1',
    [courseId],
  );

  if (!course.rowCount) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Không tìm thấy môn học.',
    );
  }

  // 3. Kiểm tra người dùng có quyền xem môn học
  await this.courses.assertAccess(user, courseId);

  // 4. Truy vấn danh sách bài tập
  const { rows } = await this.db.query(
    `
    SELECT
      a.id::text AS id,
      a.course_id::text AS "courseId",
      a.title,
      a.type,
      a.deadline_at AS "deadlineAt",
      a.allow_late AS "allowLate",
      a.max_score::float8 AS "maxScore",
      a.published_at AS "publishedAt",
      ${submissionCountSql},

      CASE
        WHEN $2::text = 'STUDENT'
        THEN COALESCE(
          latest.status::text,
          'NOT_SUBMITTED'
        )
        ELSE NULL
      END AS "mySubmissionStatus"

    FROM assignments a

    LEFT JOIN LATERAL (
      SELECT s.status
      FROM submissions s
      WHERE $2::text = 'STUDENT'
        AND s.assignment_id = a.id
        AND s.student_id = $3
      ORDER BY s.attempt_no DESC
      LIMIT 1
    ) latest ON TRUE

    WHERE a.course_id = $1
      AND (
        $2::text <> 'STUDENT'
        OR a.published_at IS NOT NULL
      )

    ORDER BY a.deadline_at ASC, a.id ASC
    `,
    [courseId, user.role, user.id],
  );

  return { items: rows };
}

async getById(user: AuthUser, assignmentId: string) {
  // Kiểm tra ID hợp lệ
  if (!/^[1-9]\d*$/.test(assignmentId)) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Không tìm thấy bài tập.',
    );
  }

  const { rows } = await this.db.query(
    `
    SELECT
      a.id::text AS id,
      a.course_id::text AS "courseId",
      a.title,
      a.description,
      a.type,
      a.deadline_at AS "deadlineAt",
      a.allow_late AS "allowLate",
      a.max_score::float8 AS "maxScore",
      a.published_at AS "publishedAt",
      a.created_at AS "createdAt",
      ${submissionCountSql},

      CASE
        WHEN $2::text = 'STUDENT' THEN
          COALESCE(
            (
              SELECT s.status::text
              FROM submissions s
              WHERE s.assignment_id = a.id
                AND s.student_id = $3
              ORDER BY s.attempt_no DESC
              LIMIT 1
            ),
            'NOT_SUBMITTED'
          )
        ELSE NULL
      END AS "mySubmissionStatus",

      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', f.id::text,
              'originalName', f.original_name,
              'mimeType', f.mime_type,
              'sizeBytes', f.size_bytes,
              'downloadUrl',
                '/api/v1/assignments/' || a.id::text ||
                '/attachments/' || f.id::text || '/download',
              'createdAt', f.created_at
            )
            ORDER BY f.id
          )
          FROM assignment_attachments aa
          JOIN files f ON f.id = aa.file_id
          WHERE aa.assignment_id = a.id
        ),
        '[]'::json
      ) AS attachments

    FROM assignments a
    WHERE a.id = $1

      AND (
        $2::text = 'ADMIN'
        OR EXISTS (
          SELECT 1
          FROM course_members cm
          WHERE cm.course_id = a.course_id
            AND cm.user_id = $3
            AND cm.member_role::text = $2
        )
      )

      AND (
        $2::text <> 'STUDENT'
        OR a.published_at IS NOT NULL
      )
    `,
    [assignmentId, user.role, user.id],
  );

  if (!rows.length) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Không tìm thấy bài tập hoặc bạn không có quyền xem.',
    );
  }

  return rows[0];
}

async publish(user: AuthUser, assignmentId: string) {
  if (!/^[1-9]\d*$/.test(assignmentId)) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Không tìm thấy bài tập.',
    );
  }

  const client = await this.db.connect();

  try {
    await client.query('BEGIN');

    // Khóa bản ghi để chỉ phát thông báo trong lần công bố đầu tiên.
    const { rows } = await client.query<{
      courseId: string;
      type: 'FILE' | 'QUIZ';
      title: string;
      deadlineAt: Date;
      allowLate: boolean;
      publishedAt: Date | null;
    }>(
      `SELECT
         course_id::text AS "courseId",
         type,
         title,
         deadline_at AS "deadlineAt",
         allow_late AS "allowLate",
         published_at AS "publishedAt"
       FROM assignments
       WHERE id = $1
       FOR UPDATE`,
      [assignmentId],
    );

    if (!rows.length) {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'Không tìm thấy bài tập.',
      );
    }

    const assignment = rows[0];

    await this.courses.assertCanManage(
      user,
      assignment.courseId,
    );

    // Không công bố quiz chưa có câu hỏi
    if (assignment.type === 'QUIZ') {
      const questions = await client.query(
        `SELECT 1 FROM quiz_questions
         WHERE assignment_id = $1 LIMIT 1`,
        [assignmentId],
      );

      if (!questions.rowCount) {
        throw new ApiError(
          409,
          'CONFLICT',
          'Bài trắc nghiệm chưa có câu hỏi.',
        );
      }
    }

    if (!assignment.publishedAt) {
      await client.query(
        `UPDATE assignments
         SET published_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [assignmentId],
      );

      const deadlineText = formatDeadline(new Date(assignment.deadlineAt));
      const lateText = assignment.allowLate ? 'Cho phép nộp trễ' : 'Không cho phép nộp trễ';

      await this.notifications.createForCourseStudents(client, {
        courseId: assignment.courseId,
        assignmentId,
        type: 'ASSIGNMENT_PUBLISHED',
        title: `Bài tập mới: ${assignment.title}`,
        message: `Hạn nộp ${deadlineText} · ${lateText}.`,
      });
    }

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }

  return this.getById(user, assignmentId);
}


async update(
  user: AuthUser,
  assignmentId: string,
  dto: UpdateAssignmentDto,
) {
  if (!/^[1-9]\d*$/.test(assignmentId)) {
    throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy bài tập.');
  }

  if (Object.keys(dto).length === 0) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Không có dữ liệu cập nhật.');
  }

  const client = await this.db.connect();

  try {
    await client.query('BEGIN');

    // Khóa bài tập để tránh xung đột với các lần nộp.
    const current = await client.query(
      `SELECT course_id::text AS "courseId", type, max_score AS "maxScore"
       FROM assignments
       WHERE id = $1
       FOR UPDATE`,
      [assignmentId],
    );

    if (!current.rows.length) {
      throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy bài tập.');
    }

    const assignment = current.rows[0];

    await this.courses.assertCanManage(user, assignment.courseId);

    const changesType =
      dto.type !== undefined && dto.type !== assignment.type;

    const changesScore =
      dto.maxScore !== undefined &&
      dto.maxScore !== Number(assignment.maxScore);

    if (changesType || changesScore) {
      const state = await client.query(
        `SELECT
          EXISTS(
            SELECT 1 FROM submissions WHERE assignment_id = $1
          ) AS "hasSubmissions",
          EXISTS(
            SELECT 1 FROM quiz_questions WHERE assignment_id = $1
          ) AS "hasQuestions",
          EXISTS(
            SELECT 1 FROM assignment_attachments WHERE assignment_id = $1
          ) AS "hasAttachments"`,
        [assignmentId],
      );

      const info = state.rows[0];

      if (changesType &&
          (info.hasSubmissions || info.hasQuestions || info.hasAttachments)) {
        throw new ApiError(
          409, 'CONFLICT',
          'Không thể đổi loại bài tập khi đã có bài nộp, câu hỏi hoặc tệp đính kèm.',
        );
      }

      // Giữ nguyên cách tính điểm lịch sử.
      if (changesScore && info.hasSubmissions) {
        throw new ApiError(
          409, 'CONFLICT',
          'Không thể thay đổi điểm tối đa sau khi đã có bài nộp.',
        );
      }
    }

    // Chỉ cập nhật các thuộc tính được gửi lên.
    const sets: string[] = [];
    const values: unknown[] = [assignmentId];

    const add = (column: string, value: unknown) => {
      values.push(value);
      sets.push(`${column} = $${values.length}`);
    };

    if (dto.title !== undefined) {
      const title = dto.title.trim();

      if (!title) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'Tiêu đề không được rỗng.');
      }

      add('title', title);
    }

    if (dto.description !== undefined) {
      add('description', dto.description);
    }

    if (dto.type !== undefined) {
      add('type', dto.type);
    }

    if (dto.deadlineAt !== undefined) {
      add('deadline_at', dto.deadlineAt);
    }

    if (dto.allowLate !== undefined) {
      add('allow_late', dto.allowLate);
    }

    if (dto.maxScore !== undefined) {
      add('max_score', dto.maxScore);
    }

    if (!sets.length) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Không có trường hợp lệ để cập nhật.');
    }

    await client.query(
      `UPDATE assignments
       SET ${sets.join(', ')}
       WHERE id = $1`,
      values,
    );

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }

  return this.getById(user, assignmentId);
}

async remove(
  user: AuthUser,
  assignmentId: string,
): Promise<void> {
  if (!/^[1-9]\d*$/.test(assignmentId)) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Không tìm thấy bài tập.',
    );
  }

  const client = await this.db.connect();
  const orphanPaths: string[] = [];

  try {
    await client.query('BEGIN');

    // Khóa bài tập trong lúc xử lý
    const { rows } = await client.query(
      `SELECT course_id::text AS "courseId"
       FROM assignments
       WHERE id = $1
       FOR UPDATE`,
      [assignmentId],
    );

    if (!rows.length) {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'Không tìm thấy bài tập.',
      );
    }

    // Kiểm tra quyền quản lý môn học
    await this.courses.assertCanManage(
      user,
      rows[0].courseId,
    );

    // Không cho xóa nếu đã có bài nộp
    const submissions = await client.query(
      `SELECT 1
       FROM submissions
       WHERE assignment_id = $1
       LIMIT 1`,
      [assignmentId],
    );

    if (submissions.rowCount) {
      throw new ApiError(
        409,
        'CONFLICT',
        'Không thể xóa bài tập đã có bài nộp.',
      );
    }

    const attachments = await client.query(
      'SELECT file_id FROM assignment_attachments WHERE assignment_id = $1', [assignmentId],
    );

    // Xóa bài tập
    await client.query(
      'DELETE FROM assignments WHERE id = $1',
      [assignmentId],
    );

    for (const attachment of attachments.rows) {
      const orphan = await client.query(
        `DELETE FROM files WHERE id = $1
           AND NOT EXISTS (SELECT 1 FROM materials WHERE file_id = $1)
           AND NOT EXISTS (SELECT 1 FROM assignment_attachments WHERE file_id = $1)
           AND NOT EXISTS (SELECT 1 FROM submissions WHERE file_id = $1)
         RETURNING file_path`, [attachment.file_id],
      );
      if (orphan.rows[0]) orphanPaths.push(orphan.rows[0].file_path);
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
  await Promise.all(orphanPaths.map((path) => removeStoredFile(path).catch(() => undefined)));
}


async addAttachment(
  user: AuthUser,
  assignmentId: string,
  file?: Express.Multer.File,
) {
  try {
    if (!file) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Vui lòng chọn file đề bài.',
      );
    }

    if (!/^[1-9]\d*$/.test(assignmentId)) {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'Không tìm thấy bài tập.',
      );
    }

    const client = await this.db.connect();

    try {
      await client.query('BEGIN');

      const assignment = await client.query(
        `SELECT course_id::text AS "courseId"
         FROM assignments
         WHERE id = $1
         FOR UPDATE`,
        [assignmentId],
      );

      if (!assignment.rows.length) {
        throw new ApiError(
          404,
          'NOT_FOUND',
          'Không tìm thấy bài tập.',
        );
      }

      await this.courses.assertCanManage(
        user,
        assignment.rows[0].courseId,
      );

      const originalName = file.originalname;

      const savedFile = await client.query(
        `INSERT INTO files (
          original_name,
          file_path,
          mime_type,
          size_bytes,
          uploaded_by
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING
          id::text AS id,
          original_name AS "originalName",
          mime_type AS "mimeType",
          size_bytes::text AS "sizeBytes",
          created_at AS "createdAt"`,
        [
          originalName,
          file.path,
          file.mimetype,
          file.size,
          user.id,
        ],
      );

      const fileInfo = savedFile.rows[0];

      await client.query(
        `INSERT INTO assignment_attachments (
          assignment_id,
          file_id
        ) VALUES ($1, $2)`,
        [assignmentId, fileInfo.id],
      );

      await client.query('COMMIT');

      return {
        ...fileInfo,
        sizeBytes: Number(fileInfo.sizeBytes),
        downloadUrl:
        `/api/v1/assignments/${assignmentId}/attachments/${fileInfo.id}/download`,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    // Nếu lưu database thất bại, dọn file đã upload
    if (file?.path) {
      await removeStoredFile(file.path).catch(() => undefined);
    }

    throw error;
  }
}


async getAttachmentDownload(
  user: AuthUser,
  assignmentId: string,
  fileId: string,
) {
  // 1. Kiểm tra ID
  if (
    !/^[1-9]\d*$/.test(assignmentId) ||
    !/^[1-9]\d*$/.test(fileId)
  ) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Không tìm thấy file.',
    );
  }

  // 2. Tìm file và kiểm tra quyền truy cập
  const { rows } = await this.db.query(
    `
    SELECT
      f.file_path AS path,
      f.original_name AS name

    FROM assignment_attachments aa

    JOIN assignments a
      ON a.id = aa.assignment_id

    JOIN files f
      ON f.id = aa.file_id

    WHERE a.id = $1
      AND f.id = $2
      AND (
        $3::text = 'ADMIN'

        OR EXISTS (
          SELECT 1
          FROM course_members cm
          WHERE cm.course_id = a.course_id
            AND cm.user_id = $4
            AND cm.member_role::text = $3::text
            AND (
              $3::text = 'LECTURER'
              OR (
                $3::text = 'STUDENT'
                AND a.published_at IS NOT NULL
              )
            )
        )
      )
    LIMIT 1
    `,
    [assignmentId, fileId, user.role, user.id],
  );

  if (!rows.length) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Không tìm thấy file hoặc bạn không có quyền tải.',
    );
  }

  return {
    path: rows[0].path as string,
    name: rows[0].name as string,
  };
}


async removeAttachment(
  user: AuthUser,
  assignmentId: string,
  fileId: string,
): Promise<void> {
  // Kiểm tra ID
  if (
    !/^[1-9]\d*$/.test(assignmentId) ||
    !/^[1-9]\d*$/.test(fileId)
  ) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Không tìm thấy file đính kèm.',
    );
  }

  const client = await this.db.connect();
  let orphanPath: string | undefined;

  try {
    await client.query('BEGIN');

    // Khóa bài tập
    const assignment = await client.query(
      `SELECT course_id::text AS "courseId"
       FROM assignments
       WHERE id = $1
       FOR UPDATE`,
      [assignmentId],
    );

    if (!assignment.rows.length) {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'Không tìm thấy bài tập.',
      );
    }

    // Chỉ giảng viên quản lý môn hoặc ADMIN
    await this.courses.assertCanManage(
      user,
      assignment.rows[0].courseId,
    );

    // Gỡ liên kết file khỏi bài tập
    const result = await client.query(
      `DELETE FROM assignment_attachments
       WHERE assignment_id = $1
         AND file_id = $2
       RETURNING file_id`,
      [assignmentId, fileId],
    );

    if (!result.rowCount) {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'File không thuộc bài tập này.',
      );
    }

    const orphan = await client.query(
      `DELETE FROM files WHERE id = $1
         AND NOT EXISTS (SELECT 1 FROM materials WHERE file_id = $1)
         AND NOT EXISTS (SELECT 1 FROM assignment_attachments WHERE file_id = $1)
         AND NOT EXISTS (SELECT 1 FROM submissions WHERE file_id = $1)
       RETURNING file_path`,
      [fileId],
    );
    orphanPath = orphan.rows[0]?.file_path;
    await client.query('COMMIT');

  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
  if (orphanPath) await removeStoredFile(orphanPath).catch(() => undefined);
}

async create(
    user: AuthUser,
    courseId: string,
    dto: CreateAssignmentDto,
  ) {
    await this.courses.assertCanManage(user, courseId);

    const title = dto.title.trim();

    if (!title) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Tiêu đề bài tập không được để trống.',
      );
    }

    const course = await this.db.query(
      'SELECT id FROM courses WHERE id = $1',
      [courseId],
    );

    if (!course.rowCount) {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'Không tìm thấy môn học.',
      );
    }

    const result = await this.db.query(
      `
      INSERT INTO assignments (
        course_id,
        title,
        description,
        type,
        deadline_at,
        allow_late,
        max_score
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING
        id::text AS id,
        course_id::text AS "courseId",
        title,
        description,
        type,
        deadline_at AS "deadlineAt",
        allow_late AS "allowLate",
        max_score::float8 AS "maxScore",
        published_at AS "publishedAt"
      `,
      [
        courseId,
        title,
        dto.description ?? null,
        dto.type,
        dto.deadlineAt,
        dto.allowLate ?? false,
        dto.maxScore ?? 10,
      ],
    );

    return result.rows[0];
  }
}
