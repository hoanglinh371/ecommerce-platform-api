import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from 'generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ProductQueryDto } from './dto/product-query.dto';
import { buildPagination } from 'src/common/utils/pagination.util';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ProductQueryDto) {
    const {
      page = 1,
      pageSize = 12,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search,
      categoryHandle,
      collectionHandle,
      tag,
      minPrice,
      maxPrice,
    } = query;

    const where: Prisma.ProductWhereInput = {
      status: 'PUBLISHED',
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (categoryHandle) {
      where.categories = {
        some: { handle: categoryHandle },
      };
    }

    if (collectionHandle) {
      where.collection = { handle: collectionHandle };
    }

    if (tag) {
      where.tags = {
        some: { value: tag },
      };
    }

    if (minPrice || maxPrice) {
      where.basePrice = {};
      if (minPrice) where.basePrice.gte = minPrice;
      if (maxPrice) where.basePrice.lte = maxPrice;
    }

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        select: {
          id: true,
          name: true,
          handle: true,
          thumbnail: true,
          basePrice: true,
          createdAt: true,
          collection: { select: { id: true, name: true, handle: true } },
          categories: { select: { id: true, name: true, handle: true } },
          tags: { select: { id: true, value: true } },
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
      this.prisma.product.count({ where }),
    ]);

    return {
      data: products,
      pagination: buildPagination(page, pageSize, total),
    };
  }

  async findByHandle(handle: string) {
    const product = await this.prisma.product.findUnique({
      where: { handle, status: 'PUBLISHED' },
      select: {
        id: true,
        name: true,
        handle: true,
        description: true,
        thumbnail: true,
        basePrice: true,
        createdAt: true,
        collection: { select: { id: true, name: true, handle: true } },
        categories: { select: { id: true, name: true, handle: true } },
        tags: { select: { id: true, value: true } },
        options: {
          select: {
            id: true,
            name: true,
            values: {
              select: { id: true, value: true },
            },
          },
        },
        variants: {
          select: {
            id: true,
            sku: true,
            price: true,
            stock: true,
            optionValues: {
              select: {
                id: true,
                value: true,
                option: { select: { id: true, name: true } },
              },
            },
          },
        },
        images: {
          select: { id: true, url: true, alt: true, position: true },
          orderBy: { position: 'asc' },
        },
        reviews: {
          select: {
            id: true,
            rate: true,
            content: true,
            createdAt: true,
            user: { select: { id: true, name: true, avatar: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: { select: { reviews: true } },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }
}
