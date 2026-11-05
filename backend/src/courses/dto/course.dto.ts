import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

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

export class AddMemberDto {
  @IsEmail() userEmail!: string;
  @IsIn(['LECTURER', 'STUDENT']) role!: 'LECTURER' | 'STUDENT';
}
