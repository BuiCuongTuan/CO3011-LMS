import { Inject, Injectable } from '@nestjs/common';
import { unlink } from 'fs/promises';
import { extname } from 'path';
import { ApiError } from '../common/api-error';
import { AuthUser } from '../auth/auth.types';
import { CoursesService } from '../courses/courses.service';
import { DatabaseService } from '../database/database.service';

export interface UploadedFile {
  originalname: string;
  mimetype: string;
  size: number;
  path: string;
}

const MATERIAL_SELECT = `
  SELECT m.id::text, m.course_id::text AS "courseId", m.title, m.chapter, m.created_at AS "createdAt",
    f.id::text AS "fileId", f.original_name, f.mime_type, f.size_bytes, f.created_at AS file_created
  FROM materials m JOIN files f ON f.id = m.file_id`;

function kindOf(name: string, mime: string): string {
  const ext = extname(name).toLowerCase();
  if (ext === '.pdf') return 'pdf';
  if (['.ppt', '.pptx'].includes(ext)) return 'slide';
  if (mime.startsWith('video/')) return 'video';
  return 'doc';
}

function toItem(r: any) {
  return {
    id: r.id,
    courseId: r.courseId,
    title: r.title,
    chapter: r.chapter,
    kind: kindOf(r.original_name, r.mime_type),
    fileId: r.fileId,
    file: {
      id: r.fileId,
      originalName: r.original_name,
      mimeType: r.mime_type,
      sizeBytes: Number(r.size_bytes),
      uploadedAt: r.file_created,
    },
    createdAt: r.createdAt,
  };
}

@Injectable()
export class MaterialsService {
  constructor(
    @Inject(DatabaseService) private readonly db: DatabaseService,
    @Inject(CoursesService) private readonly courses: CoursesService,
  ) {}

  async list(user: AuthUser, courseId: string) {
    await this.courses.assertAccess(user, courseId);
    const { rows } = await this.db.query(`${MATERIAL_SELECT} WHERE m.course_id = $1 ORDER BY m.created_at DESC`, [courseId]);
    return rows.map(toItem);
  }

  async create(user: AuthUser, courseId: string, title: string, chapter: string | undefined, file?: UploadedFile) {
    try {
      await this.courses.assertCanManage(user, courseId);
      if (!file) throw new ApiError(400, 'VALIDATION_ERROR', 'Vui lòng đính kèm file tài liệu.');
      const exists = await this.db.query('SELECT 1 FROM courses WHERE id = $1', [courseId]);
      if (!exists.rowCount) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy môn học.');

      const client = await this.db.connect();
      try {
        await client.query('BEGIN');
        const f = await client.query(
          `INSERT INTO files (original_name, file_path, mime_type, size_bytes, uploaded_by)
           VALUES ($1, $2, $3, $4, $5) RETURNING id`,
          [Buffer.from(file.originalname, 'latin1').toString('utf8'), file.path, file.mimetype, file.size, user.id],
        );
        const m = await client.query(
          'INSERT INTO materials (course_id, file_id, title, chapter) VALUES ($1, $2, $3, $4) RETURNING id::text',
          [courseId, f.rows[0].id, title, chapter?.trim() || null],
        );
        await client.query('COMMIT');
        return this.getOne(m.rows[0].id);
      } catch (e) {
        await client.query('ROLLBACK');
        throw e;
      } finally {
        client.release();
      }
    } catch (e) {
      if (file) await unlink(file.path).catch(() => undefined); // dọn file mồ côi
      throw e;
    }
  }

  async update(user: AuthUser, materialId: string, dto: { title?: string; chapter?: string }) {
    const current = await this.getOne(materialId);
    await this.courses.assertCanManage(user, current.courseId);
    await this.db.query(
      `UPDATE materials SET title = COALESCE($2, title),
         chapter = CASE WHEN $3::boolean THEN NULLIF(TRIM($4), '') ELSE chapter END WHERE id = $1`,
      [materialId, dto.title ?? null, dto.chapter !== undefined, dto.chapter ?? null], // chapter rỗng = bỏ khỏi nhóm
    );
    return this.getOne(materialId);
  }

  async remove(user: AuthUser, materialId: string) {
    const current = await this.getOne(materialId);
    await this.courses.assertCanManage(user, current.courseId);
    const { rows } = await this.db.query(
      'DELETE FROM files WHERE id = $1 RETURNING file_path', // materials xóa theo ON DELETE CASCADE
      [current.fileId],
    );
    if (rows[0]) await unlink(rows[0].file_path).catch(() => undefined);
    return { message: 'Đã xóa tài liệu.' };
  }

  /** Trả về đường dẫn + tên gốc của file sau khi kiểm tra quyền truy cập môn học. */
  async getDownload(user: AuthUser, fileId: string) {
    if (!/^\d+$/.test(fileId)) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy tệp.');
    const { rows } = await this.db.query(
      `SELECT f.file_path, f.original_name, m.course_id::text AS "courseId"
       FROM files f JOIN materials m ON m.file_id = f.id WHERE f.id = $1`,
      [fileId],
    );
    if (!rows.length) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy tệp.');
    await this.courses.assertAccess(user, rows[0].courseId);
    return { path: rows[0].file_path as string, name: rows[0].original_name as string };
  }

  private async getOne(materialId: string) {
    if (!/^\d+$/.test(materialId)) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy tài liệu.');
    const { rows } = await this.db.query(`${MATERIAL_SELECT} WHERE m.id = $1`, [materialId]);
    if (!rows.length) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy tài liệu.');
    return toItem(rows[0]);
  }
}
