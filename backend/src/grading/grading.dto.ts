import { IsNumber, IsString, Max, MaxLength, Min, ValidateIf } from 'class-validator';

export class GradeSubmissionDto {
  @IsNumber({ allowNaN: false, allowInfinity: false, maxDecimalPlaces: 2 }) @Min(0) @Max(100)
  score!: number;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsString() @MaxLength(10000)
  feedback?: string | null;
}
