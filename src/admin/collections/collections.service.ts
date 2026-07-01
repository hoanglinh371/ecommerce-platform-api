import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { CreateCollectionDto } from './dto/create-collection.dto';
import { UpdateCollectionDto } from './dto/update-collection.dto';
import { buildPagination } from 'src/common/utils/pagination.util';

@Injectable()
export class AdminCollectionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PaginationQueryDto) {
    const {
      page = 1,
      pageSize = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const [collections, total] = await Promise.all([
      this.prisma.collection.findMany({
        select: {
          id: true,
          name: true,
          handle: true,
          description: true,
          thumbnail: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { products: true } },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.collection.count(),
    ]);

    return {
      data: collections,
      pagination: buildPagination(page, pageSize, total),
    };
  }

  async findOne(id: string) {
    const collection = await this.prisma.collection.findUnique({
      where: { id },
      include: {
        _count: { select: { products: true } },
      },
    });

    if (!collection) {
      throw new NotFoundException('Collection not found');
    }

    return collection;
  }

  async create(dto: CreateCollectionDto) {
    const existing = await this.prisma.collection.findUnique({
      where: { handle: dto.handle },
    });

    if (existing) {
      throw new ConflictException('Collection handle already exists');
    }

    return this.prisma.collection.create({
      data: {
        name: dto.name,
        handle: dto.handle,
        description: dto.description,
        thumbnail: dto.thumbnail,
      },
    });
  }

  async update(id: string, dto: UpdateCollectionDto) {
    const collection = await this.prisma.collection.findUnique({
      where: { id },
    });
    if (!collection) {
      throw new NotFoundException('Collection not found');
    }

    if (dto.handle && dto.handle !== collection.handle) {
      const existing = await this.prisma.collection.findUnique({
        where: { handle: dto.handle },
      });
      if (existing) {
        throw new ConflictException('Collection handle already exists');
      }
    }

    return this.prisma.collection.update({
      where: { id },
      data: {
        name: dto.name,
        handle: dto.handle,
        description: dto.description,
        thumbnail: dto.thumbnail,
      },
    });
  }

  async remove(id: string) {
    const collection = await this.prisma.collection.findUnique({
      where: { id },
    });
    if (!collection) {
      throw new NotFoundException('Collection not found');
    }

    await this.prisma.collection.delete({ where: { id } });

    return { message: 'Collection deleted successfully' };
  }
}
