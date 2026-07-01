import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsInt,
  IsBoolean,
  IsOptional,
  IsEnum,
  IsDateString,
  Min,
} from 'class-validator';
import { VoucherType } from '../../../../generated/prisma/client';

export class CreateVoucherDto {
  @ApiProperty({ enum: VoucherType })
  @IsEnum(VoucherType)
  type: VoucherType;

  @ApiProperty({ example: 'SUMMER2026' })
  @IsString()
  code: string;

  @ApiProperty({
    example: 50000,
    description: 'Fixed amount or percentage value',
  })
  @IsNumber()
  @Min(0)
  value: number;

  @ApiProperty({ example: 200000 })
  @IsNumber()
  @Min(0)
  minOrderValue: number;

  @ApiProperty({ example: 100000 })
  @IsNumber()
  @Min(0)
  maxDiscountAmount: number;

  @ApiProperty({ example: 100 })
  @IsInt()
  @Min(1)
  maxUsed: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  oncePerCustomer?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ example: '2026-05-01T00:00:00.000Z' })
  @IsDateString()
  startAt: string;

  @ApiProperty({ example: '2026-06-30T23:59:59.999Z' })
  @IsDateString()
  endAt: string;
}
