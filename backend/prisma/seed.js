const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { normalizeEmail } = require('../src/utils/email');

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('mukundwaa35', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'mukundwaa35@gmail.com' },
    update: {
      password: adminPassword,
      role: 'ADMIN',
      isActive: true,
      emailVerified: true,
    },
    create: {
      firstName: 'Mukundwa',
      lastName: 'Aurore',
      email: 'mukundwaa35@gmail.com',
      password: adminPassword,
      role: 'ADMIN',
      emailVerified: true,
    },
  });

  const inspectorPassword = await bcrypt.hash('Inspector@123', 12);
  const inspector = await prisma.user.upsert({
    where: { email: 'inspector@tzwltd.com' },
    update: { emailVerified: true },
    create: {
      firstName: 'John',
      lastName: 'Inspector',
      email: 'inspector@tzwltd.com',
      password: inspectorPassword,
      role: 'INSPECTOR',
      emailVerified: true,
    },
  });

  const userPassword = await bcrypt.hash('User@123', 12);
  const user = await prisma.user.upsert({
    where: { email: 'user@tzwltd.com' },
    update: { emailVerified: true },
    create: {
      firstName: 'Jane',
      lastName: 'User',
      email: 'user@tzwltd.com',
      password: userPassword,
      role: 'USER',
      emailVerified: true,
    },
  });

  const existingCount = await prisma.fireExtinguisher.count();
  if (existingCount === 0) {
    const extinguishers = await Promise.all([
      prisma.fireExtinguisher.create({
        data: {
          serialNumber: 'FE-001-2024',
          location: 'Building A - Lobby',
          type: 'DRY_CHEMICAL',
          size: 'LB_5',
          installationDate: new Date('2024-01-15'),
          expiryDate: new Date('2026-01-15'),
          status: 'ACTIVE',
          building: 'Building A',
          floor: 'Ground Floor',
        },
      }),
      prisma.fireExtinguisher.create({
        data: {
          serialNumber: 'FE-002-2024',
          location: 'Building B - Server Room',
          type: 'CO2',
          size: 'LB_9',
          installationDate: new Date('2024-03-01'),
          expiryDate: new Date('2026-03-01'),
          status: 'ACTIVE',
          building: 'Building B',
          floor: '2nd Floor',
        },
      }),
      prisma.fireExtinguisher.create({
        data: {
          serialNumber: 'FE-003-2023',
          location: 'Building C - Kitchen',
          type: 'FOAM',
          size: 'LB_12',
          installationDate: new Date('2023-06-01'),
          expiryDate: new Date('2025-06-01'),
          status: 'ACTIVE',
          building: 'Building C',
          floor: '1st Floor',
        },
      }),
      prisma.fireExtinguisher.create({
        data: {
          serialNumber: 'FE-004-2022',
          location: 'Building A - Parking',
          type: 'WATER',
          size: 'LB_2_5',
          installationDate: new Date('2022-01-01'),
          expiryDate: new Date('2024-01-01'),
          status: 'EXPIRED',
          building: 'Building A',
          floor: 'Basement',
        },
      }),
    ]);

    await prisma.inspection.create({
      data: {
        extinguisherId: extinguishers[0].id,
        inspectorId: inspector.id,
        scheduledDate: new Date('2025-07-01'),
        scheduledTime: '09:00',
        status: 'PENDING',
        notes: 'Routine quarterly inspection',
      },
    });

    await prisma.inspection.create({
      data: {
        extinguisherId: extinguishers[1].id,
        inspectorId: inspector.id,
        scheduledDate: new Date('2025-06-15'),
        scheduledTime: '14:00',
        status: 'COMPLETED',
        completedDate: new Date('2025-06-15'),
        result: 'PASS',
        notes: 'All parameters within normal range',
      },
    });

    await prisma.maintenanceLog.create({
      data: {
        extinguisherId: extinguishers[2].id,
        performedById: inspector.id,
        actionTaken: 'Pressure gauge replacement',
        maintenanceDate: new Date('2025-05-20'),
        issuesIdentified: 'Pressure gauge showing inaccurate readings',
        notes: 'Replaced with new certified gauge',
        recommendations: 'Schedule follow-up inspection in 30 days',
      },
    });
  }

  const catalogProducts = [
    { serialNumber: 'SHOP-DC-5LB', productName: 'Dry Chemical 5lb', type: 'DRY_CHEMICAL', size: 'LB_5', unitPrice: 79.99, stockQuantity: 40 },
    { serialNumber: 'SHOP-CO2-9LB', productName: 'CO2 Extinguisher 9lb', type: 'CO2', size: 'LB_9', unitPrice: 129.99, stockQuantity: 25 },
    { serialNumber: 'SHOP-FOAM-12', productName: 'Foam Extinguisher 12lb', type: 'FOAM', size: 'LB_12', unitPrice: 149.99, stockQuantity: 15 },
  ];

  for (const p of catalogProducts) {
    await prisma.fireExtinguisher.upsert({
      where: { serialNumber: p.serialNumber },
      update: { stockQuantity: p.stockQuantity, unitPrice: p.unitPrice, isForSale: true, productName: p.productName },
      create: {
        ...p,
        location: 'Warehouse',
        installationDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 2 * 24 * 60 * 60 * 1000),
        status: 'ACTIVE',
        isForSale: true,
      },
    });
  }

  const allUsers = await prisma.user.findMany();
  for (const u of allUsers) {
    const norm = normalizeEmail(u.email);
    if (norm && norm !== u.email) {
      await prisma.user.update({ where: { id: u.id }, data: { email: norm } });
    }
  }

  console.log('Database seeded successfully!');
  console.log('Default admin:', admin.email, '(password: mukundwaa35)');
  console.log({ inspector: inspector.email, user: user.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
