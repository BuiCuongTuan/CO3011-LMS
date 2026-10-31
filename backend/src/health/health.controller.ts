import { Controller, Get, Inject } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { ApiError } from '../common/api-error';

@Controller('health')
export class HealthController {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}

  @Get()
  async getHealth() {
    try {
      await this.db.query('SELECT 1');
      return { status: 'ok', db: 'connected', timestamp: new Date().toISOString() };
    } catch {
      throw new ApiError(503, 'SERVICE_UNAVAILABLE', 'Cơ sở dữ liệu tạm thời không phản hồi.');
    }
  }
}
