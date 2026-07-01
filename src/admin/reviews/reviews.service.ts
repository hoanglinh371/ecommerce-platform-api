import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AdminReviewQueryDto } from './dto/review-query.dto';
import { buildPagination } from 'src/common/utils/pagination.util';

@Injectable()
export class AdminReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: AdminReviewQueryDto) {
    const {
      page = 1,
      pageSize = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      productId,
      userId,
      rate,
    } = query;

    const where: Prisma.ReviewWhereInput = {};

    if (productId) where.productId = productId;
    if (userId) where.userId = userId;
    if (rate) where.rate = rate;

    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        where,
        select: {
          id: true,
          rate: true,
          content: true,
          createdAt: true,
          user: { select: { id: true, name: true, email: true, avatar: true } },
          product: {
            select: { id: true, name: true, handle: true, thumbnail: true },
          },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.review.count({ where }),
    ]);

    return {
      data: reviews,
      pagination: buildPagination(page, pageSize, total),
    };
  }

  async remove(id: string) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) {
      throw new NotFoundException('Review not found');
    }

    await this.prisma.review.delete({ where: { id } });

    return { message: 'Review deleted successfully' };
  }
}
