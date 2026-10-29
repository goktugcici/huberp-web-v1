var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { FinanceDirection, PurchaseStatus, QualityStatus, SalesStatus, TransferStatus, WorkOrderStatus } from '@prisma/client';
import { HUBERP_DEFAULT_EDITION, HUBERP_PRODUCT_NAME, HUBERP_VERSION, calculateFinanceNet, calculateMrpNetRequirements, calculateOee, calculateStockDelta } from '@huberp/shared';
import argon2 from 'argon2';
import { PrismaService } from '../common/prisma.service.js';
let ErpService = class ErpService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async commercialReadiness() {
        const [users, accounts, products, warehouses, auditLogs] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.account.count(),
            this.prisma.product.count(),
            this.prisma.warehouse.count(),
            this.prisma.auditLog.count()
        ]);
        const deploymentMode = deploymentModeFromEnv(process.env.HUBERP_DEPLOYMENT_MODE);
        const customerName = optionalString(process.env.HUBERP_CUSTOMER_NAME);
        const edition = optionalString(process.env.HUBERP_EDITION) ?? HUBERP_DEFAULT_EDITION;
        const installationId = optionalString(process.env.HUBERP_INSTALLATION_ID) ?? 'local-dev';
        const licenseKey = optionalString(process.env.HUBERP_LICENSE_KEY);
        const backupEnabled = process.env.HUBERP_BACKUP_ENABLED === 'true' || Boolean(optionalString(process.env.HUBERP_BACKUP_PATH));
        const importTemplatesReady = process.env.HUBERP_IMPORT_TEMPLATES_READY === 'true';
        const items = [
            {
                key: 'database',
                label: 'PostgreSQL veri tabani',
                status: 'ready',
                detail: `${accounts} cari, ${products} stok kalemi, ${warehouses} depo`
            },
            {
                key: 'admin-user',
                label: 'Ilk admin ve RBAC',
                status: users > 0 ? 'ready' : 'attention',
                detail: users > 0 ? `${users} kullanici kayitli` : 'Canli kurulum icin ilk admin olusturulmali'
            },
            {
                key: 'audit',
                label: 'Audit log',
                status: auditLogs > 0 ? 'ready' : 'attention',
                detail: auditLogs > 0 ? `${auditLogs} islem kaydi var` : 'Canli islem akislari audit kaydi uretmeli'
            },
            {
                key: 'deployment-mode',
                label: 'Canli/demo mod ayrimi',
                status: deploymentMode === 'PRODUCTION' ? 'ready' : 'attention',
                detail: `Mevcut mod: ${deploymentMode}`
            },
            {
                key: 'customer-license',
                label: 'Musteri lisans bilgisi',
                status: customerName && licenseKey ? 'ready' : 'attention',
                detail: customerName && licenseKey ? `${customerName} icin lisans tanimli` : 'HUBERP_CUSTOMER_NAME ve HUBERP_LICENSE_KEY tanimlanmali'
            },
            {
                key: 'backup',
                label: 'Yedekleme politikasi',
                status: backupEnabled ? 'ready' : 'attention',
                detail: backupEnabled ? 'Yedekleme ortami tanimli' : 'HUBERP_BACKUP_ENABLED veya HUBERP_BACKUP_PATH tanimlanmali'
            },
            {
                key: 'excel-import',
                label: 'Excel/CSV veri aktarimi',
                status: importTemplatesReady ? 'ready' : 'planned',
                detail: importTemplatesReady ? 'Import sablonlari canli kuruluma hazir' : 'Cari, urun ve stok acilis sablonlari hazirlanacak'
            },
            {
                key: 'legal-pack',
                label: 'KVKK ve satis evraklari',
                status: 'planned',
                detail: 'Sozlesme, veri isleme eki ve teklif sablonlari hukuk/mali musavir kontrolunden gecmeli'
            }
        ];
        return {
            product: HUBERP_PRODUCT_NAME,
            version: HUBERP_VERSION,
            edition,
            deploymentMode,
            customerName,
            installationId,
            generatedAt: new Date().toISOString(),
            counts: { users, accounts, products, warehouses, auditLogs },
            items
        };
    }
    async dashboard() {
        const [products, accounts, openPurchases, openWorkOrders, pendingQuality, finance] = await Promise.all([
            this.prisma.product.findMany(),
            this.prisma.account.findMany(),
            this.prisma.purchaseOrder.count({ where: { status: { in: [PurchaseStatus.REQUESTED, PurchaseStatus.ORDERED] } } }),
            this.prisma.workOrder.count({ where: { status: { in: [WorkOrderStatus.PLANNED, WorkOrderStatus.IN_PROGRESS] } } }),
            this.prisma.qualityInspection.count({ where: { status: QualityStatus.PENDING } }),
            this.prisma.financeTransaction.findMany({ select: { direction: true, amount: true } })
        ]);
        const lowStock = products.filter((product) => Number(product.currentStock) <= Number(product.minStock));
        const inventoryValue = products.reduce((total, product) => total + Number(product.currentStock) * Number(product.unitCost), 0);
        return this.normalize({
            version: 'HubERP Web 1.0',
            counts: {
                products: products.length,
                accounts: accounts.length,
                openPurchases,
                openWorkOrders,
                pendingQuality,
                lowStock: lowStock.length
            },
            kpis: {
                inventoryValue,
                financeNet: calculateFinanceNet(finance.map((item) => ({ direction: item.direction, amount: Number(item.amount) })))
            },
            lowStock
        });
    }
    accounts() {
        return this.prisma.account.findMany({ orderBy: { code: 'asc' } }).then((rows) => this.normalize(rows));
    }
    async createAccount(data, userId) {
        const account = await this.prisma.account.create({
            data: {
                code: String(data.code),
                name: String(data.name),
                type: data.type ?? 'CUSTOMER',
                taxNumber: optionalString(data.taxNumber),
                email: optionalString(data.email),
                phone: optionalString(data.phone),
                balance: decimal(data.balance)
            }
        });
        await this.audit(userId, 'accounts', 'CREATE', 'Account', account.id, null, account);
        return this.normalize(account);
    }
    async products() {
        const rows = await this.prisma.product.findMany({
            include: { warehouse: true, lots: true, balances: { include: { warehouse: true } } },
            orderBy: { sku: 'asc' }
        });
        return this.normalize(rows);
    }
    async createProduct(data, userId) {
        const product = await this.prisma.$transaction(async (tx) => {
            const warehouseId = optionalString(data.warehouseId) ?? (await this.defaultWarehouseId(tx));
            const currentStock = decimal(data.currentStock);
            const created = await tx.product.create({
                data: {
                    sku: String(data.sku),
                    name: String(data.name),
                    category: String(data.category ?? 'Genel'),
                    unit: String(data.unit ?? 'adet'),
                    barcode: optionalString(data.barcode),
                    qrPayload: optionalString(data.qrPayload) ?? `HUBERP:PRODUCT:${data.sku}`,
                    currentStock,
                    minStock: decimal(data.minStock),
                    unitCost: decimal(data.unitCost),
                    warehouseId
                }
            });
            if (warehouseId) {
                await this.setWarehouseBalance(tx, created.id, warehouseId, currentStock);
                if (currentStock > 0) {
                    await tx.stockMovement.create({
                        data: {
                            productId: created.id,
                            warehouseId,
                            type: 'IN',
                            quantity: currentStock,
                            reason: 'İlk stok',
                            reference: created.sku
                        }
                    });
                }
            }
            return created;
        });
        await this.audit(userId, 'inventory', 'CREATE', 'Product', product.id, null, product);
        return this.normalize(product);
    }
    warehouses() {
        return this.prisma.warehouse.findMany({ orderBy: { code: 'asc' } }).then((rows) => this.normalize(rows));
    }
    async createWarehouse(data, userId) {
        const warehouse = await this.prisma.warehouse.create({
            data: {
                code: String(data.code),
                name: String(data.name),
                location: optionalString(data.location)
            }
        });
        await this.audit(userId, 'inventory', 'CREATE', 'Warehouse', warehouse.id, null, warehouse);
        return this.normalize(warehouse);
    }
    movements() {
        return this.prisma.stockMovement
            .findMany({ include: { product: true, warehouse: true }, orderBy: { createdAt: 'desc' }, take: 100 })
            .then((rows) => this.normalize(rows));
    }
    async createMovement(data, userId) {
        const movement = await this.prisma.$transaction(async (tx) => {
            const product = await tx.product.findUnique({ where: { id: String(data.productId) } });
            if (!product)
                throw new NotFoundException('Product not found');
            const quantity = Number(data.quantity ?? 0);
            const type = data.type === 'OUT' ? 'OUT' : data.type === 'ADJUSTMENT' ? 'ADJUSTMENT' : 'IN';
            const warehouseId = optionalString(data.warehouseId) ?? product.warehouseId ?? (await this.defaultWarehouseId(tx));
            if (!warehouseId)
                throw new BadRequestException('Warehouse is required for stock movement');
            const warehouseStock = await this.warehouseBalance(tx, product.id, warehouseId);
            const stockDelta = calculateStockDelta(warehouseStock, type, quantity);
            if (type === 'OUT' && warehouseStock < quantity)
                throw new BadRequestException('Insufficient warehouse stock');
            const created = await tx.stockMovement.create({
                data: {
                    productId: product.id,
                    warehouseId,
                    type,
                    quantity,
                    reason: String(data.reason ?? 'Manuel hareket'),
                    reference: optionalString(data.reference)
                }
            });
            await this.incrementWarehouseBalance(tx, product.id, warehouseId, stockDelta);
            await tx.product.update({
                where: { id: product.id },
                data: { currentStock: { increment: stockDelta } }
            });
            return created;
        });
        await this.audit(userId, 'inventory', 'CREATE', 'StockMovement', movement.id, null, movement);
        return this.normalize(movement);
    }
    inventoryBalances() {
        return this.prisma.inventoryBalance
            .findMany({
            include: { product: true, warehouse: true },
            orderBy: [{ warehouse: { code: 'asc' } }, { product: { sku: 'asc' } }]
        })
            .then((rows) => this.normalize(rows));
    }
    stockTransfers() {
        return this.prisma.stockTransfer
            .findMany({
            include: { product: true, fromWarehouse: true, toWarehouse: true },
            orderBy: { createdAt: 'desc' },
            take: 100
        })
            .then((rows) => this.normalize(rows));
    }
    async createStockTransfer(data, userId) {
        if (data.fromWarehouseId === data.toWarehouseId) {
            throw new BadRequestException('Transfer warehouses must be different');
        }
        const transfer = await this.prisma.$transaction(async (tx) => {
            const product = await tx.product.findUnique({ where: { id: String(data.productId) } });
            if (!product)
                throw new NotFoundException('Product not found');
            const sourceStock = await this.warehouseBalance(tx, product.id, data.fromWarehouseId);
            const quantity = decimal(data.quantity);
            if (sourceStock < quantity)
                throw new BadRequestException('Insufficient source warehouse stock');
            return tx.stockTransfer.create({
                data: {
                    transferNo: String(data.transferNo ?? nextCode('TRF')),
                    productId: product.id,
                    fromWarehouseId: data.fromWarehouseId,
                    toWarehouseId: data.toWarehouseId,
                    quantity,
                    note: optionalString(data.note)
                }
            });
        });
        await this.audit(userId, 'inventory', 'CREATE', 'StockTransfer', transfer.id, null, transfer);
        return this.normalize(transfer);
    }
    async completeStockTransfer(id, userId) {
        const result = await this.prisma.$transaction(async (tx) => {
            const transfer = await tx.stockTransfer.findUnique({ where: { id } });
            if (!transfer)
                throw new NotFoundException('Stock transfer not found');
            if (transfer.status === TransferStatus.COMPLETED)
                return transfer;
            const quantity = Number(transfer.quantity);
            const sourceStock = await this.warehouseBalance(tx, transfer.productId, transfer.fromWarehouseId);
            if (sourceStock < quantity)
                throw new BadRequestException('Insufficient source warehouse stock');
            await this.incrementWarehouseBalance(tx, transfer.productId, transfer.fromWarehouseId, -quantity);
            await this.incrementWarehouseBalance(tx, transfer.productId, transfer.toWarehouseId, quantity);
            await tx.stockMovement.createMany({
                data: [
                    {
                        productId: transfer.productId,
                        warehouseId: transfer.fromWarehouseId,
                        type: 'OUT',
                        quantity,
                        reason: 'Depo transfer çıkışı',
                        reference: transfer.transferNo
                    },
                    {
                        productId: transfer.productId,
                        warehouseId: transfer.toWarehouseId,
                        type: 'IN',
                        quantity,
                        reason: 'Depo transfer girişi',
                        reference: transfer.transferNo
                    }
                ]
            });
            await tx.traceabilityEvent.create({
                data: {
                    productId: transfer.productId,
                    stage: 'DEPO',
                    title: 'Depo transferi tamamlandı',
                    detail: `${transfer.transferNo} ile ${quantity} birim transfer edildi.`
                }
            });
            return tx.stockTransfer.update({
                where: { id },
                data: { status: TransferStatus.COMPLETED, completedAt: new Date() }
            });
        });
        await this.audit(userId, 'inventory', 'STATUS_CHANGE', 'StockTransfer', id, null, result);
        return this.normalize(result);
    }
    lowStock() {
        return this.prisma.product.findMany({ orderBy: { sku: 'asc' } }).then((products) => this.normalize(products.filter((product) => Number(product.currentStock) <= Number(product.minStock))));
    }
    purchaseOrders() {
        return this.prisma.purchaseOrder
            .findMany({ include: { supplier: true, product: true, warehouse: true }, orderBy: { createdAt: 'desc' } })
            .then((rows) => this.normalize(rows));
    }
    async createPurchaseOrder(data, userId) {
        const order = await this.prisma.purchaseOrder.create({
            data: {
                orderNo: String(data.orderNo ?? nextCode('PO')),
                supplierId: String(data.supplierId),
                productId: String(data.productId),
                warehouseId: optionalString(data.warehouseId),
                quantity: decimal(data.quantity),
                unitPrice: decimal(data.unitPrice),
                status: data.status ?? PurchaseStatus.REQUESTED
            }
        });
        await this.audit(userId, 'purchasing', 'CREATE', 'PurchaseOrder', order.id, null, order);
        return this.normalize(order);
    }
    async receivePurchaseOrder(id, userId) {
        const result = await this.prisma.$transaction(async (tx) => {
            const order = await tx.purchaseOrder.findUnique({ where: { id }, include: { product: true } });
            if (!order)
                throw new NotFoundException('Purchase order not found');
            if (order.status === PurchaseStatus.RECEIVED)
                return order;
            const updated = await tx.purchaseOrder.update({ where: { id }, data: { status: PurchaseStatus.RECEIVED } });
            const warehouseId = order.warehouseId ?? order.product.warehouseId ?? (await this.defaultWarehouseId(tx));
            if (!warehouseId)
                throw new BadRequestException('Warehouse is required for purchase receiving');
            const quantity = Number(order.quantity);
            await this.incrementWarehouseBalance(tx, order.productId, warehouseId, quantity);
            await tx.product.update({ where: { id: order.productId }, data: { currentStock: { increment: order.quantity } } });
            await tx.stockMovement.create({
                data: {
                    productId: order.productId,
                    warehouseId,
                    type: 'IN',
                    quantity: order.quantity,
                    reason: 'Satınalma mal kabul',
                    reference: order.orderNo
                }
            });
            await tx.qualityInspection.create({
                data: {
                    inspectionNo: nextCode('QC'),
                    productId: order.productId,
                    quantity: order.quantity,
                    status: QualityStatus.PENDING
                }
            });
            await tx.financeTransaction.create({
                data: {
                    code: nextCode('FIN'),
                    direction: FinanceDirection.EXPENSE,
                    category: 'Satınalma',
                    description: `${order.orderNo} mal kabul`,
                    amount: Number(order.quantity) * Number(order.unitPrice),
                    reference: order.orderNo
                }
            });
            const lot = await tx.lot.create({
                data: {
                    lotNo: await this.uniqueLotNo(tx, `LOT-${order.orderNo}`),
                    productId: order.productId,
                    quantity: order.quantity,
                    note: 'Satınalma mal kabul'
                }
            });
            await tx.traceabilityEvent.create({
                data: {
                    productId: order.productId,
                    lotId: lot.id,
                    stage: 'SATINALMA',
                    title: 'Mal kabul tamamlandı',
                    detail: `${order.orderNo} ile ${quantity} birim stok girişi yapıldı.`
                }
            });
            return updated;
        });
        await this.audit(userId, 'purchasing', 'STATUS_CHANGE', 'PurchaseOrder', id, null, result);
        return this.normalize(result);
    }
    offers() {
        return this.prisma.salesOffer
            .findMany({ include: { customer: true, salesOrder: true }, orderBy: { createdAt: 'desc' } })
            .then((rows) => this.normalize(rows));
    }
    salesOrders() {
        return this.prisma.salesOrder
            .findMany({ include: { customer: true, offer: true }, orderBy: { createdAt: 'desc' } })
            .then((rows) => this.normalize(rows));
    }
    async createOffer(data, userId) {
        const offer = await this.prisma.salesOffer.create({
            data: {
                offerNo: String(data.offerNo ?? nextCode('SOF')),
                customerId: String(data.customerId),
                productId: String(data.productId),
                quantity: decimal(data.quantity),
                unitPrice: decimal(data.unitPrice),
                status: SalesStatus.SENT
            }
        });
        await this.audit(userId, 'sales', 'CREATE', 'SalesOffer', offer.id, null, offer);
        return this.normalize(offer);
    }
    async approveOffer(id, userId) {
        const result = await this.prisma.$transaction(async (tx) => {
            const offer = await tx.salesOffer.findUnique({ where: { id } });
            if (!offer)
                throw new NotFoundException('Offer not found');
            const approved = await tx.salesOffer.update({ where: { id }, data: { status: SalesStatus.APPROVED } });
            const order = await tx.salesOrder.create({
                data: {
                    orderNo: nextCode('ORD'),
                    customerId: offer.customerId,
                    offerId: offer.id,
                    productId: offer.productId,
                    quantity: offer.quantity,
                    unitPrice: offer.unitPrice,
                    status: SalesStatus.ORDERED
                }
            });
            await tx.financeTransaction.create({
                data: {
                    code: nextCode('FIN'),
                    direction: FinanceDirection.INCOME,
                    category: 'Satış',
                    description: `${offer.offerNo} onaylı satış`,
                    amount: Number(offer.quantity) * Number(offer.unitPrice),
                    reference: order.orderNo
                }
            });
            return { offer: approved, order };
        });
        await this.audit(userId, 'sales', 'STATUS_CHANGE', 'SalesOffer', id, null, result);
        return this.normalize(result);
    }
    recipes() {
        return this.prisma.recipe
            .findMany({
            include: { product: true, components: { include: { componentProduct: true } } },
            orderBy: { code: 'asc' }
        })
            .then((rows) => this.normalize(rows));
    }
    workOrders() {
        return this.prisma.workOrder
            .findMany({ include: { product: true, inspections: true }, orderBy: { createdAt: 'desc' } })
            .then((rows) => this.normalize(rows));
    }
    async createWorkOrder(data, userId) {
        const workOrder = await this.prisma.workOrder.create({
            data: {
                orderNo: String(data.orderNo ?? nextCode('WO')),
                productId: String(data.productId),
                quantity: decimal(data.quantity),
                status: WorkOrderStatus.PLANNED,
                plannedStart: data.plannedStart ? new Date(data.plannedStart) : undefined,
                plannedEnd: data.plannedEnd ? new Date(data.plannedEnd) : undefined,
                dueDate: data.dueDate ? new Date(String(data.dueDate)) : undefined
            }
        });
        await this.audit(userId, 'production', 'CREATE', 'WorkOrder', workOrder.id, null, workOrder);
        return this.normalize(workOrder);
    }
    async startWorkOrder(id, userId) {
        const workOrder = await this.prisma.workOrder.update({
            where: { id },
            data: { status: WorkOrderStatus.IN_PROGRESS, actualStart: new Date() }
        });
        await this.prisma.traceabilityEvent.create({
            data: {
                productId: workOrder.productId,
                workOrderId: workOrder.id,
                stage: 'ÜRETİM',
                title: 'İş emri başlatıldı',
                detail: workOrder.orderNo
            }
        });
        await this.audit(userId, 'production', 'STATUS_CHANGE', 'WorkOrder', id, null, workOrder);
        return this.normalize(workOrder);
    }
    async completeWorkOrder(id, data, userId) {
        const result = await this.prisma.$transaction(async (tx) => {
            const workOrder = await tx.workOrder.findUnique({ where: { id }, include: { product: true } });
            if (!workOrder)
                throw new NotFoundException('Work order not found');
            if (workOrder.status === WorkOrderStatus.DONE)
                throw new BadRequestException('Work order already completed');
            const goodQuantity = decimal(data.goodQuantity ?? workOrder.quantity);
            const scrapQuantity = decimal(data.scrapQuantity ?? 0);
            const warehouseId = workOrder.product.warehouseId ?? (await this.defaultWarehouseId(tx));
            if (!warehouseId)
                throw new BadRequestException('Warehouse is required for production receipt');
            const updated = await tx.workOrder.update({
                where: { id },
                data: { goodQuantity, scrapQuantity, status: WorkOrderStatus.DONE, actualEnd: new Date() }
            });
            await this.incrementWarehouseBalance(tx, workOrder.productId, warehouseId, goodQuantity);
            await tx.product.update({ where: { id: workOrder.productId }, data: { currentStock: { increment: goodQuantity } } });
            await tx.stockMovement.create({
                data: {
                    productId: workOrder.productId,
                    warehouseId,
                    type: 'IN',
                    quantity: goodQuantity,
                    reason: 'Üretim tamamlandı',
                    reference: workOrder.orderNo
                }
            });
            await tx.qualityInspection.create({
                data: {
                    inspectionNo: nextCode('QC'),
                    productId: workOrder.productId,
                    workOrderId: workOrder.id,
                    quantity: goodQuantity,
                    status: QualityStatus.PENDING
                }
            });
            const lot = await tx.lot.create({
                data: {
                    lotNo: await this.uniqueLotNo(tx, `LOT-${workOrder.orderNo}`),
                    productId: workOrder.productId,
                    quantity: goodQuantity,
                    note: 'Üretim tamamlandı'
                }
            });
            await tx.traceabilityEvent.create({
                data: {
                    productId: workOrder.productId,
                    lotId: lot.id,
                    workOrderId: workOrder.id,
                    stage: 'ÜRETİM',
                    title: 'İş emri tamamlandı',
                    detail: `${Number(goodQuantity)} sağlam, ${Number(scrapQuantity)} fire`
                }
            });
            return updated;
        });
        await this.audit(userId, 'production', 'STATUS_CHANGE', 'WorkOrder', id, null, result);
        return this.normalize(result);
    }
    async mrp() {
        const [orders, products] = await Promise.all([
            this.prisma.workOrder.findMany({ where: { status: { in: [WorkOrderStatus.PLANNED, WorkOrderStatus.IN_PROGRESS] } } }),
            this.prisma.product.findMany()
        ]);
        const requirements = calculateMrpNetRequirements(orders.map((order) => ({ productId: order.productId, quantity: Number(order.quantity) })), products.map((product) => ({
            id: product.id,
            sku: product.sku,
            name: product.name,
            currentStock: Number(product.currentStock),
            minStock: Number(product.minStock),
            unitCost: Number(product.unitCost)
        })));
        return this.normalize({ generatedAt: new Date(), requirements });
    }
    async schedule() {
        const orders = await this.prisma.workOrder.findMany({
            include: { product: true },
            orderBy: [{ plannedStart: 'asc' }, { dueDate: 'asc' }, { createdAt: 'asc' }]
        });
        return this.normalize(orders.map((order) => ({
            id: order.id,
            orderNo: order.orderNo,
            productName: order.product.name,
            quantity: order.quantity,
            status: order.status,
            plannedStart: order.plannedStart,
            plannedEnd: order.plannedEnd ?? order.dueDate,
            dueDate: order.dueDate,
            actualStart: order.actualStart,
            actualEnd: order.actualEnd
        })));
    }
    oeeRecords() {
        return this.prisma.oeeRecord
            .findMany({ include: { workOrder: { include: { product: true } } }, orderBy: { recordedAt: 'desc' } })
            .then((rows) => this.normalize(rows));
    }
    async oeeTrends() {
        const records = await this.prisma.oeeRecord.findMany({ orderBy: { recordedAt: 'asc' } });
        const machines = new Map();
        const days = new Map();
        for (const record of records) {
            const machineRows = machines.get(record.machineName) ?? [];
            machineRows.push(record);
            machines.set(record.machineName, machineRows);
            const dayKey = record.recordedAt.toISOString().slice(0, 10);
            const dayRows = days.get(dayKey) ?? [];
            dayRows.push(record);
            days.set(dayKey, dayRows);
        }
        const average = (rows, key) => rows.length ? Math.round((rows.reduce((sum, row) => sum + Number(row[key]), 0) / rows.length) * 100) / 100 : 0;
        return this.normalize({
            overallOee: average(records, 'oee'),
            recordCount: records.length,
            lastRecordedAt: records.at(-1)?.recordedAt ?? null,
            machines: [...machines.entries()]
                .map(([machineName, rows]) => ({
                machineName,
                recordCount: rows.length,
                availability: average(rows, 'availability'),
                performance: average(rows, 'performance'),
                quality: average(rows, 'quality'),
                oee: average(rows, 'oee'),
                lastOee: Number(rows.at(-1)?.oee ?? 0),
                lastRecordedAt: rows.at(-1)?.recordedAt ?? null
            }))
                .sort((a, b) => b.oee - a.oee),
            daily: [...days.entries()].map(([date, rows]) => ({
                date,
                availability: average(rows, 'availability'),
                performance: average(rows, 'performance'),
                quality: average(rows, 'quality'),
                oee: average(rows, 'oee')
            }))
        });
    }
    async createOeeRecord(data, userId) {
        const result = calculateOee({
            plannedMinutes: data.plannedMinutes,
            runMinutes: data.runMinutes,
            idealCycleSeconds: data.idealCycleSeconds,
            totalUnits: data.totalUnits,
            goodUnits: data.goodUnits
        });
        const record = await this.prisma.oeeRecord.create({
            data: {
                workOrderId: data.workOrderId,
                machineName: data.machineName,
                shiftCode: data.shiftCode,
                plannedMinutes: data.plannedMinutes,
                runMinutes: data.runMinutes,
                idealCycleSeconds: data.idealCycleSeconds,
                totalUnits: data.totalUnits,
                goodUnits: data.goodUnits,
                availability: result.availability,
                performance: result.performance,
                quality: result.quality,
                oee: result.oee,
                recordedAt: data.recordedAt ? new Date(data.recordedAt) : new Date()
            }
        });
        if (data.workOrderId) {
            const order = await this.prisma.workOrder.findUnique({ where: { id: data.workOrderId } });
            if (order) {
                await this.prisma.traceabilityEvent.create({
                    data: {
                        productId: order.productId,
                        workOrderId: order.id,
                        stage: 'OEE',
                        title: `${data.machineName} OEE kaydı`,
                        detail: `OEE ${result.oee}% | A ${result.availability}% P ${result.performance}% Q ${result.quality}%`
                    }
                });
            }
        }
        await this.audit(userId, 'production', 'CREATE', 'OeeRecord', record.id, null, record);
        return this.normalize(record);
    }
    inspections() {
        return this.prisma.qualityInspection
            .findMany({ include: { product: true, workOrder: true }, orderBy: { createdAt: 'desc' } })
            .then((rows) => this.normalize(rows));
    }
    async setInspectionStatus(id, status, ncrNote, userId) {
        const inspection = await this.prisma.qualityInspection.update({
            where: { id },
            data: { status, ncrNote: status === QualityStatus.REJECTED ? ncrNote ?? 'NCR kaydı oluşturuldu' : null }
        });
        await this.audit(userId, 'quality', 'STATUS_CHANGE', 'QualityInspection', id, null, inspection);
        return this.normalize(inspection);
    }
    financeTransactions() {
        return this.prisma.financeTransaction.findMany({ orderBy: { createdAt: 'desc' } }).then((rows) => this.normalize(rows));
    }
    async createFinanceTransaction(data, userId) {
        const transaction = await this.prisma.financeTransaction.create({
            data: {
                code: String(data.code ?? nextCode('FIN')),
                direction: data.direction === FinanceDirection.EXPENSE ? FinanceDirection.EXPENSE : FinanceDirection.INCOME,
                category: String(data.category ?? 'Genel'),
                description: String(data.description ?? 'Manuel finans hareketi'),
                amount: decimal(data.amount),
                reference: optionalString(data.reference)
            }
        });
        await this.audit(userId, 'finance', 'CREATE', 'FinanceTransaction', transaction.id, null, transaction);
        return this.normalize(transaction);
    }
    async financeSummary() {
        const transactions = await this.prisma.financeTransaction.findMany();
        const income = transactions
            .filter((item) => item.direction === FinanceDirection.INCOME)
            .reduce((sum, item) => sum + Number(item.amount), 0);
        const expense = transactions
            .filter((item) => item.direction === FinanceDirection.EXPENSE)
            .reduce((sum, item) => sum + Number(item.amount), 0);
        return this.normalize({ income, expense, net: income - expense });
    }
    async profitability() {
        const [products, orders] = await Promise.all([this.prisma.product.findMany(), this.prisma.salesOrder.findMany()]);
        const rows = products.map((product) => {
            const productOrders = orders.filter((order) => order.productId === product.id);
            const revenue = productOrders.reduce((sum, order) => sum + Number(order.quantity) * Number(order.unitPrice), 0);
            const estimatedCost = productOrders.reduce((sum, order) => sum + Number(order.quantity) * Number(product.unitCost), 0);
            const margin = revenue - estimatedCost;
            return {
                productId: product.id,
                sku: product.sku,
                name: product.name,
                revenue,
                estimatedCost,
                margin,
                marginRate: revenue > 0 ? Math.round((margin / revenue) * 10000) / 100 : 0
            };
        });
        return this.normalize(rows.sort((a, b) => b.margin - a.margin));
    }
    auditLogs() {
        return this.prisma.auditLog
            .findMany({ include: { user: { select: { username: true, displayName: true, role: true } } }, orderBy: { createdAt: 'desc' }, take: 200 })
            .then((rows) => this.normalize(rows));
    }
    notifications() {
        return this.prisma.notification.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }).then((rows) => this.normalize(rows));
    }
    lots() {
        return this.prisma.lot
            .findMany({ include: { product: true, traceabilityEvents: { orderBy: { eventAt: 'desc' } } }, orderBy: { createdAt: 'desc' } })
            .then((rows) => this.normalize(rows));
    }
    async traceabilitySearch(code) {
        const normalizedCode = normalizeScanCode(code);
        const lot = await this.prisma.lot.findUnique({
            where: { lotNo: normalizedCode },
            include: { product: true, traceabilityEvents: { orderBy: { eventAt: 'desc' }, include: { workOrder: true } } }
        });
        if (lot)
            return this.normalize({ matchType: 'LOT', lot, product: lot.product, events: lot.traceabilityEvents });
        const product = await this.prisma.product.findFirst({
            where: {
                OR: [{ sku: normalizedCode }, { barcode: normalizedCode }, { qrPayload: normalizedCode }]
            },
            include: {
                lots: true,
                traceabilityEvents: { orderBy: { eventAt: 'desc' }, include: { workOrder: true, lot: true } }
            }
        });
        if (product)
            return this.normalize({ matchType: 'PRODUCT', product, lots: product.lots, events: product.traceabilityEvents });
        throw new NotFoundException('No traceability match found');
    }
    users() {
        return this.prisma.user
            .findMany({
            select: {
                id: true,
                username: true,
                displayName: true,
                role: true,
                active: true,
                createdAt: true,
                updatedAt: true
            },
            orderBy: { username: 'asc' }
        })
            .then((rows) => this.normalize(rows));
    }
    async createUser(data, actorId) {
        const created = await this.prisma.user.create({
            data: {
                username: data.username,
                displayName: data.displayName,
                role: data.role,
                passwordHash: await argon2.hash(data.password, { type: argon2.argon2id })
            },
            select: {
                id: true,
                username: true,
                displayName: true,
                role: true,
                active: true,
                createdAt: true,
                updatedAt: true
            }
        });
        await this.audit(actorId, 'users', 'CREATE', 'User', created.id, null, created);
        return this.normalize(created);
    }
    async updateUser(id, data, actorId) {
        const before = await this.prisma.user.findUnique({
            where: { id },
            select: { id: true, username: true, displayName: true, role: true, active: true }
        });
        if (!before)
            throw new NotFoundException('User not found');
        const updated = await this.prisma.user.update({
            where: { id },
            data: {
                displayName: data.displayName,
                role: data.role,
                active: data.active,
                passwordHash: data.password ? await argon2.hash(data.password, { type: argon2.argon2id }) : undefined
            },
            select: {
                id: true,
                username: true,
                displayName: true,
                role: true,
                active: true,
                createdAt: true,
                updatedAt: true
            }
        });
        await this.audit(actorId, 'users', 'UPDATE', 'User', id, before, updated);
        return this.normalize(updated);
    }
    async defaultWarehouseId(tx) {
        const warehouse = await tx.warehouse.findFirst({ orderBy: { code: 'asc' }, select: { id: true } });
        return warehouse?.id;
    }
    async warehouseBalance(tx, productId, warehouseId) {
        const balance = await tx.inventoryBalance.findUnique({
            where: { productId_warehouseId: { productId, warehouseId } },
            select: { quantity: true }
        });
        return Number(balance?.quantity ?? 0);
    }
    async setWarehouseBalance(tx, productId, warehouseId, quantity) {
        await tx.inventoryBalance.upsert({
            where: { productId_warehouseId: { productId, warehouseId } },
            create: { productId, warehouseId, quantity },
            update: { quantity }
        });
    }
    async incrementWarehouseBalance(tx, productId, warehouseId, delta) {
        await tx.inventoryBalance.upsert({
            where: { productId_warehouseId: { productId, warehouseId } },
            create: { productId, warehouseId, quantity: delta },
            update: { quantity: { increment: delta } }
        });
    }
    async uniqueLotNo(tx, base) {
        const existing = await tx.lot.count({ where: { lotNo: base } });
        if (!existing)
            return base;
        return `${base}-${existing + 1}`;
    }
    async audit(userId, module, action, entity, entityId, before, after) {
        await this.prisma.auditLog.create({
            data: {
                userId,
                module,
                action,
                entity,
                entityId,
                before: before,
                after: after
            }
        });
    }
    normalize(value) {
        if (value instanceof Date)
            return value.toISOString();
        if (Array.isArray(value))
            return value.map((item) => this.normalize(item));
        if (value && typeof value === 'object') {
            if ('toNumber' in value && typeof value.toNumber === 'function') {
                return value.toNumber();
            }
            return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, this.normalize(item)]));
        }
        return value;
    }
};
ErpService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], ErpService);
export { ErpService };
function decimal(value) {
    const parsed = Number(value ?? 0);
    return Number.isFinite(parsed) ? parsed : 0;
}
function optionalString(value) {
    if (value === null || value === undefined || value === '')
        return undefined;
    return String(value);
}
function deploymentModeFromEnv(value) {
    const normalized = String(value ?? 'DEMO').trim().toUpperCase();
    if (normalized === 'PRODUCTION' || normalized === 'PILOT')
        return normalized;
    return 'DEMO';
}
function normalizeScanCode(value) {
    const cleaned = value.trim().replace(/[\r\n\t]/g, '');
    const productPrefix = 'HUBERP:PRODUCT:';
    const lotPrefix = 'HUBERP:LOT:';
    if (cleaned.startsWith(productPrefix))
        return cleaned.slice(productPrefix.length);
    if (cleaned.startsWith(lotPrefix))
        return cleaned.slice(lotPrefix.length);
    return cleaned;
}
function nextCode(prefix) {
    const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
    const suffix = Math.floor(Math.random() * 900 + 100);
    return `${prefix}-${stamp}-${suffix}`;
}
