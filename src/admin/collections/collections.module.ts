import { Module } from '@nestjs/common';
import { AdminCollectionsController } from './collections.controller';
import { AdminCollectionsService } from './collections.service';

@Module({
  controllers: [AdminCollectionsController],
  providers: [AdminCollectionsService],
})
export class AdminCollectionsModule {}
