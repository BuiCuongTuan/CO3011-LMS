
import { Inject, Injectable } from '@nestjs/common';
import { removeStoredFile } from '../storage/file-storage';

import { AuthUser } from '../auth/auth.types';
import { ApiError } from '../common/api-error';
import { DatabaseService } from '../database/database.service';
import { QuizAssignmentIdPipe } from '../quiz/quiz-assignment-id.pipe';
import { QuizService } from '../quiz/quiz.service';

@Injectable()
export class SubmissionsService {
  private readonly quizIdPipe = new QuizAssignmentIdPipe();

  constructor(
    @Inject(DatabaseService)
    private readonly db: DatabaseService,
    @Inject(QuizService)
    private readonly quiz: QuizService,
  ) {}

  async submitFile(
    user: AuthUser,
    assignmentId: string,
    file?: Express.Multer.File,
    note?: string,
    requestId?: string,
  ) {
    let commitAttempted = false;
    try {
      if (!file) {
        throw new ApiError(
          400, 'VALIDATION_ERROR', 'Vui lòng chọn file.',
        );
      }

      if (!/^[1-9]\d*$/.test(assignmentId)) {
        throw new ApiError(
          404, 'NOT_FOUND', 'Không tìm thấy bài tập.',
        );
      }

      if (note !== undefined && typeof note !== 'string') {
        throw new ApiError(
          400, 'VALIDATION_ERROR', 'Ghi chú không hợp lệ.',
        );
      }

      if (note && note.length > 2000) {
        throw new ApiError(
          400, 'VALIDATION_ERROR', 'Ghi chú quá dài.',
        );
      }

      if (requestId !== undefined && (typeof requestId !== 'string' ||
          !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestId))) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'Mã yêu cầu nộp bài không hợp lệ.');
      }

      const client = await this.db.connect();
      let discard = false;

      try {
        await client.query('BEGIN');

        // Khóa bài tập để đồng bộ các lần nộp
        const result = await client.query(
          `SELECT *
           FROM assignments
           WHERE id = $1
           FOR UPDATE`,
          [assignmentId],
        );

        const assignment = result.rows[0];

        if (!assignment) {
          throw new ApiError(
            404, 'NOT_FOUND', 'Không tìm thấy bài tập.',
          );
        }

        if (!assignment.published_at) {
          throw new ApiError(
            404, 'NOT_FOUND', 'Bài tập chưa công bố.',
          );
        }

        if (assignment.type !== 'FILE') {
          throw new ApiError(
            409, 'CONFLICT', 'Bài tập không thuộc loại FILE.',
          );
        }

        // Chỉ sinh viên thuộc môn mới được nộp
        const membership = await client.query(
          `SELECT 1
           FROM course_members
           WHERE course_id = $1
             AND user_id = $2
             AND member_role = 'STUDENT'`,
          [assignment.course_id, user.id],
        );

        if (!membership.rowCount) {
          throw new ApiError(
            404, 'NOT_FOUND', 'Không tìm thấy bài tập.',
          );
        }

        // Serialize retries with ordinary submissions. A retry returns the original
        // attempt even if its deadline has passed since the first request committed.
        if (requestId) {
          const previous = await client.query(
            `SELECT s.id::text AS id, s.assignment_id::text AS "assignmentId",
               s.student_id::text AS "studentId", s.attempt_no AS "attemptNo",
               s.status, s.is_late AS "isLate", s.submitted_at AS "submittedAt",
               s.request_id AS "requestId", s.note, s.score::float8 AS score,
               s.feedback, s.graded_by::text AS "gradedBy", s.graded_at AS "gradedAt",
               CASE WHEN f.id IS NOT NULL THEN json_build_object(
                 'id', f.id::text, 'originalName', f.original_name,
                 'mimeType', f.mime_type, 'sizeBytes', f.size_bytes
               ) ELSE NULL END AS file
             FROM submissions s LEFT JOIN files f ON f.id = s.file_id
             WHERE s.assignment_id = $1 AND s.student_id = $2 AND s.request_id = $3`,
            [assignmentId, user.id, requestId],
          );
          if (previous.rows.length) {
            await client.query('COMMIT');
            await removeStoredFile(file.path).catch(() => undefined);
            return previous.rows[0];
          }
        }

        // Lấy thời gian từ database sau khi khóa
        const clock = await client.query(
          'SELECT clock_timestamp() AS now',
        );

        const submittedAt = clock.rows[0].now as Date;

        const isLate =
          submittedAt.getTime() >
          new Date(assignment.deadline_at).getTime();

        if (isLate && !assignment.allow_late) {
          throw new ApiError(
            409, 'CONFLICT', 'Bài tập đã quá hạn nộp.',
          );
        }

        // Tính số lần nộp tiếp theo
        const attempt = await client.query(
          `SELECT COALESCE(MAX(attempt_no), 0) + 1
             AS "nextAttempt"
           FROM submissions
           WHERE assignment_id = $1
             AND student_id = $2`,
          [assignmentId, user.id],
        );

        const attemptNo = Number(
          attempt.rows[0].nextAttempt,
        );

        // Lưu metadata file
        const savedFile = await client.query(
          `INSERT INTO files
             (original_name, file_path, mime_type,
              size_bytes, uploaded_by)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id::text AS id`,
          [
            file.originalname,
            file.path,
            file.mimetype,
            file.size,
            user.id,
          ],
        );

        const fileId = savedFile.rows[0].id;

        // Lưu một lần nộp mới, không ghi đè lần cũ
        const saved = await client.query(
          `INSERT INTO submissions
             (assignment_id, student_id, attempt_no,
              status, is_late, file_id, note,
              submitted_at, request_id)
           VALUES ($1, $2, $3, 'SUBMITTED',
                   $4, $5, $6, $7, $8)
           RETURNING
             id::text AS id,
             assignment_id::text AS "assignmentId",
             student_id::text AS "studentId",
             attempt_no AS "attemptNo",
             status,
             is_late AS "isLate",
             submitted_at AS "submittedAt",
             request_id AS "requestId",
             note`,
          [
            assignmentId,
            user.id,
            attemptNo,
            isLate,
            fileId,
            note?.trim() || null,
            submittedAt,
            requestId ?? null,
          ],
        );

        // If the connection drops during COMMIT, the outcome is unknown. Keep
        // the original file so an idempotent retry can still download it.
        commitAttempted = true;
        await client.query('COMMIT');

        return {
          ...saved.rows[0],
          file: {
            id: fileId,
            originalName: file.originalname,
            mimeType: file.mimetype,
            sizeBytes: file.size,
          },
          score: null,
          feedback: null,
          gradedBy: null,
          gradedAt: null,
        };
      } catch (error) {
        try { await client.query('ROLLBACK'); } catch { discard = true; }
        throw error;
      } finally {
        client.release(discard);
      }
    } catch (error) {
      // Không giữ file tải lên nếu nghiệp vụ thất bại
      if (file?.path && !commitAttempted) {
        await removeStoredFile(file.path).catch(() => undefined);
      }

      throw error;
    }
  }

async listMySubmissions(
  user: AuthUser,
  assignmentId: string,
) {
  if (!/^[1-9]\d*$/.test(assignmentId)) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Không tìm thấy bài tập.',
    );
  }

  // Kiểm tra quyền truy cập bài tập
  const assignment = await this.db.query(
    `
    SELECT a.id, a.type
    FROM assignments a
    JOIN course_members cm
      ON cm.course_id = a.course_id
    WHERE a.id = $1
      AND a.published_at IS NOT NULL
      AND cm.user_id = $2
      AND cm.member_role = 'STUDENT'
    `,
    [assignmentId, user.id],
  );

  if (!assignment.rows.length) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Không tìm thấy bài tập.',
    );
  }

  if (assignment.rows[0].type === 'QUIZ') {
    const id = this.quizIdPipe.transform(assignmentId);
    return this.quiz.listMySubmissions(Number(id), user);
  }

  const { rows } = await this.db.query(
    `
    SELECT
      s.id::text AS id,
      s.assignment_id::text AS "assignmentId",
      s.student_id::text AS "studentId",
      s.attempt_no AS "attemptNo",
      s.status,
      s.is_late AS "isLate",
      s.submitted_at AS "submittedAt",
      s.request_id AS "requestId",
      s.note,
      s.score::float8 AS score,
      s.feedback,
      s.graded_by::text AS "gradedBy",
      s.graded_at AS "gradedAt",

      CASE
        WHEN f.id IS NOT NULL THEN
          json_build_object(
            'id', f.id::text,
            'originalName', f.original_name,
            'mimeType', f.mime_type,
            'sizeBytes', f.size_bytes
          )
        ELSE NULL
      END AS file

    FROM submissions s
    LEFT JOIN files f
      ON f.id = s.file_id

    WHERE s.assignment_id = $1
      AND s.student_id = $2

    ORDER BY s.attempt_no DESC
    `,
    [assignmentId, user.id],
  );

  return { items: rows };
}

}
