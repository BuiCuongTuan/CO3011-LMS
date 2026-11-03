
import { Inject, Injectable } from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { ApiError } from '../common/api-error';
import { CoursesService } from '../courses/courses.service';
import { DatabaseService } from '../database/database.service';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { UpdateAssignmentDto } from './dto/update-assignment.dto';

@Injectable()
export class AssignmentsService {
  constructor(
    @Inject(DatabaseService)
    private readonly db: DatabaseService,

    @Inject(CoursesService)
    private readonly courses: CoursesService,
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
      WHERE s.assignment_id = a.id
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
                '/api/v1/files/' || f.id::text || '/download',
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

  // Tìm bài tập
  const { rows } = await this.db.query(
    `SELECT course_id::text AS "courseId", type
     FROM assignments
     WHERE id = $1`,
    [assignmentId],
  );

  if (!rows.length) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Không tìm thấy bài tập.',
    );
  }

  // Kiểm tra quyền giảng viên
  await this.courses.assertCanManage(
    user,
    rows[0].courseId,
  );

  // Không công bố quiz chưa có câu hỏi
  if (rows[0].type === 'QUIZ') {
    const questions = await this.db.query(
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

  // Công bố bài tập, giữ nguyên thời điểm nếu đã công bố
  await this.db.query(
    `UPDATE assignments
     SET published_at = COALESCE(
       published_at, CURRENT_TIMESTAMP
     )
     WHERE id = $1`,
    [assignmentId],
  );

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

    // Xóa bài tập
    await client.query(
      'DELETE FROM assignments WHERE id = $1',
      [assignmentId],
    );

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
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
