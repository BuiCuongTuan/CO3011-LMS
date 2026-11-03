
import {
  IsBoolean,
  IsIn,
  IsISO8601,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateAssignmentDto {
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsIn(['FILE', 'QUIZ'])
  type!: 'FILE' | 'QUIZ';

  @IsISO8601()
  deadlineAt!: string;

  @IsOptional()
  @IsBoolean()
  allowLate?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  maxScore?: number;
}
