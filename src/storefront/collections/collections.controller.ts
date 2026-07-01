import { Controller, Get, Param, Query } from '@nestjs/common';
import { CollectionsService } from './collections.service';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

@Controller('storefront/collections')
export class CollectionsController {
  constructor(private readonly collectionsService: CollectionsService) {}

  @Get()
  findAll() {
    return this.collectionsService.findAll();
  }

  @Get(':handle')
  findByHandle(
    @Param('handle') handle: string,
    @Query() query: PaginationQueryDto,
  ) {
    return this.collectionsService.findByHandle(handle, query);
  }
}
