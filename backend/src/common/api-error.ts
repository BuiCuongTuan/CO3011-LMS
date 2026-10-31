import { HttpException } from '@nestjs/common';

export type ErrorDetail = { field: string; message: string };

export class ApiError extends HttpException {
  constructor(
    status: number,
    public readonly code: string,
    message: string,
    public readonly details?: ErrorDetail[],
  ) {
    super(message, status);
  }
}
