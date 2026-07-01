import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { buildPagination } from 'src/common/utils/pagination.util';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const categories = await this.prisma.category.findMany({
      where: { parentId: null },
      select: {
        id: true,
        name: true,
        handle: true,
        children: {
          select: {
            id: true,
            name: true,
            handle: true,
            children: {
              select: {
                id: true,
                name: true,
                handle: true,
              },
            },
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return categories;
  }

  async findByHandle(handle: string, query: PaginationQueryDto) {
    const {
      page = 1,
      pageSize = 12,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const category = await this.prisma.category.findUnique({
      where: { handle },
      select: {
        id: true,
        name: true,
        handle: true,
        parent: { select: { id: true, name: true, handle: true } },
        children: {
          select: { id: true, name: true, handle: true },
        },
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const productWhere = {
      status: 'PUBLISHED' as const,
      categories: { some: { handle } },
    };

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where: productWhere,
        select: {
          id: true,
          name: true,
          handle: true,
          thumbnail: true,
          basePrice: true,
          createdAt: true,
          variants: {
            select: { id: true, price: true, stock: true },
            take: 1,
            orderBy: { price: 'asc' },
          },
          _count: { select: { reviews: true } },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.product.count({ where: productWhere }),
    ]);

    return {
      data: {
        ...category,
        products,
      },
      pagination: buildPagination(page, pageSize, total),
    };
  }
}
