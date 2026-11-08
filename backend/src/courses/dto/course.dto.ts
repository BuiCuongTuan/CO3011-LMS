import { Transform, Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsEmail, IsOptional, IsString, MaxLength, MinLength, ValidateNested } from 'class-validator';

export class CreateCourseDto {
  @IsString() @MinLength(1) @MaxLength(50) code!: string;
  @IsString() @MinLength(1) @MaxLength(255) name!: string;
  @IsString() @MinLength(1) @MaxLength(50) semester!: string;
  @IsOptional() @IsString() description?: string;
}

export class UpdateCourseDto {
  @IsOptional() @IsString() @MinLength(1) @MaxLength(255) name?: string;
  @IsOptional() @IsString() @MinLength(1) @MaxLength(50) semester?: string;
  @IsOptional() @IsString() description?: string;
}

const trim = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;

export class ImportLecturerDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail() @MaxLength(255) email!: string;
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(255) fullName!: string;
}

export class ImportStudentDto extends ImportLecturerDto {
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(50) studentCode!: string;
}

export class ImportClassDto {
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(50) code!: string;
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(20) @ArrayUnique((person: ImportLecturerDto) => person?.email)
  @ValidateNested({ each: true }) @Type(() => ImportLecturerDto) lecturers!: ImportLecturerDto[];
  @IsArray() @ArrayMaxSize(500) @ArrayUnique((person: ImportStudentDto) => person?.email)
  @ValidateNested({ each: true }) @Type(() => ImportStudentDto) students!: ImportStudentDto[];
}

export class ImportCourseDto {
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(50) code!: string;
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(255) name!: string;
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(50) semester!: string;
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(50) @ArrayUnique((item: ImportClassDto) => item?.code)
  @ValidateNested({ each: true }) @Type(() => ImportClassDto) classes!: ImportClassDto[];
}

export class ImportCoursesDto {
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(20)
  @ArrayUnique((item: ImportCourseDto) => JSON.stringify([item?.code, item?.semester]))
  @ValidateNested({ each: true }) @Type(() => ImportCourseDto) courses!: ImportCourseDto[];
}
