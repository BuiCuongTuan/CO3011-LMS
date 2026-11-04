
import { FileInterceptor } from '@nestjs/platform-express';
import { randomUUID } from 'crypto';
import { mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname, resolve } from 'path';
import { ApiError } from './api-error';

const UPLOAD_DIR = resolve(process.env.UPLOAD_DIR || 'uploads');

const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.docx',
  '.pptx',
  '.zip',
]);

export const LmsFileUploadInterceptor = FileInterceptor('file', {
  limits: {
    fileSize: 10 * 1024 * 1024,
  },

  fileFilter: (_req, file, callback) => {
    const ext = extname(file.originalname).toLowerCase();

    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return callback(
        new ApiError(
          400,
          'VALIDATION_ERROR',
          'Chỉ hỗ trợ PDF, DOCX, PPTX và ZIP.',
        ),
        false,
      );
    }

    callback(null, true);
  },

  storage: diskStorage({
    destination: (_req, _file, callback) => {
      mkdirSync(UPLOAD_DIR, { recursive: true });
      callback(null, UPLOAD_DIR);
    },

    filename: (_req, file, callback) => {
      const ext = extname(file.originalname).toLowerCase();
      callback(null, `${randomUUID()}${ext}`);
    },
  }),
});
