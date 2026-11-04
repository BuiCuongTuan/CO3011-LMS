
import { FileInterceptor } from '@nestjs/platform-express';
import { randomUUID } from 'crypto';
import { mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname, resolve } from 'path';
import { ApiError } from './api-error';

const UPLOAD_DIR = resolve(process.env.UPLOAD_DIR || 'uploads');


function normalizeFilename(name: string): string {
  // Tên đã chứa ký tự Unicode ngoài Latin-1:
  // không chuyển đổi để tránh làm hỏng tên đúng.
  if (/[^\u0000-\u00FF]/u.test(name)) {
    return name;
  }

  const bytes = Buffer.from(name, 'latin1');
  const decoded = bytes.toString('utf8');

  // Chỉ chấp nhận nếu các byte thực sự là UTF-8 hợp lệ.
  if (
    decoded.includes('\uFFFD') ||
    !Buffer.from(decoded, 'utf8').equals(bytes)
  ) {
    return name;
  }

  return decoded;
}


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
    file.originalname = normalizeFilename(file.originalname);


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
