import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateMaterialDto {
  @IsString() @MinLength(1) @MaxLength(255) title!: string;
  @IsOptional() @IsString() @MaxLength(100) chapter?: string; // nhóm/chương, bỏ trống = "Khác"
  @IsOptional() @IsString() kind?: string; // bỏ qua: loại tài liệu được suy ra từ file
}

export class UpdateMaterialDto {
  @IsOptional() @IsString() @MinLength(1) @MaxLength(255) title?: string;
  @IsOptional() @IsString() @MaxLength(100) chapter?: string;
}
