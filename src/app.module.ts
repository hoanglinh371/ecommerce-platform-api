import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { StorefrontProductsModule } from './storefront/products/products.module';
import { StorefrontCategoriesModule } from './storefront/categories/categories.module';
import { StorefrontCollectionsModule } from './storefront/collections/collections.module';
import { StorefrontCartModule } from './storefront/cart/cart.module';
import { StorefrontReviewsModule } from './storefront/reviews/reviews.module';
import { StorefrontOrdersModule } from './storefront/orders/orders.module';
import { AdminProductsModule } from './admin/products/products.module';
import { AdminCategoriesModule } from './admin/categories/categories.module';
import { AdminCollectionsModule } from './admin/collections/collections.module';
import { AdminOrdersModule } from './admin/orders/orders.module';
import { AdminCustomersModule } from './admin/customers/customers.module';
import { AdminVouchersModule } from './admin/vouchers/vouchers.module';
import { AdminReviewsModule } from './admin/reviews/reviews.module';
import { AdminDashboardModule } from './admin/dashboard/dashboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    StorefrontProductsModule,
    StorefrontCategoriesModule,
    StorefrontCollectionsModule,
    StorefrontCartModule,
    StorefrontReviewsModule,
    StorefrontOrdersModule,
    AdminProductsModule,
    AdminCategoriesModule,
    AdminCollectionsModule,
    AdminOrdersModule,
    AdminCustomersModule,
    AdminVouchersModule,
    AdminReviewsModule,
    AdminDashboardModule,
  ],
})
export class AppModule {}
