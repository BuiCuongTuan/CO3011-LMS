import {
  Body, Controller, Delete, Get, Inject, Param, Patch, Post, Query, Req, Res,
  UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { randomUUID } from 'crypto';
import { existsSync, mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname, resolve } from 'path';
import { ApiError } from '../common/api-error';
import { AuthGuard } from '../auth/auth.guard';
import { AuthenticatedRequest, AuthUser } from '../auth/auth.types';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { CreateMaterialDto, UpdateMaterialDto } from './dto/material.dto';
import { MaterialsService, UploadedFile as UploadedFileType } from './materials.service';

export const UPLOAD_DIR = resolve(process.env.UPLOAD_DIR || 'uploads');
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const ALLOWED_EXT = new Set([
  '.pdf', '.ppt', '.pptx', '.doc', '.docx', '.xls', '.xlsx', '.mp4', '.zip', '.png', '.jpg', '.jpeg',
]);

const uploadInterceptor = FileInterceptor('file', {
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    const ext = extname(file.originalname).toLowerCase();
    if (ALLOWED_EXT.has(ext)) return cb(null, true);
    cb(new ApiError(400, 'VALIDATION_ERROR', `Định dạng ${ext || 'không xác định'} không được hỗ trợ. Cho phép: ${[...ALLOWED_EXT].join(', ')}.`), false);
  },
  storage: diskStorage({
    destination: (_req, _file, cb) => {
      mkdirSync(UPLOAD_DIR, { recursive: true });
      cb(null, UPLOAD_DIR);
    },
    filename: (_req, file, cb) => cb(null, `${randomUUID()}${extname(file.originalname)}`),
  }),
});

@Controller()
@UseGuards(AuthGuard, RolesGuard)
export class MaterialsController {
  constructor(@Inject(MaterialsService) private readonly materials: MaterialsService) {}

  @Get('courses/:courseId/materials')
  list(@Req() req: AuthenticatedRequest, @Param('courseId') courseId: string) {
    return this.materials.list(req.user as AuthUser, courseId);
  }

  @Post('courses/:courseId/materials')
  @Roles('ADMIN', 'LECTURER')
  @UseInterceptors(uploadInterceptor)
  create(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string,
    @Body() dto: CreateMaterialDto,
    @UploadedFile() file?: UploadedFileType,
  ) {
    return this.materials.create(req.user as AuthUser, courseId, dto.title, dto.chapter, file);
  }

  @Patch('materials/:materialId')
  @Roles('ADMIN', 'LECTURER')
  update(@Req() req: AuthenticatedRequest, @Param('materialId') id: string, @Body() dto: UpdateMaterialDto) {
    return this.materials.update(req.user as AuthUser, id, dto);
  }

  @Delete('materials/:materialId')
  @Roles('ADMIN', 'LECTURER')
  remove(@Req() req: AuthenticatedRequest, @Param('materialId') id: string) {
    return this.materials.remove(req.user as AuthUser, id);
  }

  @Get('files/:fileId/download')
  async download(
    @Req() req: AuthenticatedRequest,
    @Param('fileId') fileId: string,
    @Res() res: Response,
    @Query('inline') inline?: string,
  ) {
    const { path, name } = await this.materials.getDownload(req.user as AuthUser, fileId);
    if (!existsSync(path)) throw new ApiError(404, 'NOT_FOUND', 'Tệp không còn trên máy chủ.');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (inline === '1') {
      // Chỉ cho xem trực tiếp PDF; các loại khác (html, svg...) có thể chạy script nên bắt buộc tải về
      if (extname(name).toLowerCase() !== '.pdf') {
        throw new ApiError(400, 'VALIDATION_ERROR', 'Chỉ hỗ trợ xem trực tiếp file PDF.');
      }
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(name)}`);
      res.sendFile(path);
      return;
    }
    res.download(path, name);
  }
}
