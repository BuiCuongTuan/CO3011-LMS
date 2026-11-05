import { Injectable, PipeTransform } from '@nestjs/common';
import { ApiError } from './api-error';

@Injectable()
export class IdPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const id = Number(value);
    if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(id)) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'ID phải là số nguyên dương.');
    }
    return id;
  }
}
