import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private readonly pool = new Pool({
    connectionString: process.env.DATABASE_URL ||
      'postgresql://lms_user:lms_password@localhost:5432/lms_db',
    max: 5,
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 30000,
    ...(process.env.DATABASE_SSL === 'true' ? {
      ssl: {
        rejectUnauthorized: true,
        ...(process.env.DATABASE_SSL_CA ? { ca: process.env.DATABASE_SSL_CA.replace(/\\n/g, '\n') } : {}),
      },
    } : {}),
  });

  constructor() {
    this.pool.on('error', (error) => this.logger.error('PostgreSQL pool error', error));
  }

  query<T extends QueryResultRow = QueryResultRow>(sql: string, params?: unknown[]): Promise<QueryResult<T>> {
    return this.pool.query<T>(sql, params);
  }

  connect(): Promise<PoolClient> {
    return this.pool.connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}
