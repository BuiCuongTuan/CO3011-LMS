import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize, IsArray, IsBoolean, IsNotEmpty, IsNumber, IsObject, IsString, Max, Min,
  Validate, ValidateNested, ValidatorConstraint, ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'oneCorrectOption', async: false })
class OneCorrectOption implements ValidatorConstraintInterface {
  validate(options: unknown): boolean {
    return Array.isArray(options) && options.filter((option) => option?.isCorrect === true).length === 1;
  }

  defaultMessage(): string {
    return 'Mỗi câu hỏi phải có đúng một đáp án đúng.';
  }
}

export class QuizOptionInputDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @IsNotEmpty()
  content!: string;

  @IsBoolean()
  isCorrect!: boolean;
}

export class QuizQuestionInputDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @IsNotEmpty()
  content!: string;

  @IsNumber({ allowNaN: false, allowInfinity: false, maxDecimalPlaces: 2 })
  @Min(0.1)
  @Max(999.99)
  points!: number;

  @IsArray()
  @ArrayMinSize(2)
  @IsObject({ each: true })
  @Validate(OneCorrectOption)
  @ValidateNested({ each: true })
  @Type(() => QuizOptionInputDto)
  options!: QuizOptionInputDto[];
}

export class ReplaceQuizQuestionsDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => QuizQuestionInputDto)
  questions!: QuizQuestionInputDto[];
}
