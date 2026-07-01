import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { buildPagination } from 'src/common/utils/pagination.util';

@Injectable()
export class CollectionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.collection.findMany({
      select: {
        id: true,
        name: true,
        handle: true,
        description: true,
        thumbnail: true,
        _count: { select: { products: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findByHandle(handle: string, query: PaginationQueryDto) {
    const {
      page = 1,
      pageSize = 12,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const collection = await this.prisma.collection.findUnique({
      where: { handle },
      select: {
        id: true,
        name: true,
        handle: true,
        description: true,
        thumbnail: true,
      },
    });

    if (!collection) {
      throw new NotFoundException('Collection not found');
    }

    const productWhere = {
      status: 'PUBLISHED' as const,
      collectionId: collection.id,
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
        ...collection,
        products,
      },
      pagination: buildPagination(page, pageSize, total),
    };
  }
}
