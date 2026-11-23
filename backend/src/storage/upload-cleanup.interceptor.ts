import { CallHandler, ExecutionContext, Inject, Injectable, NestInterceptor } from '@nestjs/common';
import { catchError } from 'rxjs';
import { DatabaseService } from '../database/database.service';
import { removeStoredFile } from './file-storage';

/** DTO validation can fail after Multer but before a service has a chance to clean up. */
@Injectable()
export class UploadCleanupInterceptor implements NestInterceptor {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const req = context.switchToHttp().getRequest<{ file?: Express.Multer.File }>();
    return next.handle().pipe(catchError(async (error: unknown) => {
      if (req.file?.path) {
        try {
          const saved = await this.db.query('SELECT 1 FROM files WHERE file_path = $1 LIMIT 1', [req.file.path]);
          // Never remove an object whose metadata was already committed.
          if (!saved.rows.length) await removeStoredFile(req.file.path);
        } catch { /* Preserve the original error if cleanup/storage/DB is unavailable. */ }
      }
      throw error;
    }));
  }
}
