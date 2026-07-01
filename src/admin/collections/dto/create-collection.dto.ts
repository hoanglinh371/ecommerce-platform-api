import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class CreateCollectionDto {
  @ApiProperty({ example: 'Summer Collection' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'summer-collection' })
  @IsString()
  handle: string;

  @ApiPropertyOptional({ example: 'Hot picks for summer 2026' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'https://example.com/thumb.jpg' })
  @IsOptional()
  @IsString()
  thumbnail?: string;
}
