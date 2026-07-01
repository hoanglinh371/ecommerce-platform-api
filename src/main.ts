import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: '*',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalInterceptors(new TransformInterceptor());

  // Swagger setup
  const config = new DocumentBuilder()
    .setTitle('Ecommerce Platform API')
    .setDescription('API documentation for the ecommerce platform')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Auth', 'Authentication endpoints')
    .addTag('Admin - Dashboard', 'Admin dashboard & analytics')
    .addTag('Admin - Products', 'Admin product management')
    .addTag('Admin - Categories', 'Admin category management')
    .addTag('Admin - Collections', 'Admin collection management')
    .addTag('Admin - Orders', 'Admin order management')
    .addTag('Admin - Customers', 'Admin customer management')
    .addTag('Admin - Vouchers', 'Admin voucher management')
    .addTag('Admin - Reviews', 'Admin review moderation')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
