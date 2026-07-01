import { Module } from '@nestjs/common';
import { AdminReviewsController } from './reviews.controller';
import { AdminReviewsService } from './reviews.service';

@Module({
  controllers: [AdminReviewsController],
  providers: [AdminReviewsService],
})
export class AdminReviewsModule {}
