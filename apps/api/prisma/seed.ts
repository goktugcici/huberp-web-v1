import { PrismaClient, Role } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await argon2.hash('ChangeMe!2026', { type: argon2.argon2id });

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: { passwordHash, role: Role.ADMIN, active: true },
    create: {
      username: 'admin',
      displayName: 'Sistem Yöneticisi',
      passwordHash,
      role: Role.ADMIN
    }
  });

  await prisma.user.upsert({
    where: { username: 'uretim' },
    update: { role: Role.PRODUCTION, active: true },
    create: {
      username: 'uretim',
      displayName: 'Üretim Şefi',
      passwordHash: await argon2.hash('Uretim!2026', { type: argon2.argon2id }),
      role: Role.PRODUCTION
    }
  });

  const mainWarehouse = await prisma.warehouse.upsert({
    where: { code: 'MRK' },
    update: {},
    create: { code: 'MRK', name: 'Merkez Depo', location: 'Fabrika Ana Depo' }
  });

  const productionWarehouse = await prisma.warehouse.upsert({
    where: { code: 'URT' },
    update: {},
    create: { code: 'URT', name: 'Üretim Sahası', location: 'Hat Yanı Stok' }
  });

  const steel = await prisma.product.upsert({
    where: { sku: 'STK-001' },
    update: {},
    create: {
      sku: 'STK-001',
      name: 'Çelik Mil',
      category: 'Hammadde',
      unit: 'adet',
      barcode: '8690001000001',
      qrPayload: 'HUBERP:PRODUCT:STK-001',
      currentStock: 120,
      minStock: 50,
      unitCost: 185,
      warehouseId: mainWarehouse.id
    }
  });

  const bolt = await prisma.product.upsert({
    where: { sku: 'STK-002' },
    update: {},
    create: {
      sku: 'STK-002',
      name: 'M8 Civata',
      category: 'Hırdavat',
      unit: 'adet',
      barcode: '8690001000002',
      qrPayload: 'HUBERP:PRODUCT:STK-002',
      currentStock: 2500,
      minStock: 500,
      unitCost: 5,
      warehouseId: mainWarehouse.id
    }
  });

  const housing = await prisma.product.upsert({
    where: { sku: 'STK-003' },
    update: {},
    create: {
      sku: 'STK-003',
      name: 'Alüminyum Kasa',
      category: 'Döküm',
      unit: 'adet',
      barcode: '8690001000003',
      qrPayload: 'HUBERP:PRODUCT:STK-003',
      currentStock: 80,
      minStock: 20,
      unitCost: 2100,
      warehouseId: mainWarehouse.id
    }
  });

  const valve = await prisma.product.upsert({
    where: { sku: 'MAM-001' },
    update: {},
    create: {
      sku: 'MAM-001',
      name: 'Hidrolik Vana Seti',
      category: 'Mamül',
      unit: 'adet',
      barcode: '8690002000001',
      qrPayload: 'HUBERP:PRODUCT:MAM-001',
      currentStock: 18,
      minStock: 12,
      unitCost: 2680,
      warehouseId: productionWarehouse.id
    }
  });

  await prisma.inventoryBalance.upsert({
    where: { productId_warehouseId: { productId: steel.id, warehouseId: mainWarehouse.id } },
    update: { quantity: 120 },
    create: { productId: steel.id, warehouseId: mainWarehouse.id, quantity: 120 }
  });

  await prisma.inventoryBalance.upsert({
    where: { productId_warehouseId: { productId: bolt.id, warehouseId: mainWarehouse.id } },
    update: { quantity: 2500 },
    create: { productId: bolt.id, warehouseId: mainWarehouse.id, quantity: 2500 }
  });

  await prisma.inventoryBalance.upsert({
    where: { productId_warehouseId: { productId: housing.id, warehouseId: mainWarehouse.id } },
    update: { quantity: 80 },
    create: { productId: housing.id, warehouseId: mainWarehouse.id, quantity: 80 }
  });

  await prisma.inventoryBalance.upsert({
    where: { productId_warehouseId: { productId: valve.id, warehouseId: productionWarehouse.id } },
    update: { quantity: 18 },
    create: { productId: valve.id, warehouseId: productionWarehouse.id, quantity: 18 }
  });

  await prisma.stockTransfer.upsert({
    where: { transferNo: 'TRF-2026-0001' },
    update: {},
    create: {
      transferNo: 'TRF-2026-0001',
      productId: steel.id,
      fromWarehouseId: mainWarehouse.id,
      toWarehouseId: productionWarehouse.id,
      quantity: 20,
      status: 'REQUESTED',
      note: 'Üretim hattı besleme talebi'
    }
  });

  await prisma.lot.upsert({
    where: { lotNo: 'LOT-STK-001-A' },
    update: {},
    create: { lotNo: 'LOT-STK-001-A', productId: steel.id, quantity: 75, note: 'Nisan 2026 giriş' }
  });

  const valveLot = await prisma.lot.upsert({
    where: { lotNo: 'LOT-MAM-001-A' },
    update: {},
    create: { lotNo: 'LOT-MAM-001-A', productId: valve.id, quantity: 18, note: 'Mayıs 2026 üretim lotu' }
  });

  await prisma.account.upsert({
    where: { code: 'CAR-001' },
    update: {},
    create: {
      code: 'CAR-001',
      name: 'Anka Makina A.Ş.',
      type: 'CUSTOMER',
      taxNumber: '1234567890',
      email: 'satinalma@ankamakina.test',
      balance: 184500
    }
  });

  const supplier = await prisma.account.upsert({
    where: { code: 'TED-001' },
    update: {},
    create: {
      code: 'TED-001',
      name: 'Ege Metal Sanayi',
      type: 'SUPPLIER',
      taxNumber: '9876543210',
      email: 'operasyon@egemetal.test',
      balance: -42000
    }
  });

  const customer = await prisma.account.findUniqueOrThrow({ where: { code: 'CAR-001' } });

  const recipe = await prisma.recipe.upsert({
    where: { code: 'REC-MAM-001' },
    update: {},
    create: { code: 'REC-MAM-001', productId: valve.id, name: 'Hidrolik Vana Reçetesi' }
  });

  await prisma.recipeComponent.deleteMany({ where: { recipeId: recipe.id } });
  await prisma.recipeComponent.createMany({
    data: [
      { recipeId: recipe.id, componentProductId: steel.id, quantity: 1 },
      { recipeId: recipe.id, componentProductId: bolt.id, quantity: 6 },
      { recipeId: recipe.id, componentProductId: housing.id, quantity: 1 }
    ]
  });

  await prisma.purchaseOrder.upsert({
    where: { orderNo: 'PO-2026-0001' },
    update: {},
    create: {
      orderNo: 'PO-2026-0001',
      supplierId: supplier.id,
      productId: steel.id,
      warehouseId: mainWarehouse.id,
      quantity: 80,
      unitPrice: 178,
      status: 'ORDERED'
    }
  });

  const offer = await prisma.salesOffer.upsert({
    where: { offerNo: 'SOF-2026-0001' },
    update: {},
    create: {
      offerNo: 'SOF-2026-0001',
      customerId: customer.id,
      productId: valve.id,
      quantity: 20,
      unitPrice: 4250,
      status: 'APPROVED'
    }
  });

  await prisma.salesOrder.upsert({
    where: { orderNo: 'ORD-2026-0001' },
    update: {},
    create: {
      orderNo: 'ORD-2026-0001',
      customerId: customer.id,
      offerId: offer.id,
      productId: valve.id,
      quantity: 20,
      unitPrice: 4250,
      status: 'ORDERED'
    }
  });

  const workOrder = await prisma.workOrder.upsert({
    where: { orderNo: 'WO-2026-0001' },
    update: {},
    create: {
      orderNo: 'WO-2026-0001',
      productId: valve.id,
      quantity: 20,
      status: 'IN_PROGRESS',
      plannedStart: new Date('2026-05-12T08:00:00.000Z'),
      plannedEnd: new Date('2026-05-13T16:00:00.000Z'),
      dueDate: new Date('2026-05-15T15:00:00.000Z')
    }
  });

  await prisma.oeeRecord.create({
    data: {
      workOrderId: workOrder.id,
      machineName: 'CNC-01',
      shiftCode: 'A',
      plannedMinutes: 480,
      runMinutes: 420,
      idealCycleSeconds: 60,
      totalUnits: 390,
      goodUnits: 370,
      availability: 87.5,
      performance: 92.86,
      quality: 94.87,
      oee: 77.08,
      recordedAt: new Date('2026-05-12T16:30:00.000Z')
    }
  });

  await prisma.traceabilityEvent.createMany({
    data: [
      {
        productId: valve.id,
        lotId: valveLot.id,
        workOrderId: workOrder.id,
        stage: 'ÜRETİM',
        title: 'İş emri başlatıldı',
        detail: 'WO-2026-0001 için CNC-01 hattında üretim başladı.',
        eventAt: new Date('2026-05-12T08:00:00.000Z')
      },
      {
        productId: valve.id,
        lotId: valveLot.id,
        workOrderId: workOrder.id,
        stage: 'OEE',
        title: 'Vardiya OEE kaydı',
        detail: 'A vardiyası OEE: 77.08%',
        eventAt: new Date('2026-05-12T16:30:00.000Z')
      },
      {
        productId: steel.id,
        lotId: null,
        workOrderId: workOrder.id,
        stage: 'BOM',
        title: 'Çelik mil reçete tüketimi planlandı',
        detail: 'Hidrolik vana reçetesi için hammadde kontrolü.',
        eventAt: new Date('2026-05-12T09:00:00.000Z')
      }
    ]
  });

  await prisma.qualityInspection.upsert({
    where: { inspectionNo: 'QC-2026-0001' },
    update: {},
    create: {
      inspectionNo: 'QC-2026-0001',
      productId: valve.id,
      workOrderId: workOrder.id,
      quantity: 5,
      status: 'PENDING'
    }
  });

  await prisma.financeTransaction.upsert({
    where: { code: 'FIN-2026-0001' },
    update: {},
    create: {
      code: 'FIN-2026-0001',
      direction: 'INCOME',
      category: 'Satış',
      description: 'Anka Makina hidrolik vana siparişi',
      amount: 85000,
      reference: 'ORD-2026-0001'
    }
  });

  await prisma.financeTransaction.upsert({
    where: { code: 'FIN-2026-0002' },
    update: {},
    create: {
      code: 'FIN-2026-0002',
      direction: 'EXPENSE',
      category: 'Satınalma',
      description: 'Ege Metal çelik mil siparişi',
      amount: 14240,
      reference: 'PO-2026-0001'
    }
  });

  await prisma.notification.createMany({
    data: [
      { title: 'MRP Uyarısı', message: 'Hidrolik Vana Seti için net ihtiyaç kontrolü yapılmalı.', severity: 'warning' },
      { title: 'Kalite Kuyruğu', message: 'QC-2026-0001 muayene bekliyor.', severity: 'info' }
    ],
    skipDuplicates: true
  });

  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      module: 'system',
      action: 'CREATE',
      entity: 'Seed',
      after: { version: 'HubERP Web 1.0', source: 'legacy-demo-reference' }
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
