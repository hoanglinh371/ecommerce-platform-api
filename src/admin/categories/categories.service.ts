import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { buildPagination } from 'src/common/utils/pagination.util';

@Injectable()
export class AdminCategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PaginationQueryDto) {
    const {
      page = 1,
      pageSize = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const [categories, total] = await Promise.all([
      this.prisma.category.findMany({
        select: {
          id: true,
          name: true,
          handle: true,
          parentId: true,
          parent: { select: { id: true, name: true } },
          createdAt: true,
          updatedAt: true,
          _count: { select: { children: true, products: true } },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.category.count(),
    ]);

    return {
      data: categories,
      pagination: buildPagination(page, pageSize, total),
    };
  }

  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        parent: { select: { id: true, name: true, handle: true } },
        children: {
          select: { id: true, name: true, handle: true },
          orderBy: { name: 'asc' },
        },
        _count: { select: { products: true } },
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async create(dto: CreateCategoryDto) {
    const existing = await this.prisma.category.findUnique({
      where: { handle: dto.handle },
    });

    if (existing) {
      throw new ConflictException('Category handle already exists');
    }

    return this.prisma.category.create({
      data: {
        name: dto.name,
        handle: dto.handle,
        parentId: dto.parentId,
      },
      include: {
        parent: { select: { id: true, name: true } },
      },
    });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (dto.handle && dto.handle !== category.handle) {
      const existing = await this.prisma.category.findUnique({
        where: { handle: dto.handle },
      });
      if (existing) {
        throw new ConflictException('Category handle already exists');
      }
    }

    return this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        handle: dto.handle,
        parentId: dto.parentId,
      },
      include: {
        parent: { select: { id: true, name: true } },
        children: { select: { id: true, name: true, handle: true } },
      },
    });
  }

  async remove(id: string) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    await this.prisma.category.delete({ where: { id } });

    return { message: 'Category deleted successfully' };
  }
}
