import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsIn } from 'class-validator';

export class UpdateOrderDto {
  @ApiPropertyOptional({ enum: ['PENDING', 'CONFIRMED', 'SHIPPING', 'COMPLETED', 'CANCELED'] })
  @IsOptional()
  @IsIn(['PENDING', 'CONFIRMED', 'SHIPPING', 'COMPLETED', 'CANCELED'])
  status?: string;

  @ApiPropertyOptional({ enum: ['PENDING', 'PAID'] })
  @IsOptional()
  @IsIn(['PENDING', 'PAID'])
  paymentStatus?: string;
}
