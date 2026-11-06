import { Transform, Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsEmail, IsIn, IsInt, IsString, Max, MaxLength, Min, MinLength, ValidateIf, ValidateNested } from 'class-validator';

const optional = (_: unknown, value: unknown) => value !== undefined;
const trim = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;
export class CreateUserDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail() @MaxLength(255) email!: string;
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(255) fullName!: string;
  @IsIn(['ADMIN', 'LECTURER', 'STUDENT']) role!: 'ADMIN' | 'LECTURER' | 'STUDENT';
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(50) studentCode?: string | null;
}
export class UpdateUserDto {
  @ValidateIf(optional) @Transform(trim) @IsString() @MinLength(1) @MaxLength(255) fullName?: string;
  @ValidateIf(optional) @IsIn(['ADMIN', 'LECTURER', 'STUDENT']) role?: CreateUserDto['role'];
  @ValidateIf(optional) @IsIn(['ACTIVE', 'INVITED', 'DISABLED']) status?: 'ACTIVE' | 'INVITED' | 'DISABLED';
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(50) studentCode?: string | null;
}
export class ImportUsersDto {
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(500) @ValidateNested({ each: true }) @Type(() => CreateUserDto)
  users!: CreateUserDto[];
}
export class ListUsersDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(1000000) page = 1;
  @Type(() => Number) @IsInt() @Min(1) @Max(100) pageSize = 20;
  @ValidateIf(optional) @IsIn(['ADMIN', 'LECTURER', 'STUDENT']) role?: CreateUserDto['role'];
  @ValidateIf(optional) @IsIn(['ACTIVE', 'INVITED', 'DISABLED']) status?: UpdateUserDto['status'];
  @ValidateIf(optional) @IsString() @MaxLength(255) search?: string;
}
