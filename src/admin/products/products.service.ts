import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AdminProductQueryDto } from './dto/product-query.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { buildPagination } from 'src/common/utils/pagination.util';

@Injectable()
export class AdminProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: AdminProductQueryDto) {
    const {
      page = 1,
      pageSize = 12,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search,
      status,
      categoryId,
      collectionId,
    } = query;

    const where: Prisma.ProductWhereInput = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { handle: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status) {
      where.status = status as any;
    }

    if (categoryId) {
      where.categories = { some: { id: categoryId } };
    }

    if (collectionId) {
      where.collectionId = collectionId;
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
          status: true,
          createdAt: true,
          updatedAt: true,
          collection: { select: { id: true, name: true } },
          categories: { select: { id: true, name: true } },
          _count: { select: { variants: true, reviews: true } },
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

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        collection: { select: { id: true, name: true, handle: true } },
        categories: { select: { id: true, name: true, handle: true } },
        tags: { select: { id: true, value: true } },
        options: {
          include: {
            values: { select: { id: true, value: true } },
          },
        },
        variants: {
          include: {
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
          orderBy: { position: 'asc' },
        },
        _count: { select: { reviews: true } },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async create(dto: CreateProductDto) {
    const existing = await this.prisma.product.findUnique({
      where: { handle: dto.handle },
    });

    if (existing) {
      throw new ConflictException('Product handle already exists');
    }

    return this.prisma.$transaction(async (tx) => {
      // Create product
      const product = await tx.product.create({
        data: {
          name: dto.name,
          handle: dto.handle,
          description: dto.description,
          thumbnail: dto.thumbnail,
          basePrice: dto.basePrice,
          status: dto.status ?? 'DRAFT',
          collectionId: dto.collectionId,
          categories: dto.categoryIds?.length
            ? { connect: dto.categoryIds.map((id) => ({ id })) }
            : undefined,
          tags: dto.tags?.length
            ? {
                connectOrCreate: dto.tags.map((tag) => ({
                  where: { value: tag },
                  create: { value: tag },
                })),
              }
            : undefined,
          images: dto.images?.length
            ? {
                create: dto.images.map((img, idx) => ({
                  url: img.url,
                  alt: img.alt,
                  position: img.position ?? idx,
                })),
              }
            : undefined,
        },
      });

      // Create options and values
      if (dto.options?.length) {
        for (const opt of dto.options) {
          await tx.productOption.create({
            data: {
              productId: product.id,
              name: opt.name,
              values: {
                create: opt.values.map((v) => ({ value: v.value })),
              },
            },
          });
        }
      }

      // Create variants
      if (dto.variants?.length) {
        for (const variant of dto.variants) {
          const optionValueConnections: {
            optionId_value: { optionId: string; value: string };
          }[] = [];

          if (variant.optionValues?.length) {
            // Find matching option values
            const allOptions = await tx.productOption.findMany({
              where: { productId: product.id },
              include: { values: true },
            });

            for (const valStr of variant.optionValues) {
              for (const option of allOptions) {
                const found = option.values.find((v) => v.value === valStr);
                if (found) {
                  optionValueConnections.push({
                    optionId_value: { optionId: option.id, value: valStr },
                  });
                  break;
                }
              }
            }
          }

          await tx.productVariant.create({
            data: {
              productId: product.id,
              sku: variant.sku,
              price: variant.price,
              stock: variant.stock,
              optionValues: optionValueConnections.length
                ? { connect: optionValueConnections }
                : undefined,
            },
          });
        }
      }

      return this.findOneInTx(tx, product.id);
    });
  }

  async update(id: string, dto: UpdateProductDto) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (dto.handle && dto.handle !== product.handle) {
      const existing = await this.prisma.product.findUnique({
        where: { handle: dto.handle },
      });
      if (existing) {
        throw new ConflictException('Product handle already exists');
      }
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          name: dto.name,
          handle: dto.handle,
          description: dto.description,
          thumbnail: dto.thumbnail,
          basePrice: dto.basePrice,
          status: dto.status,
          collectionId: dto.collectionId,
          categories: dto.categoryIds
            ? { set: dto.categoryIds.map((cid) => ({ id: cid })) }
            : undefined,
          tags: dto.tags
            ? {
                set: [],
                connectOrCreate: dto.tags.map((tag) => ({
                  where: { value: tag },
                  create: { value: tag },
                })),
              }
            : undefined,
        },
      });

      // Replace images if provided
      if (dto.images) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        if (dto.images.length) {
          await tx.productImage.createMany({
            data: dto.images.map((img, idx) => ({
              productId: id,
              url: img.url,
              alt: img.alt,
              position: img.position ?? idx,
            })),
          });
        }
      }

      // Replace options if provided
      if (dto.options) {
        await tx.productOption.deleteMany({ where: { productId: id } });
        for (const opt of dto.options) {
          await tx.productOption.create({
            data: {
              productId: id,
              name: opt.name,
              values: {
                create: opt.values.map((v) => ({ value: v.value })),
              },
            },
          });
        }
      }

      // Replace variants if provided
      if (dto.variants) {
        await tx.productVariant.deleteMany({ where: { productId: id } });
        for (const variant of dto.variants) {
          const optionValueConnections: {
            optionId_value: { optionId: string; value: string };
          }[] = [];

          if (variant.optionValues?.length) {
            const allOptions = await tx.productOption.findMany({
              where: { productId: id },
              include: { values: true },
            });

            for (const valStr of variant.optionValues) {
              for (const option of allOptions) {
                const found = option.values.find((v) => v.value === valStr);
                if (found) {
                  optionValueConnections.push({
                    optionId_value: { optionId: option.id, value: valStr },
                  });
                  break;
                }
              }
            }
          }

          await tx.productVariant.create({
            data: {
              productId: id,
              sku: variant.sku,
              price: variant.price,
              stock: variant.stock,
              optionValues: optionValueConnections.length
                ? { connect: optionValueConnections }
                : undefined,
            },
          });
        }
      }

      return this.findOneInTx(tx, id);
    });
  }

  async remove(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.prisma.product.delete({ where: { id } });

    return { message: 'Product deleted successfully' };
  }

  private async findOneInTx(tx: any, id: string) {
    return tx.product.findUnique({
      where: { id },
      include: {
        collection: { select: { id: true, name: true, handle: true } },
        categories: { select: { id: true, name: true, handle: true } },
        tags: { select: { id: true, value: true } },
        options: {
          include: { values: { select: { id: true, value: true } } },
        },
        variants: {
          include: {
            optionValues: {
              select: {
                id: true,
                value: true,
                option: { select: { id: true, name: true } },
              },
            },
          },
        },
        images: { orderBy: { position: 'asc' } },
      },
    });
  }
}
