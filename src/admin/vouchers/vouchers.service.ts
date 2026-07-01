import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AdminVoucherQueryDto } from './dto/voucher-query.dto';
import { CreateVoucherDto } from './dto/create-voucher.dto';
import { UpdateVoucherDto } from './dto/update-voucher.dto';
import { buildPagination } from 'src/common/utils/pagination.util';

@Injectable()
export class AdminVouchersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: AdminVoucherQueryDto) {
    const {
      page = 1,
      pageSize = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search,
      status,
    } = query;

    const where: Prisma.VoucherWhereInput = {};
    const now = new Date();

    if (search) {
      where.code = { contains: search, mode: 'insensitive' };
    }

    if (status === 'active') {
      where.isActive = true;
      where.endAt = { gte: now };
      where.startAt = { lte: now };
    } else if (status === 'inactive') {
      where.isActive = false;
    } else if (status === 'expired') {
      where.endAt = { lt: now };
    }

    const [vouchers, total] = await Promise.all([
      this.prisma.voucher.findMany({
        where,
        select: {
          id: true,
          type: true,
          code: true,
          value: true,
          minOrderValue: true,
          maxDiscountAmount: true,
          maxUsed: true,
          usedCount: true,
          oncePerCustomer: true,
          isActive: true,
          startAt: true,
          endAt: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.voucher.count({ where }),
    ]);

    return {
      data: vouchers,
      pagination: buildPagination(page, pageSize, total),
    };
  }

  async findOne(id: string) {
    const voucher = await this.prisma.voucher.findUnique({
      where: { id },
      include: {
        _count: { select: { usages: true } },
        usages: {
          select: {
            id: true,
            email: true,
            createdAt: true,
            order: {
              select: { id: true, code: true, total: true },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });

    if (!voucher) {
      throw new NotFoundException('Voucher not found');
    }

    return voucher;
  }

  async create(dto: CreateVoucherDto) {
    const existing = await this.prisma.voucher.findUnique({
      where: { code: dto.code },
    });

    if (existing) {
      throw new ConflictException('Voucher code already exists');
    }

    return this.prisma.voucher.create({
      data: {
        type: dto.type,
        code: dto.code,
        value: dto.value,
        minOrderValue: dto.minOrderValue,
        maxDiscountAmount: dto.maxDiscountAmount,
        maxUsed: dto.maxUsed,
        oncePerCustomer: dto.oncePerCustomer ?? true,
        isActive: dto.isActive ?? true,
        startAt: new Date(dto.startAt),
        endAt: new Date(dto.endAt),
      },
    });
  }

  async update(id: string, dto: UpdateVoucherDto) {
    const voucher = await this.prisma.voucher.findUnique({ where: { id } });
    if (!voucher) {
      throw new NotFoundException('Voucher not found');
    }

    if (dto.code && dto.code !== voucher.code) {
      const existing = await this.prisma.voucher.findUnique({
        where: { code: dto.code },
      });
      if (existing) {
        throw new ConflictException('Voucher code already exists');
      }
    }

    return this.prisma.voucher.update({
      where: { id },
      data: {
        type: dto.type,
        code: dto.code,
        value: dto.value,
        minOrderValue: dto.minOrderValue,
        maxDiscountAmount: dto.maxDiscountAmount,
        maxUsed: dto.maxUsed,
        oncePerCustomer: dto.oncePerCustomer,
        isActive: dto.isActive,
        startAt: dto.startAt ? new Date(dto.startAt) : undefined,
        endAt: dto.endAt ? new Date(dto.endAt) : undefined,
      },
    });
  }

  async remove(id: string) {
    const voucher = await this.prisma.voucher.findUnique({ where: { id } });
    if (!voucher) {
      throw new NotFoundException('Voucher not found');
    }

    await this.prisma.voucher.delete({ where: { id } });

    return { message: 'Voucher deleted successfully' };
  }
}
