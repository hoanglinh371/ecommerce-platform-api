import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { buildPagination } from 'src/common/utils/pagination.util';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByProductHandle(handle: string, query: PaginationQueryDto) {
    const { page = 1, pageSize = 10, sortOrder = 'desc' } = query;

    const product = await this.prisma.product.findUnique({
      where: { handle, status: 'PUBLISHED' },
      select: { id: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const where = { productId: product.id };

    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        where,
        select: {
          id: true,
          rate: true,
          content: true,
          createdAt: true,
          user: {
            select: { id: true, name: true, avatar: true },
          },
        },
        orderBy: { createdAt: sortOrder },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.review.count({ where }),
    ]);

    // Calculate average rating
    const aggregate = await this.prisma.review.aggregate({
      where,
      _avg: { rate: true },
    });

    return {
      data: {
        reviews,
        averageRating: aggregate._avg.rate ?? 0,
        totalReviews: total,
      },
      pagination: buildPagination(page, pageSize, total),
    };
  }

  async create(userId: string, handle: string, dto: CreateReviewDto) {
    const product = await this.prisma.product.findUnique({
      where: { handle, status: 'PUBLISHED' },
      select: { id: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Check if user already reviewed this product
    const existing = await this.prisma.review.findUnique({
      where: {
        userId_productId: {
          userId,
          productId: product.id,
        },
      },
    });

    if (existing) {
      // Update existing review
      return this.prisma.review.update({
        where: { id: existing.id },
        data: {
          rate: dto.rate,
          content: dto.content,
        },
        select: {
          id: true,
          rate: true,
          content: true,
          createdAt: true,
          updatedAt: true,
          user: {
            select: { id: true, name: true, avatar: true },
          },
        },
      });
    }

    return this.prisma.review.create({
      data: {
        userId,
        productId: product.id,
        rate: dto.rate,
        content: dto.content,
      },
      select: {
        id: true,
        rate: true,
        content: true,
        createdAt: true,
        user: {
          select: { id: true, name: true, avatar: true },
        },
      },
    });
  }
}
