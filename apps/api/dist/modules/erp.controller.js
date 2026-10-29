var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { QualityStatus, Role } from '@prisma/client';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { Public } from '../auth/public.decorator.js';
import { Roles } from '../auth/roles.decorator.js';
import { ErpService } from './erp.service.js';
import { HUBERP_VERSION } from '@huberp/shared';
import { CompleteWorkOrderDto, CreateAccountDto, CreateFinanceTransactionDto, CreateOeeRecordDto, CreateOfferDto, CreateProductDto, CreatePurchaseOrderDto, CreateStockMovementDto, CreateStockTransferDto, CreateUserDto, CreateWarehouseDto, CreateWorkOrderDto, RejectInspectionDto, TraceabilityScanDto, UpdateUserDto } from './erp.dto.js';
let HealthController = class HealthController {
    health() {
        return { ok: true, service: 'HubERP API', version: HUBERP_VERSION };
    }
};
__decorate([
    Public(),
    Get(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], HealthController.prototype, "health", null);
HealthController = __decorate([
    ApiTags('health'),
    Controller('health')
], HealthController);
export { HealthController };
let SystemController = class SystemController {
    erp;
    constructor(erp) {
        this.erp = erp;
    }
    readiness() {
        return this.erp.commercialReadiness();
    }
};
__decorate([
    Roles(Role.ADMIN, Role.MANAGER),
    Get('readiness'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SystemController.prototype, "readiness", null);
SystemController = __decorate([
    ApiBearerAuth(),
    ApiTags('system'),
    Controller('system'),
    __metadata("design:paramtypes", [ErpService])
], SystemController);
export { SystemController };
let AccountsController = class AccountsController {
    erp;
    constructor(erp) {
        this.erp = erp;
    }
    list() {
        return this.erp.accounts();
    }
    create(body, user) {
        return this.erp.createAccount(body, user.sub);
    }
};
__decorate([
    Get(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AccountsController.prototype, "list", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.SALES, Role.FINANCE),
    Post(),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateAccountDto, Object]),
    __metadata("design:returntype", void 0)
], AccountsController.prototype, "create", null);
AccountsController = __decorate([
    ApiBearerAuth(),
    ApiTags('accounts'),
    Controller('accounts'),
    __metadata("design:paramtypes", [ErpService])
], AccountsController);
export { AccountsController };
let InventoryController = class InventoryController {
    erp;
    constructor(erp) {
        this.erp = erp;
    }
    products() {
        return this.erp.products();
    }
    createProduct(body, user) {
        return this.erp.createProduct(body, user.sub);
    }
    warehouses() {
        return this.erp.warehouses();
    }
    createWarehouse(body, user) {
        return this.erp.createWarehouse(body, user.sub);
    }
    balances() {
        return this.erp.inventoryBalances();
    }
    movements() {
        return this.erp.movements();
    }
    createMovement(body, user) {
        return this.erp.createMovement(body, user.sub);
    }
    transfers() {
        return this.erp.stockTransfers();
    }
    createTransfer(body, user) {
        return this.erp.createStockTransfer(body, user.sub);
    }
    completeTransfer(id, user) {
        return this.erp.completeStockTransfer(id, user.sub);
    }
    lowStock() {
        return this.erp.lowStock();
    }
};
__decorate([
    Get('products'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "products", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.PURCHASING, Role.PRODUCTION),
    Post('products'),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateProductDto, Object]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "createProduct", null);
__decorate([
    Get('warehouses'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "warehouses", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.PURCHASING, Role.PRODUCTION),
    Post('warehouses'),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateWarehouseDto, Object]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "createWarehouse", null);
__decorate([
    Get('balances'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "balances", null);
__decorate([
    Get('movements'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "movements", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.PURCHASING, Role.PRODUCTION),
    Post('movements'),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateStockMovementDto, Object]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "createMovement", null);
__decorate([
    Get('transfers'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "transfers", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.PURCHASING, Role.PRODUCTION),
    Post('transfers'),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateStockTransferDto, Object]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "createTransfer", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.PURCHASING, Role.PRODUCTION),
    Patch('transfers/:id/complete'),
    __param(0, Param('id')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "completeTransfer", null);
__decorate([
    Get('low-stock'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "lowStock", null);
InventoryController = __decorate([
    ApiBearerAuth(),
    ApiTags('inventory'),
    Controller('inventory'),
    __metadata("design:paramtypes", [ErpService])
], InventoryController);
export { InventoryController };
let PurchasingController = class PurchasingController {
    erp;
    constructor(erp) {
        this.erp = erp;
    }
    orders() {
        return this.erp.purchaseOrders();
    }
    create(body, user) {
        return this.erp.createPurchaseOrder(body, user.sub);
    }
    receive(id, user) {
        return this.erp.receivePurchaseOrder(id, user.sub);
    }
};
__decorate([
    Get('orders'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PurchasingController.prototype, "orders", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.PURCHASING),
    Post('orders'),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreatePurchaseOrderDto, Object]),
    __metadata("design:returntype", void 0)
], PurchasingController.prototype, "create", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.PURCHASING, Role.QUALITY),
    Patch('orders/:id/receive'),
    __param(0, Param('id')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PurchasingController.prototype, "receive", null);
PurchasingController = __decorate([
    ApiBearerAuth(),
    ApiTags('purchasing'),
    Controller('purchasing'),
    __metadata("design:paramtypes", [ErpService])
], PurchasingController);
export { PurchasingController };
let SalesController = class SalesController {
    erp;
    constructor(erp) {
        this.erp = erp;
    }
    offers() {
        return this.erp.offers();
    }
    createOffer(body, user) {
        return this.erp.createOffer(body, user.sub);
    }
    approve(id, user) {
        return this.erp.approveOffer(id, user.sub);
    }
    orders() {
        return this.erp.salesOrders();
    }
};
__decorate([
    Get('offers'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SalesController.prototype, "offers", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.SALES),
    Post('offers'),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateOfferDto, Object]),
    __metadata("design:returntype", void 0)
], SalesController.prototype, "createOffer", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.SALES),
    Patch('offers/:id/approve'),
    __param(0, Param('id')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], SalesController.prototype, "approve", null);
__decorate([
    Get('orders'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SalesController.prototype, "orders", null);
SalesController = __decorate([
    ApiBearerAuth(),
    ApiTags('sales'),
    Controller('sales'),
    __metadata("design:paramtypes", [ErpService])
], SalesController);
export { SalesController };
let ProductionController = class ProductionController {
    erp;
    constructor(erp) {
        this.erp = erp;
    }
    recipes() {
        return this.erp.recipes();
    }
    workOrders() {
        return this.erp.workOrders();
    }
    createWorkOrder(body, user) {
        return this.erp.createWorkOrder(body, user.sub);
    }
    start(id, user) {
        return this.erp.startWorkOrder(id, user.sub);
    }
    complete(id, body, user) {
        return this.erp.completeWorkOrder(id, body, user.sub);
    }
    mrp() {
        return this.erp.mrp();
    }
    schedule() {
        return this.erp.schedule();
    }
    oee() {
        return this.erp.oeeRecords();
    }
    oeeTrends() {
        return this.erp.oeeTrends();
    }
    createOee(body, user) {
        return this.erp.createOeeRecord(body, user.sub);
    }
};
__decorate([
    Get('recipes'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductionController.prototype, "recipes", null);
__decorate([
    Get('work-orders'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductionController.prototype, "workOrders", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.PRODUCTION),
    Post('work-orders'),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateWorkOrderDto, Object]),
    __metadata("design:returntype", void 0)
], ProductionController.prototype, "createWorkOrder", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.PRODUCTION),
    Patch('work-orders/:id/start'),
    __param(0, Param('id')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProductionController.prototype, "start", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.PRODUCTION),
    Patch('work-orders/:id/complete'),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CompleteWorkOrderDto, Object]),
    __metadata("design:returntype", void 0)
], ProductionController.prototype, "complete", null);
__decorate([
    Get('mrp'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductionController.prototype, "mrp", null);
__decorate([
    Get('schedule'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductionController.prototype, "schedule", null);
__decorate([
    Get('oee'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductionController.prototype, "oee", null);
__decorate([
    Get('oee/trends'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductionController.prototype, "oeeTrends", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.PRODUCTION),
    Post('oee'),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateOeeRecordDto, Object]),
    __metadata("design:returntype", void 0)
], ProductionController.prototype, "createOee", null);
ProductionController = __decorate([
    ApiBearerAuth(),
    ApiTags('production'),
    Controller('production'),
    __metadata("design:paramtypes", [ErpService])
], ProductionController);
export { ProductionController };
let QualityController = class QualityController {
    erp;
    constructor(erp) {
        this.erp = erp;
    }
    inspections() {
        return this.erp.inspections();
    }
    accept(id, user) {
        return this.erp.setInspectionStatus(id, QualityStatus.ACCEPTED, undefined, user.sub);
    }
    reject(id, body, user) {
        return this.erp.setInspectionStatus(id, QualityStatus.REJECTED, body.ncrNote, user.sub);
    }
};
__decorate([
    Get('inspections'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], QualityController.prototype, "inspections", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.QUALITY),
    Patch('inspections/:id/accept'),
    __param(0, Param('id')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], QualityController.prototype, "accept", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.QUALITY),
    Patch('inspections/:id/reject'),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, RejectInspectionDto, Object]),
    __metadata("design:returntype", void 0)
], QualityController.prototype, "reject", null);
QualityController = __decorate([
    ApiBearerAuth(),
    ApiTags('quality'),
    Controller('quality'),
    __metadata("design:paramtypes", [ErpService])
], QualityController);
export { QualityController };
let FinanceController = class FinanceController {
    erp;
    constructor(erp) {
        this.erp = erp;
    }
    transactions() {
        return this.erp.financeTransactions();
    }
    create(body, user) {
        return this.erp.createFinanceTransaction(body, user.sub);
    }
    summary() {
        return this.erp.financeSummary();
    }
};
__decorate([
    Get('transactions'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "transactions", null);
__decorate([
    Roles(Role.ADMIN, Role.MANAGER, Role.FINANCE),
    Post('transactions'),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateFinanceTransactionDto, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "create", null);
__decorate([
    Get('summary'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "summary", null);
FinanceController = __decorate([
    ApiBearerAuth(),
    ApiTags('finance'),
    Controller('finance'),
    __metadata("design:paramtypes", [ErpService])
], FinanceController);
export { FinanceController };
let ReportsController = class ReportsController {
    erp;
    constructor(erp) {
        this.erp = erp;
    }
    dashboard() {
        return this.erp.dashboard();
    }
    profitability() {
        return this.erp.profitability();
    }
    notifications() {
        return this.erp.notifications();
    }
};
__decorate([
    Get('dashboard'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "dashboard", null);
__decorate([
    Get('profitability'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "profitability", null);
__decorate([
    Get('notifications'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "notifications", null);
ReportsController = __decorate([
    ApiBearerAuth(),
    ApiTags('reports'),
    Controller('reports'),
    __metadata("design:paramtypes", [ErpService])
], ReportsController);
export { ReportsController };
let AuditController = class AuditController {
    erp;
    constructor(erp) {
        this.erp = erp;
    }
    logs() {
        return this.erp.auditLogs();
    }
};
__decorate([
    Roles(Role.ADMIN, Role.MANAGER),
    Get('logs'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AuditController.prototype, "logs", null);
AuditController = __decorate([
    ApiBearerAuth(),
    ApiTags('audit'),
    Controller('audit'),
    __metadata("design:paramtypes", [ErpService])
], AuditController);
export { AuditController };
let UsersController = class UsersController {
    erp;
    constructor(erp) {
        this.erp = erp;
    }
    list() {
        return this.erp.users();
    }
    create(body, user) {
        return this.erp.createUser(body, user.sub);
    }
    update(id, body, user) {
        return this.erp.updateUser(id, body, user.sub);
    }
};
__decorate([
    Get(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "list", null);
__decorate([
    Post(),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateUserDto, Object]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "create", null);
__decorate([
    Patch(':id'),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateUserDto, Object]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "update", null);
UsersController = __decorate([
    ApiBearerAuth(),
    ApiTags('users'),
    Controller('users'),
    Roles(Role.ADMIN),
    __metadata("design:paramtypes", [ErpService])
], UsersController);
export { UsersController };
let TraceabilityController = class TraceabilityController {
    erp;
    constructor(erp) {
        this.erp = erp;
    }
    lots() {
        return this.erp.lots();
    }
    scan(body) {
        return this.erp.traceabilitySearch(body.code);
    }
};
__decorate([
    Get('lots'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], TraceabilityController.prototype, "lots", null);
__decorate([
    Post('scan'),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [TraceabilityScanDto]),
    __metadata("design:returntype", void 0)
], TraceabilityController.prototype, "scan", null);
TraceabilityController = __decorate([
    ApiBearerAuth(),
    ApiTags('traceability'),
    Controller('traceability'),
    __metadata("design:paramtypes", [ErpService])
], TraceabilityController);
export { TraceabilityController };
