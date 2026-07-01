import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Electronics' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'electronics' })
  @IsString()
  handle: string;

  @ApiPropertyOptional({ example: 'parent-category-id' })
  @IsOptional()
  @IsString()
  parentId?: string;
}
