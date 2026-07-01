import { Module } from '@nestjs/common';
import { AdminVouchersController } from './vouchers.controller';
import { AdminVouchersService } from './vouchers.service';

@Module({
  controllers: [AdminVouchersController],
  providers: [AdminVouchersService],
})
export class AdminVouchersModule {}
