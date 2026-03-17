import 'dotenv/config';
import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import * as bcrypt from 'bcrypt';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new (PrismaClient as any)({ adapter });

async function main() {
  // ── Admin ────────────────────────────────────────────────────────────────
  const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@amahoro.rw';
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'admin123';

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: 'Admin',
      email: adminEmail,
      password: await bcrypt.hash(adminPassword, 10),
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });
  console.log('Admin:', admin.email);

  // ── Vendor users ─────────────────────────────────────────────────────────
  const vendorPassword = await bcrypt.hash('vendor123', 10);

  const vendorUser1 = await prisma.user.upsert({
    where: { email: 'vendor1@amahoro.rw' },
    update: {},
    create: {
      name: 'Keza Funeral Services',
      email: 'vendor1@amahoro.rw',
      password: vendorPassword,
      role: 'VENDOR',
      status: 'APPROVED',
    },
  });

  const vendorUser2 = await prisma.user.upsert({
    where: { email: 'vendor2@amahoro.rw' },
    update: {},
    create: {
      name: 'Amani Burials',
      email: 'vendor2@amahoro.rw',
      password: vendorPassword,
      role: 'VENDOR',
      status: 'APPROVED',
    },
  });
  console.log('Vendor users:', vendorUser1.email, vendorUser2.email);

  // ── Vendor profiles ───────────────────────────────────────────────────────
  const vendor1 = await prisma.vendor.upsert({
    where: { userId: vendorUser1.id },
    update: {},
    create: {
      userId: vendorUser1.id,
      businessName: 'Keza Funeral Services',
      serviceCategories: ['Burial', 'Flowers'],
    },
  });

  const vendor2 = await prisma.vendor.upsert({
    where: { userId: vendorUser2.id },
    update: {},
    create: {
      userId: vendorUser2.id,
      businessName: 'Amani Burials',
      serviceCategories: ['Cremation', 'Transport'],
    },
  });
  console.log('Vendors:', vendor1.businessName, vendor2.businessName);

  // ── Customer users ────────────────────────────────────────────────────────
  const customerPassword = await bcrypt.hash('customer123', 10);

  const customer1 = await prisma.user.upsert({
    where: { email: 'customer1@amahoro.rw' },
    update: {},
    create: {
      name: 'Jean Bosco',
      email: 'customer1@amahoro.rw',
      password: customerPassword,
      role: 'CUSTOMER',
      status: 'ACTIVE',
    },
  });

  const customer2 = await prisma.user.upsert({
    where: { email: 'customer2@amahoro.rw' },
    update: {},
    create: {
      name: 'Marie Claire',
      email: 'customer2@amahoro.rw',
      password: customerPassword,
      role: 'CUSTOMER',
      status: 'ACTIVE',
    },
  });
  console.log('Customers:', customer1.email, customer2.email);

  // ── Services ──────────────────────────────────────────────────────────────
  let burialService = await prisma.service.findFirst({ where: { name: 'Burial Services' } });
  if (!burialService) {
    burialService = await prisma.service.create({
      data: { name: 'Burial Services', isActive: true },
    });
  }

  let cremationService = await prisma.service.findFirst({ where: { name: 'Cremation Services' } });
  if (!cremationService) {
    cremationService = await prisma.service.create({
      data: { name: 'Cremation Services', isActive: true },
    });
  }
  console.log('Services:', burialService.name, cremationService.name);

  // ── Products ──────────────────────────────────────────────────────────────
  let product1 = await prisma.product.findFirst({ where: { name: 'Classic Casket' } });
  if (!product1) {
    product1 = await prisma.product.create({
      data: {
        vendorId: vendor1.id,
        serviceId: burialService.id,
        name: 'Classic Casket',
        price: 450000,
        status: 'APPROVED',
        hasVariants: true,
        variants: ['Oak', 'Mahogany'],
        requiresMeasurements: true,
        measurementLabels: ['Length (cm)', 'Width (cm)'],
      },
    });
  }

  let product2 = await prisma.product.findFirst({ where: { name: 'Cremation Urn' } });
  if (!product2) {
    product2 = await prisma.product.create({
      data: {
        vendorId: vendor2.id,
        serviceId: cremationService.id,
        name: 'Cremation Urn',
        price: 280000,
        status: 'APPROVED',
        hasVariants: true,
        variants: ['Ceramic', 'Metal'],
      },
    });
  }
  console.log('Products:', product1.name, product2.name);

  // ── Funeral cases ─────────────────────────────────────────────────────────
  let case1 = await prisma.funeralCase.findFirst({
    where: { customerId: customer1.id, deceasedName: 'Emmanuel Habimana' },
  });
  if (!case1) {
    case1 = await prisma.funeralCase.create({
      data: {
        customerId: customer1.id,
        deceasedName: 'Emmanuel Habimana',
        dateOfPassing: new Date('2026-03-01'),
        funeralDate: new Date('2026-03-07'),
        location: 'Kigali, Rwanda',
        status: 'ACTIVE',
      },
    });
  }

  let case2 = await prisma.funeralCase.findFirst({
    where: { customerId: customer2.id, deceasedName: 'Josephine Mukamana' },
  });
  if (!case2) {
    case2 = await prisma.funeralCase.create({
      data: {
        customerId: customer2.id,
        deceasedName: 'Josephine Mukamana',
        dateOfPassing: new Date('2026-03-03'),
        funeralDate: new Date('2026-03-10'),
        location: 'Musanze, Rwanda',
        status: 'DRAFT',
      },
    });
  }
  console.log('Funeral cases:', case1.deceasedName, case2.deceasedName);

  // ── Funeral case items ────────────────────────────────────────────────────
  let item1 = await prisma.funeralCaseItem.findFirst({
    where: { funeralCaseId: case1.id, productId: product1.id },
  });
  if (!item1) {
    item1 = await prisma.funeralCaseItem.create({
      data: {
        funeralCaseId: case1.id,
        productId: product1.id,
        vendorId: vendor1.id,
        selectedVariant: 'Oak',
        measurements: { 'Length (cm)': 200, 'Width (cm)': 65 },
        vendorStatus: 'PENDING',
      },
    });
  }

  let item2 = await prisma.funeralCaseItem.findFirst({
    where: { funeralCaseId: case2.id, productId: product2.id },
  });
  if (!item2) {
    item2 = await prisma.funeralCaseItem.create({
      data: {
        funeralCaseId: case2.id,
        productId: product2.id,
        vendorId: vendor2.id,
        selectedVariant: 'Ceramic',
        vendorStatus: 'PENDING',
      },
    });
  }
  console.log('Case items:', item1.id, item2.id);

  console.log('\nSeed complete.');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
