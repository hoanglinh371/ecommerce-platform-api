import { Controller, Get, Param, Query } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

@Controller('storefront/categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  findAll() {
    return this.categoriesService.findAll();
  }

  @Get(':handle')
  findByHandle(
    @Param('handle') handle: string,
    @Query() query: PaginationQueryDto,
  ) {
    return this.categoriesService.findByHandle(handle, query);
  }
}
