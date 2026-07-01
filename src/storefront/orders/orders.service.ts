import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { buildPagination } from 'src/common/utils/pagination.util';

const SHIPPING_FEE = 30000; // 30,000 VND flat rate

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly orderItemSelect = {
    id: true,
    sku: true,
    name: true,
    thumbnail: true,
    optionValues: true,
    price: true,
    quantity: true,
  };

  private generateOrderCode(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `ORD-${timestamp}-${random}`;
  }

  async create(userId: string, dto: CreateOrderDto) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Fetch cart with items
      const cart = await tx.cart.findUnique({
        where: { userId },
        select: {
          id: true,
          items: {
            select: {
              id: true,
              quantity: true,
              variant: {
                select: {
                  id: true,
                  sku: true,
                  price: true,
                  stock: true,
                  optionValues: {
                    select: {
                      value: true,
                      option: { select: { name: true } },
                    },
                  },
                  product: {
                    select: {
                      id: true,
                      name: true,
                      handle: true,
                      thumbnail: true,
                      status: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!cart || cart.items.length === 0) {
        throw new BadRequestException('Giỏ hàng trống');
      }

      // 2. Validate all items
      for (const item of cart.items) {
        if (item.variant.product.status !== 'PUBLISHED') {
          throw new BadRequestException(
            `Sản phẩm "${item.variant.product.name}" không còn khả dụng`,
          );
        }
        if (item.variant.stock < item.quantity) {
          throw new BadRequestException(
            `Sản phẩm "${item.variant.product.name}" không đủ số lượng tồn kho`,
          );
        }
      }

      // 3. Calculate subtotal
      const subtotal = cart.items.reduce(
        (sum, item) => sum + Number(item.variant.price) * item.quantity,
        0,
      );

      // 4. Handle voucher
      let discount = 0;
      let voucherId: string | null = null;

      if (dto.voucherCode) {
        const voucher = await tx.voucher.findUnique({
          where: { code: dto.voucherCode },
        });

        if (!voucher) {
          throw new BadRequestException('Mã giảm giá không tồn tại');
        }

        const now = new Date();
        if (!voucher.isActive) {
          throw new BadRequestException('Mã giảm giá không còn hiệu lực');
        }
        if (now < voucher.startAt || now > voucher.endAt) {
          throw new BadRequestException('Mã giảm giá đã hết hạn');
        }
        if (voucher.usedCount >= voucher.maxUsed) {
          throw new BadRequestException('Mã giảm giá đã hết lượt sử dụng');
        }
        if (subtotal < Number(voucher.minOrderValue)) {
          throw new BadRequestException(
            `Đơn hàng tối thiểu ${Number(voucher.minOrderValue).toLocaleString('vi-VN')}đ để sử dụng mã này`,
          );
        }

        // Check once‐per‐customer
        if (voucher.oncePerCustomer) {
          const used = await tx.voucherUsage.findFirst({
            where: { voucherId: voucher.id, userId },
          });
          if (used) {
            throw new BadRequestException('Bạn đã sử dụng mã giảm giá này');
          }
        }

        // Calculate discount
        if (voucher.type === 'FIXED') {
          discount = Number(voucher.value);
        } else {
          discount = Math.floor((subtotal * Number(voucher.value)) / 100);
        }
        discount = Math.min(discount, Number(voucher.maxDiscountAmount));
        voucherId = voucher.id;
      }

      const total = subtotal + SHIPPING_FEE - discount;

      // 5. Create order
      const order = await tx.order.create({
        data: {
          userId,
          code: this.generateOrderCode(),
          name: dto.name,
          email: dto.email,
          phone: dto.phone,
          address: dto.address as any,
          note: dto.note,
          subtotal,
          shippingFee: SHIPPING_FEE,
          discount,
          total,
          paymentMethod: dto.paymentMethod,
          items: {
            create: cart.items.map((item) => ({
              variantId: item.variant.id,
              sku: item.variant.sku,
              name: item.variant.product.name,
              thumbnail: item.variant.product.thumbnail,
              optionValues: item.variant.optionValues.map((ov) => ({
                name: ov.option.name,
                value: ov.value,
              })),
              price: item.variant.price,
              quantity: item.quantity,
            })),
          },
        },
        select: {
          id: true,
          code: true,
          name: true,
          email: true,
          phone: true,
          address: true,
          note: true,
          subtotal: true,
          shippingFee: true,
          discount: true,
          total: true,
          status: true,
          paymentStatus: true,
          paymentMethod: true,
          createdAt: true,
          items: { select: this.orderItemSelect },
        },
      });

      // 6. If voucher used, record usage and increment count
      if (voucherId) {
        await tx.voucherUsage.create({
          data: {
            userId,
            orderId: order.id,
            voucherId,
            email: dto.email,
          },
        });
        await tx.voucher.update({
          where: { id: voucherId },
          data: { usedCount: { increment: 1 } },
        });
      }

      // 7. Decrement stock
      for (const item of cart.items) {
        await tx.productVariant.update({
          where: { id: item.variant.id },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // 8. Clear cart
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

      return order;
    });
  }

  async previewVoucher(userId: string, code: string, subtotal: number) {
    const voucher = await this.prisma.voucher.findUnique({
      where: { code },
    });

    if (!voucher) {
      throw new NotFoundException('Mã giảm giá không tồn tại');
    }

    const now = new Date();
    if (!voucher.isActive) {
      throw new BadRequestException('Mã giảm giá không còn hiệu lực');
    }
    if (now < voucher.startAt || now > voucher.endAt) {
      throw new BadRequestException('Mã giảm giá đã hết hạn');
    }
    if (voucher.usedCount >= voucher.maxUsed) {
      throw new BadRequestException('Mã giảm giá đã hết lượt sử dụng');
    }
    if (subtotal < Number(voucher.minOrderValue)) {
      throw new BadRequestException(
        `Đơn hàng tối thiểu ${Number(voucher.minOrderValue).toLocaleString('vi-VN')}đ để sử dụng mã này`,
      );
    }

    if (voucher.oncePerCustomer) {
      const used = await this.prisma.voucherUsage.findFirst({
        where: { voucherId: voucher.id, userId },
      });
      if (used) {
        throw new BadRequestException('Bạn đã sử dụng mã giảm giá này');
      }
    }

    let discount: number;
    if (voucher.type === 'FIXED') {
      discount = Number(voucher.value);
    } else {
      discount = Math.floor((subtotal * Number(voucher.value)) / 100);
    }
    discount = Math.min(discount, Number(voucher.maxDiscountAmount));

    return {
      code: voucher.code,
      type: voucher.type,
      discount,
    };
  }

  async findAllByUser(userId: string, query: PaginationQueryDto) {
    const { page = 1, pageSize = 10, sortOrder = 'desc' } = query;

    const where = { userId };

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        select: {
          id: true,
          code: true,
          total: true,
          status: true,
          paymentStatus: true,
          paymentMethod: true,
          createdAt: true,
          _count: { select: { items: true } },
        },
        orderBy: { createdAt: sortOrder },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      data: orders,
      pagination: buildPagination(page, pageSize, total),
    };
  }

  async findOneByUser(userId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      select: {
        id: true,
        code: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        note: true,
        subtotal: true,
        shippingFee: true,
        discount: true,
        total: true,
        status: true,
        paymentStatus: true,
        paymentMethod: true,
        createdAt: true,
        items: { select: this.orderItemSelect },
      },
    });

    if (!order) {
      throw new NotFoundException('Đơn hàng không tồn tại');
    }

    return order;
  }
}
