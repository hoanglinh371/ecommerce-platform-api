import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminDashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalProducts,
      publishedProducts,
      totalOrders,
      monthlyOrders,
      totalCustomers,
      totalRevenue,
      monthlyRevenue,
      recentOrders,
      ordersByStatus,
      lowStockVariants,
    ] = await Promise.all([
      // Total products
      this.prisma.product.count(),
      // Published products
      this.prisma.product.count({ where: { status: 'PUBLISHED' } }),
      // Total orders
      this.prisma.order.count(),
      // This month's orders
      this.prisma.order.count({
        where: { createdAt: { gte: startOfMonth } },
      }),
      // Total customers
      this.prisma.user.count({ where: { role: 'CUSTOMER' } }),
      // Total revenue (completed orders)
      this.prisma.order.aggregate({
        _sum: { total: true },
        where: { status: 'COMPLETED' },
      }),
      // Monthly revenue
      this.prisma.order.aggregate({
        _sum: { total: true },
        where: {
          status: 'COMPLETED',
          createdAt: { gte: startOfMonth },
        },
      }),
      // Recent orders
      this.prisma.order.findMany({
        select: {
          id: true,
          code: true,
          name: true,
          total: true,
          status: true,
          paymentStatus: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      // Orders grouped by status
      this.prisma.order.groupBy({
        by: ['status'],
        _count: { id: true },
      }),
      // Low stock variants (stock <= 5)
      this.prisma.productVariant.findMany({
        where: { stock: { lte: 5 } },
        select: {
          id: true,
          sku: true,
          stock: true,
          product: {
            select: { id: true, name: true, handle: true },
          },
        },
        orderBy: { stock: 'asc' },
        take: 10,
      }),
    ]);

    return {
      overview: {
        totalProducts,
        publishedProducts,
        totalOrders,
        monthlyOrders,
        totalCustomers,
        totalRevenue: totalRevenue._sum.total ?? 0,
        monthlyRevenue: monthlyRevenue._sum.total ?? 0,
      },
      ordersByStatus: ordersByStatus.map((item) => ({
        status: item.status,
        count: item._count.id,
      })),
      recentOrders,
      lowStockVariants,
    };
  }
}
