import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  console.log('🌱 Seeding database...\n');

  // ──────────────────────────── Clean ────────────────────────────
  await prisma.voucherUsage.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.review.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.optionValue.deleteMany();
  await prisma.productOption.deleteMany();
  await prisma.productTag.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.collection.deleteMany();
  await prisma.voucher.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();

  console.log('✓ Cleaned existing data');

  // ──────────────────────────── Users ────────────────────────────
  const password = await bcrypt.hash('123456', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'Admin',
      email: 'admin@store.com',
      phone: '0900000000',
      password,
      role: 'ADMIN',
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: 'Nguyễn Văn A',
      email: 'customer@store.com',
      phone: '0901234567',
      password,
      role: 'CUSTOMER',
      addresses: {
        create: {
          name: 'Nguyễn Văn A',
          phone: '0901234567',
          city: 'Hà Nội',
          district: 'Cầu Giấy',
          ward: 'Dịch Vọng',
          line: 'Số 1, Đường Xuân Thủy',
          isDefault: true,
        },
      },
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      name: 'Trần Thị B',
      email: 'customer2@store.com',
      phone: '0907654321',
      password,
      role: 'CUSTOMER',
    },
  });

  console.log('✓ Created users (password: 123456)');

  // ──────────────────────────── Categories ────────────────────────────
  const catAoNam = await prisma.category.create({
    data: { name: 'Áo nam', handle: 'ao-nam' },
  });
  const catAoThun = await prisma.category.create({
    data: {
      name: 'Áo thun',
      handle: 'ao-thun',
      parentId: catAoNam.id,
    },
  });
  const catAoSoMi = await prisma.category.create({
    data: {
      name: 'Áo sơ mi',
      handle: 'ao-so-mi',
      parentId: catAoNam.id,
    },
  });
  const catQuanNam = await prisma.category.create({
    data: { name: 'Quần nam', handle: 'quan-nam' },
  });
  const catQuanJean = await prisma.category.create({
    data: {
      name: 'Quần jean',
      handle: 'quan-jean',
      parentId: catQuanNam.id,
    },
  });
  const catQuanKaki = await prisma.category.create({
    data: {
      name: 'Quần kaki',
      handle: 'quan-kaki',
      parentId: catQuanNam.id,
    },
  });
  const catPhuKien = await prisma.category.create({
    data: { name: 'Phụ kiện', handle: 'phu-kien' },
  });

  console.log('✓ Created categories');

  // ──────────────────────────── Collections ────────────────────────────
  const colSummer = await prisma.collection.create({
    data: {
      name: 'Bộ sưu tập Hè 2026',
      handle: 'summer-2026',
      description: 'Các sản phẩm mới nhất cho mùa hè 2026',
      thumbnail:
        'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800',
    },
  });

  const colBestSeller = await prisma.collection.create({
    data: {
      name: 'Bán chạy nhất',
      handle: 'best-sellers',
      description: 'Những sản phẩm được khách hàng yêu thích nhất',
      thumbnail:
        'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800',
    },
  });

  const colNewArrival = await prisma.collection.create({
    data: {
      name: 'Hàng mới về',
      handle: 'new-arrivals',
      description: 'Sản phẩm vừa cập nhật',
      thumbnail:
        'https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?w=800',
    },
  });

  console.log('✓ Created collections');

  // ──────────────────────────── Tags ────────────────────────────
  const tagNew = await prisma.productTag.create({ data: { value: 'Mới' } });
  const tagSale = await prisma.productTag.create({
    data: { value: 'Giảm giá' },
  });
  const tagHot = await prisma.productTag.create({ data: { value: 'Hot' } });
  const tagLimited = await prisma.productTag.create({
    data: { value: 'Limited' },
  });

  console.log('✓ Created tags');

  // ──────────────────────────── Products ────────────────────────────

  // ── Product 1: Áo thun Basic ──
  const product1 = await prisma.product.create({
    data: {
      name: 'Áo Thun Basic Cotton',
      handle: 'ao-thun-basic-cotton',
      description:
        'Áo thun basic chất liệu cotton 100% mềm mại, thoáng mát. Phù hợp mặc hàng ngày, dễ phối đồ.',
      thumbnail:
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800',
      basePrice: 199000,
      status: 'PUBLISHED',
      collectionId: colBestSeller.id,
      categories: { connect: [{ id: catAoThun.id }] },
      tags: { connect: [{ id: tagHot.id }] },
      images: {
        create: [
          {
            url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800',
            alt: 'Áo thun trắng',
            position: 0,
          },
          {
            url: 'https://images.unsplash.com/photo-1622445275463-afa2ab738c34?w=800',
            alt: 'Áo thun trắng mặt sau',
            position: 1,
          },
          {
            url: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800',
            alt: 'Áo thun đen',
            position: 2,
          },
        ],
      },
      options: {
        create: [
          {
            name: 'Màu sắc',
            values: {
              create: [{ value: 'Trắng' }, { value: 'Đen' }, { value: 'Xám' }],
            },
          },
          {
            name: 'Size',
            values: {
              create: [
                { value: 'S' },
                { value: 'M' },
                { value: 'L' },
                { value: 'XL' },
              ],
            },
          },
        ],
      },
    },
    include: {
      options: { include: { values: true } },
    },
  });

  // Create variants for product 1
  const p1Colors = product1.options.find((o) => o.name === 'Màu sắc')!.values;
  const p1Sizes = product1.options.find((o) => o.name === 'Size')!.values;
  for (const color of p1Colors) {
    for (const size of p1Sizes) {
      await prisma.productVariant.create({
        data: {
          productId: product1.id,
          sku: `BAS-${color.value.toUpperCase().slice(0, 2)}-${size.value}-${Date.now()}`,
          price: 199000,
          stock: Math.floor(Math.random() * 50) + 10,
          optionValues: { connect: [{ id: color.id }, { id: size.id }] },
        },
      });
    }
  }

  // ── Product 2: Áo Sơ Mi Oxford ──
  const product2 = await prisma.product.create({
    data: {
      name: 'Áo Sơ Mi Oxford Slim Fit',
      handle: 'ao-so-mi-oxford-slim-fit',
      description:
        'Áo sơ mi Oxford chất liệu vải dày dặn, form slim fit lịch lãm. Phù hợp đi làm hoặc đi chơi.',
      thumbnail:
        'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800',
      basePrice: 450000,
      status: 'PUBLISHED',
      collectionId: colSummer.id,
      categories: { connect: [{ id: catAoSoMi.id }] },
      tags: { connect: [{ id: tagNew.id }, { id: tagLimited.id }] },
      images: {
        create: [
          {
            url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800',
            alt: 'Sơ mi xanh',
            position: 0,
          },
          {
            url: 'https://images.unsplash.com/photo-1598032895455-1dd6f1e26e9c?w=800',
            alt: 'Sơ mi trắng',
            position: 1,
          },
        ],
      },
      options: {
        create: [
          {
            name: 'Màu sắc',
            values: {
              create: [
                { value: 'Trắng' },
                { value: 'Xanh dương' },
                { value: 'Hồng nhạt' },
              ],
            },
          },
          {
            name: 'Size',
            values: {
              create: [
                { value: 'S' },
                { value: 'M' },
                { value: 'L' },
                { value: 'XL' },
              ],
            },
          },
        ],
      },
    },
    include: { options: { include: { values: true } } },
  });

  const p2Colors = product2.options.find((o) => o.name === 'Màu sắc')!.values;
  const p2Sizes = product2.options.find((o) => o.name === 'Size')!.values;
  for (const color of p2Colors) {
    for (const size of p2Sizes) {
      await prisma.productVariant.create({
        data: {
          productId: product2.id,
          sku: `OXF-${color.value.toUpperCase().slice(0, 2)}-${size.value}-${Date.now()}`,
          price: 450000,
          stock: Math.floor(Math.random() * 30) + 5,
          optionValues: { connect: [{ id: color.id }, { id: size.id }] },
        },
      });
    }
  }

  // ── Product 3: Quần Jean Slim ──
  const product3 = await prisma.product.create({
    data: {
      name: 'Quần Jean Slim Fit Wash',
      handle: 'quan-jean-slim-fit-wash',
      description:
        'Quần jean slim fit co giãn nhẹ, form đẹp. Wash nhẹ tạo phong cách trẻ trung.',
      thumbnail:
        'https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?w=800',
      basePrice: 550000,
      status: 'PUBLISHED',
      collectionId: colBestSeller.id,
      categories: { connect: [{ id: catQuanJean.id }] },
      tags: { connect: [{ id: tagHot.id }, { id: tagSale.id }] },
      images: {
        create: [
          {
            url: 'https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?w=800',
            alt: 'Quần jean xanh',
            position: 0,
          },
          {
            url: 'https://images.unsplash.com/photo-1604176354204-9268737828e4?w=800',
            alt: 'Quần jean chi tiết',
            position: 1,
          },
        ],
      },
      options: {
        create: [
          {
            name: 'Màu sắc',
            values: {
              create: [
                { value: 'Xanh đậm' },
                { value: 'Xanh nhạt' },
                { value: 'Đen' },
              ],
            },
          },
          {
            name: 'Size',
            values: {
              create: [
                { value: '29' },
                { value: '30' },
                { value: '31' },
                { value: '32' },
                { value: '34' },
              ],
            },
          },
        ],
      },
    },
    include: { options: { include: { values: true } } },
  });

  const p3Colors = product3.options.find((o) => o.name === 'Màu sắc')!.values;
  const p3Sizes = product3.options.find((o) => o.name === 'Size')!.values;
  for (const color of p3Colors) {
    for (const size of p3Sizes) {
      await prisma.productVariant.create({
        data: {
          productId: product3.id,
          sku: `JEA-${color.value.toUpperCase().slice(0, 2)}-${size.value}-${Date.now()}`,
          price: 550000,
          stock: Math.floor(Math.random() * 20) + 5,
          optionValues: { connect: [{ id: color.id }, { id: size.id }] },
        },
      });
    }
  }

  // ── Product 4: Quần Kaki ──
  const product4 = await prisma.product.create({
    data: {
      name: 'Quần Kaki Ống Đứng',
      handle: 'quan-kaki-ong-dung',
      description:
        'Quần kaki ống đứng, chất liệu cotton pha, form regular fit thoải mái.',
      thumbnail:
        'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800',
      basePrice: 420000,
      status: 'PUBLISHED',
      collectionId: colNewArrival.id,
      categories: { connect: [{ id: catQuanKaki.id }] },
      tags: { connect: [{ id: tagNew.id }] },
      images: {
        create: [
          {
            url: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800',
            alt: 'Quần kaki be',
            position: 0,
          },
        ],
      },
      options: {
        create: [
          {
            name: 'Màu sắc',
            values: {
              create: [
                { value: 'Be' },
                { value: 'Đen' },
                { value: 'Xanh rêu' },
              ],
            },
          },
          {
            name: 'Size',
            values: {
              create: [
                { value: '29' },
                { value: '30' },
                { value: '31' },
                { value: '32' },
              ],
            },
          },
        ],
      },
    },
    include: { options: { include: { values: true } } },
  });

  const p4Colors = product4.options.find((o) => o.name === 'Màu sắc')!.values;
  const p4Sizes = product4.options.find((o) => o.name === 'Size')!.values;
  for (const color of p4Colors) {
    for (const size of p4Sizes) {
      await prisma.productVariant.create({
        data: {
          productId: product4.id,
          sku: `KAK-${color.value.toUpperCase().slice(0, 2)}-${size.value}-${Date.now()}`,
          price: 420000,
          stock: Math.floor(Math.random() * 25) + 5,
          optionValues: { connect: [{ id: color.id }, { id: size.id }] },
        },
      });
    }
  }

  // ── Product 5: Áo Polo ──
  const product5 = await prisma.product.create({
    data: {
      name: 'Áo Polo Pique Classic',
      handle: 'ao-polo-pique-classic',
      description:
        'Áo polo chất liệu pique thoáng khí, cổ bẻ lịch sự. Dễ dàng phối với quần kaki hoặc jean.',
      thumbnail:
        'https://images.unsplash.com/photo-1625910513413-5fc26c232cfc?w=800',
      basePrice: 350000,
      status: 'PUBLISHED',
      collectionId: colSummer.id,
      categories: { connect: [{ id: catAoThun.id }] },
      tags: { connect: [{ id: tagHot.id }] },
      images: {
        create: [
          {
            url: 'https://images.unsplash.com/photo-1625910513413-5fc26c232cfc?w=800',
            alt: 'Áo polo xanh lá',
            position: 0,
          },
          {
            url: 'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=800',
            alt: 'Áo polo trắng',
            position: 1,
          },
        ],
      },
      options: {
        create: [
          {
            name: 'Màu sắc',
            values: {
              create: [
                { value: 'Trắng' },
                { value: 'Đen' },
                { value: 'Xanh navy' },
                { value: 'Đỏ' },
              ],
            },
          },
          {
            name: 'Size',
            values: {
              create: [
                { value: 'S' },
                { value: 'M' },
                { value: 'L' },
                { value: 'XL' },
              ],
            },
          },
        ],
      },
    },
    include: { options: { include: { values: true } } },
  });

  const p5Colors = product5.options.find((o) => o.name === 'Màu sắc')!.values;
  const p5Sizes = product5.options.find((o) => o.name === 'Size')!.values;
  for (const color of p5Colors) {
    for (const size of p5Sizes) {
      await prisma.productVariant.create({
        data: {
          productId: product5.id,
          sku: `POL-${color.value.toUpperCase().slice(0, 2)}-${size.value}-${Date.now()}`,
          price: 350000,
          stock: Math.floor(Math.random() * 40) + 10,
          optionValues: { connect: [{ id: color.id }, { id: size.id }] },
        },
      });
    }
  }

  // ── Product 6: Áo Khoác Bomber ──
  const product6 = await prisma.product.create({
    data: {
      name: 'Áo Khoác Bomber',
      handle: 'ao-khoac-bomber',
      description:
        'Áo khoác bomber phong cách, chất liệu dù nhẹ chống gió. Phù hợp mặc hai mùa.',
      thumbnail:
        'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800',
      basePrice: 650000,
      status: 'PUBLISHED',
      collectionId: colNewArrival.id,
      categories: { connect: [{ id: catAoNam.id }] },
      tags: { connect: [{ id: tagNew.id }, { id: tagLimited.id }] },
      images: {
        create: [
          {
            url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800',
            alt: 'Bomber đen',
            position: 0,
          },
        ],
      },
      options: {
        create: [
          {
            name: 'Màu sắc',
            values: {
              create: [{ value: 'Đen' }, { value: 'Xanh rêu' }],
            },
          },
          {
            name: 'Size',
            values: {
              create: [{ value: 'M' }, { value: 'L' }, { value: 'XL' }],
            },
          },
        ],
      },
    },
    include: { options: { include: { values: true } } },
  });

  const p6Colors = product6.options.find((o) => o.name === 'Màu sắc')!.values;
  const p6Sizes = product6.options.find((o) => o.name === 'Size')!.values;
  for (const color of p6Colors) {
    for (const size of p6Sizes) {
      await prisma.productVariant.create({
        data: {
          productId: product6.id,
          sku: `BMB-${color.value.toUpperCase().slice(0, 2)}-${size.value}-${Date.now()}`,
          price: 650000,
          stock: Math.floor(Math.random() * 15) + 3,
          optionValues: { connect: [{ id: color.id }, { id: size.id }] },
        },
      });
    }
  }

  // ── Product 7: Nón Bucket ──
  const product7 = await prisma.product.create({
    data: {
      name: 'Nón Bucket Hat Unisex',
      handle: 'non-bucket-hat-unisex',
      description:
        'Nón bucket chất liệu cotton mềm, chống nắng tốt. Dùng cho cả nam và nữ.',
      thumbnail:
        'https://images.unsplash.com/photo-1588850561407-ed78c334e67a?w=800',
      basePrice: 150000,
      status: 'PUBLISHED',
      collectionId: colSummer.id,
      categories: { connect: [{ id: catPhuKien.id }] },
      tags: { connect: [{ id: tagSale.id }] },
      images: {
        create: [
          {
            url: 'https://images.unsplash.com/photo-1588850561407-ed78c334e67a?w=800',
            alt: 'Bucket hat',
            position: 0,
          },
        ],
      },
      options: {
        create: [
          {
            name: 'Màu sắc',
            values: {
              create: [{ value: 'Đen' }, { value: 'Be' }, { value: 'Trắng' }],
            },
          },
        ],
      },
    },
    include: { options: { include: { values: true } } },
  });

  const p7Colors = product7.options.find((o) => o.name === 'Màu sắc')!.values;
  for (const color of p7Colors) {
    await prisma.productVariant.create({
      data: {
        productId: product7.id,
        sku: `BKT-${color.value.toUpperCase().slice(0, 2)}-${Date.now()}`,
        price: 150000,
        stock: Math.floor(Math.random() * 50) + 20,
        optionValues: { connect: [{ id: color.id }] },
      },
    });
  }

  // ── Product 8: Áo thun oversize (DRAFT) ──
  await prisma.product.create({
    data: {
      name: 'Áo Thun Oversize Graphic',
      handle: 'ao-thun-oversize-graphic',
      description: 'Áo thun oversize in hình, phong cách streetwear.',
      thumbnail:
        'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800',
      basePrice: 280000,
      status: 'DRAFT',
      categories: { connect: [{ id: catAoThun.id }] },
    },
  });

  console.log('✓ Created 8 products with variants');

  // ──────────────────────────── Reviews ────────────────────────────
  await prisma.review.createMany({
    data: [
      {
        userId: customer.id,
        productId: product1.id,
        rate: 5,
        content: 'Chất vải rất mềm, mặc thoải mái lắm!',
      },
      {
        userId: customer2.id,
        productId: product1.id,
        rate: 4,
        content: 'Đẹp, đúng size. Ship nhanh.',
      },
      {
        userId: customer.id,
        productId: product2.id,
        rate: 5,
        content: 'Áo đẹp lắm, vải dày dặn, form chuẩn.',
      },
      {
        userId: customer2.id,
        productId: product3.id,
        rate: 4,
        content: 'Quần co giãn tốt, mặc thoải mái.',
      },
      {
        userId: customer.id,
        productId: product5.id,
        rate: 5,
        content: 'Polo chuẩn, mặc đi làm rất đẹp.',
      },
      {
        userId: customer2.id,
        productId: product5.id,
        rate: 4,
        content: 'Chất OK, màu đẹp.',
      },
      {
        userId: customer.id,
        productId: product7.id,
        rate: 3,
        content: 'Nón ổn, chỉ hơi nhỏ.',
      },
    ],
  });

  console.log('✓ Created reviews');

  // ──────────────────────────── Vouchers ────────────────────────────
  const now = new Date();
  const futureDate = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000); // 90 days ahead

  await prisma.voucher.createMany({
    data: [
      {
        code: 'WELCOME10',
        type: 'PERCENTAGE',
        value: 10,
        minOrderValue: 200000,
        maxDiscountAmount: 100000,
        maxUsed: 1000,
        usedCount: 0,
        oncePerCustomer: true,
        isActive: true,
        startAt: now,
        endAt: futureDate,
      },
      {
        code: 'SALE50K',
        type: 'FIXED',
        value: 50000,
        minOrderValue: 500000,
        maxDiscountAmount: 50000,
        maxUsed: 500,
        usedCount: 12,
        oncePerCustomer: false,
        isActive: true,
        startAt: now,
        endAt: futureDate,
      },
      {
        code: 'SUMMER20',
        type: 'PERCENTAGE',
        value: 20,
        minOrderValue: 300000,
        maxDiscountAmount: 200000,
        maxUsed: 200,
        usedCount: 45,
        oncePerCustomer: true,
        isActive: true,
        startAt: now,
        endAt: futureDate,
      },
      {
        code: 'EXPIRED',
        type: 'FIXED',
        value: 30000,
        minOrderValue: 100000,
        maxDiscountAmount: 30000,
        maxUsed: 100,
        usedCount: 100,
        oncePerCustomer: false,
        isActive: false,
        startAt: new Date('2025-01-01'),
        endAt: new Date('2025-06-01'),
      },
    ],
  });

  console.log('✓ Created vouchers');

  // ──────────────────────────── Cart ────────────────────────────
  // Get some variants for the cart
  const variant1 = await prisma.productVariant.findFirst({
    where: { productId: product1.id },
  });
  const variant5 = await prisma.productVariant.findFirst({
    where: { productId: product5.id },
  });

  if (variant1 && variant5) {
    await prisma.cart.create({
      data: {
        userId: customer.id,
        items: {
          create: [
            { variantId: variant1.id, quantity: 2 },
            { variantId: variant5.id, quantity: 1 },
          ],
        },
      },
    });
    console.log('✓ Created cart with items');
  }

  // ──────────────────────────── Orders ────────────────────────────
  const variant2 = await prisma.productVariant.findFirst({
    where: { productId: product2.id },
    include: {
      optionValues: {
        select: { value: true, option: { select: { name: true } } },
      },
      product: { select: { name: true, thumbnail: true } },
    },
  });
  const variant3 = await prisma.productVariant.findFirst({
    where: { productId: product3.id },
    include: {
      optionValues: {
        select: { value: true, option: { select: { name: true } } },
      },
      product: { select: { name: true, thumbnail: true } },
    },
  });
  const variant7 = await prisma.productVariant.findFirst({
    where: { productId: product7.id },
    include: {
      optionValues: {
        select: { value: true, option: { select: { name: true } } },
      },
      product: { select: { name: true, thumbnail: true } },
    },
  });

  if (variant2 && variant3 && variant7) {
    // Order 1 — Completed
    await prisma.order.create({
      data: {
        userId: customer.id,
        code: 'ORD-SEED001',
        name: 'Nguyễn Văn A',
        email: 'customer@store.com',
        phone: '0901234567',
        address: {
          city: 'Hà Nội',
          district: 'Cầu Giấy',
          ward: 'Dịch Vọng',
          line: 'Số 1, Đường Xuân Thủy',
        },
        subtotal: 1000000,
        shippingFee: 30000,
        discount: 0,
        total: 1030000,
        status: 'COMPLETED',
        paymentStatus: 'PAID',
        paymentMethod: 'BANK_TRANSFER',
        createdAt: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
        items: {
          create: [
            {
              variantId: variant2.id,
              sku: variant2.sku,
              name: variant2.product.name,
              thumbnail: variant2.product.thumbnail,
              optionValues: variant2.optionValues.map((ov) => ({
                name: ov.option.name,
                value: ov.value,
              })),
              price: variant2.price,
              quantity: 1,
            },
            {
              variantId: variant3.id,
              sku: variant3.sku,
              name: variant3.product.name,
              thumbnail: variant3.product.thumbnail,
              optionValues: variant3.optionValues.map((ov) => ({
                name: ov.option.name,
                value: ov.value,
              })),
              price: variant3.price,
              quantity: 1,
            },
          ],
        },
      },
    });

    // Order 2 — Shipping
    await prisma.order.create({
      data: {
        userId: customer.id,
        code: 'ORD-SEED002',
        name: 'Nguyễn Văn A',
        email: 'customer@store.com',
        phone: '0901234567',
        address: {
          city: 'Hà Nội',
          district: 'Cầu Giấy',
          ward: 'Dịch Vọng',
          line: 'Số 1, Đường Xuân Thủy',
        },
        subtotal: 150000,
        shippingFee: 30000,
        discount: 0,
        total: 180000,
        status: 'SHIPPING',
        paymentStatus: 'PENDING',
        paymentMethod: 'COD',
        createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
        items: {
          create: [
            {
              variantId: variant7.id,
              sku: variant7.sku,
              name: variant7.product.name,
              thumbnail: variant7.product.thumbnail,
              optionValues: variant7.optionValues.map((ov) => ({
                name: ov.option.name,
                value: ov.value,
              })),
              price: variant7.price,
              quantity: 1,
            },
          ],
        },
      },
    });

    // Order 3 — Pending
    await prisma.order.create({
      data: {
        userId: customer.id,
        code: 'ORD-SEED003',
        name: 'Nguyễn Văn A',
        email: 'customer@store.com',
        phone: '0901234567',
        address: {
          city: 'Hà Nội',
          district: 'Cầu Giấy',
          ward: 'Dịch Vọng',
          line: 'Số 1, Đường Xuân Thủy',
        },
        note: 'Giao buổi sáng giúp mình nhé',
        subtotal: 900000,
        shippingFee: 30000,
        discount: 90000,
        total: 840000,
        status: 'PENDING',
        paymentStatus: 'PENDING',
        paymentMethod: 'COD',
        createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
        items: {
          create: [
            {
              variantId: variant2.id,
              sku: variant2.sku,
              name: variant2.product.name,
              thumbnail: variant2.product.thumbnail,
              optionValues: variant2.optionValues.map((ov) => ({
                name: ov.option.name,
                value: ov.value,
              })),
              price: variant2.price,
              quantity: 2,
            },
          ],
        },
      },
    });

    // Order 4 — Canceled
    await prisma.order.create({
      data: {
        userId: customer.id,
        code: 'ORD-SEED004',
        name: 'Nguyễn Văn A',
        email: 'customer@store.com',
        phone: '0901234567',
        address: {
          city: 'Hà Nội',
          district: 'Cầu Giấy',
          ward: 'Dịch Vọng',
          line: 'Số 1, Đường Xuân Thủy',
        },
        subtotal: 650000,
        shippingFee: 30000,
        discount: 0,
        total: 680000,
        status: 'CANCELED',
        paymentStatus: 'PENDING',
        paymentMethod: 'BANK_TRANSFER',
        createdAt: new Date(now.getTime() - 21 * 24 * 60 * 60 * 1000),
        items: {
          create: [
            {
              variantId: variant3.id,
              sku: variant3.sku,
              name: variant3.product.name,
              thumbnail: variant3.product.thumbnail,
              optionValues: variant3.optionValues.map((ov) => ({
                name: ov.option.name,
                value: ov.value,
              })),
              price: variant3.price,
              quantity: 1,
            },
          ],
        },
      },
    });
  }

  console.log('✓ Created sample orders');

  // ────────────────────────────────────────────────────────────────
  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📋 Login credentials:');
  console.log('   Admin:    admin@store.com    / 123456');
  console.log('   Customer: customer@store.com / 123456');
  console.log('   Customer: customer2@store.com / 123456');
  console.log('\n🏷️  Voucher codes: WELCOME10, SALE50K, SUMMER20');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seed failed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
