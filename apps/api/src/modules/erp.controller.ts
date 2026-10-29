import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { QualityStatus, Role } from '@prisma/client';
import { CurrentUser, RequestUser } from '../auth/current-user.decorator.js';
import { Public } from '../auth/public.decorator.js';
import { Roles } from '../auth/roles.decorator.js';
import { ErpService } from './erp.service.js';
import { HUBERP_VERSION } from '@huberp/shared';
import {
  CompleteWorkOrderDto,
  CreateAccountDto,
  CreateFinanceTransactionDto,
  CreateOeeRecordDto,
  CreateOfferDto,
  CreateProductDto,
  CreatePurchaseOrderDto,
  CreateStockMovementDto,
  CreateStockTransferDto,
  CreateUserDto,
  CreateWarehouseDto,
  CreateWorkOrderDto,
  RejectInspectionDto,
  TraceabilityScanDto,
  UpdateUserDto
} from './erp.dto.js';

@ApiTags('health')
@Controller('health')
export class HealthController {
  @Public()
  @Get()
  health() {
    return { ok: true, service: 'HubERP API', version: HUBERP_VERSION };
  }
}

@ApiBearerAuth()
@ApiTags('system')
@Controller('system')
export class SystemController {
  constructor(private readonly erp: ErpService) {}

  @Roles(Role.ADMIN, Role.MANAGER)
  @Get('readiness')
  readiness() {
    return this.erp.commercialReadiness();
  }
}

@ApiBearerAuth()
@ApiTags('accounts')
@Controller('accounts')
export class AccountsController {
  constructor(private readonly erp: ErpService) {}

  @Get()
  list() {
    return this.erp.accounts();
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.SALES, Role.FINANCE)
  @Post()
  create(@Body() body: CreateAccountDto, @CurrentUser() user: RequestUser) {
    return this.erp.createAccount(body, user.sub);
  }
}

@ApiBearerAuth()
@ApiTags('inventory')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly erp: ErpService) {}

  @Get('products')
  products() {
    return this.erp.products();
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.PURCHASING, Role.PRODUCTION)
  @Post('products')
  createProduct(@Body() body: CreateProductDto, @CurrentUser() user: RequestUser) {
    return this.erp.createProduct(body, user.sub);
  }

  @Get('warehouses')
  warehouses() {
    return this.erp.warehouses();
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.PURCHASING, Role.PRODUCTION)
  @Post('warehouses')
  createWarehouse(@Body() body: CreateWarehouseDto, @CurrentUser() user: RequestUser) {
    return this.erp.createWarehouse(body, user.sub);
  }

  @Get('balances')
  balances() {
    return this.erp.inventoryBalances();
  }

  @Get('movements')
  movements() {
    return this.erp.movements();
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.PURCHASING, Role.PRODUCTION)
  @Post('movements')
  createMovement(@Body() body: CreateStockMovementDto, @CurrentUser() user: RequestUser) {
    return this.erp.createMovement(body, user.sub);
  }

  @Get('transfers')
  transfers() {
    return this.erp.stockTransfers();
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.PURCHASING, Role.PRODUCTION)
  @Post('transfers')
  createTransfer(@Body() body: CreateStockTransferDto, @CurrentUser() user: RequestUser) {
    return this.erp.createStockTransfer(body, user.sub);
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.PURCHASING, Role.PRODUCTION)
  @Patch('transfers/:id/complete')
  completeTransfer(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.erp.completeStockTransfer(id, user.sub);
  }

  @Get('low-stock')
  lowStock() {
    return this.erp.lowStock();
  }
}

@ApiBearerAuth()
@ApiTags('purchasing')
@Controller('purchasing')
export class PurchasingController {
  constructor(private readonly erp: ErpService) {}

  @Get('orders')
  orders() {
    return this.erp.purchaseOrders();
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.PURCHASING)
  @Post('orders')
  create(@Body() body: CreatePurchaseOrderDto, @CurrentUser() user: RequestUser) {
    return this.erp.createPurchaseOrder(body, user.sub);
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.PURCHASING, Role.QUALITY)
  @Patch('orders/:id/receive')
  receive(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.erp.receivePurchaseOrder(id, user.sub);
  }
}

@ApiBearerAuth()
@ApiTags('sales')
@Controller('sales')
export class SalesController {
  constructor(private readonly erp: ErpService) {}

  @Get('offers')
  offers() {
    return this.erp.offers();
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.SALES)
  @Post('offers')
  createOffer(@Body() body: CreateOfferDto, @CurrentUser() user: RequestUser) {
    return this.erp.createOffer(body, user.sub);
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.SALES)
  @Patch('offers/:id/approve')
  approve(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.erp.approveOffer(id, user.sub);
  }

  @Get('orders')
  orders() {
    return this.erp.salesOrders();
  }
}

@ApiBearerAuth()
@ApiTags('production')
@Controller('production')
export class ProductionController {
  constructor(private readonly erp: ErpService) {}

  @Get('recipes')
  recipes() {
    return this.erp.recipes();
  }

  @Get('work-orders')
  workOrders() {
    return this.erp.workOrders();
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.PRODUCTION)
  @Post('work-orders')
  createWorkOrder(@Body() body: CreateWorkOrderDto, @CurrentUser() user: RequestUser) {
    return this.erp.createWorkOrder(body, user.sub);
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.PRODUCTION)
  @Patch('work-orders/:id/start')
  start(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.erp.startWorkOrder(id, user.sub);
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.PRODUCTION)
  @Patch('work-orders/:id/complete')
  complete(@Param('id') id: string, @Body() body: CompleteWorkOrderDto, @CurrentUser() user: RequestUser) {
    return this.erp.completeWorkOrder(id, body, user.sub);
  }

  @Get('mrp')
  mrp() {
    return this.erp.mrp();
  }

  @Get('schedule')
  schedule() {
    return this.erp.schedule();
  }

  @Get('oee')
  oee() {
    return this.erp.oeeRecords();
  }

  @Get('oee/trends')
  oeeTrends() {
    return this.erp.oeeTrends();
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.PRODUCTION)
  @Post('oee')
  createOee(@Body() body: CreateOeeRecordDto, @CurrentUser() user: RequestUser) {
    return this.erp.createOeeRecord(body, user.sub);
  }
}

@ApiBearerAuth()
@ApiTags('quality')
@Controller('quality')
export class QualityController {
  constructor(private readonly erp: ErpService) {}

  @Get('inspections')
  inspections() {
    return this.erp.inspections();
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.QUALITY)
  @Patch('inspections/:id/accept')
  accept(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.erp.setInspectionStatus(id, QualityStatus.ACCEPTED, undefined, user.sub);
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.QUALITY)
  @Patch('inspections/:id/reject')
  reject(@Param('id') id: string, @Body() body: RejectInspectionDto, @CurrentUser() user: RequestUser) {
    return this.erp.setInspectionStatus(id, QualityStatus.REJECTED, body.ncrNote, user.sub);
  }
}

@ApiBearerAuth()
@ApiTags('finance')
@Controller('finance')
export class FinanceController {
  constructor(private readonly erp: ErpService) {}

  @Get('transactions')
  transactions() {
    return this.erp.financeTransactions();
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.FINANCE)
  @Post('transactions')
  create(@Body() body: CreateFinanceTransactionDto, @CurrentUser() user: RequestUser) {
    return this.erp.createFinanceTransaction(body, user.sub);
  }

  @Get('summary')
  summary() {
    return this.erp.financeSummary();
  }
}

@ApiBearerAuth()
@ApiTags('reports')
@Controller('reports')
export class ReportsController {
  constructor(private readonly erp: ErpService) {}

  @Get('dashboard')
  dashboard() {
    return this.erp.dashboard();
  }

  @Get('profitability')
  profitability() {
    return this.erp.profitability();
  }

  @Get('notifications')
  notifications() {
    return this.erp.notifications();
  }
}

@ApiBearerAuth()
@ApiTags('audit')
@Controller('audit')
export class AuditController {
  constructor(private readonly erp: ErpService) {}

  @Roles(Role.ADMIN, Role.MANAGER)
  @Get('logs')
  logs() {
    return this.erp.auditLogs();
  }
}

@ApiBearerAuth()
@ApiTags('users')
@Controller('users')
@Roles(Role.ADMIN)
export class UsersController {
  constructor(private readonly erp: ErpService) {}

  @Get()
  list() {
    return this.erp.users();
  }

  @Post()
  create(@Body() body: CreateUserDto, @CurrentUser() user: RequestUser) {
    return this.erp.createUser(body, user.sub);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: UpdateUserDto, @CurrentUser() user: RequestUser) {
    return this.erp.updateUser(id, body, user.sub);
  }
}

@ApiBearerAuth()
@ApiTags('traceability')
@Controller('traceability')
export class TraceabilityController {
  constructor(private readonly erp: ErpService) {}

  @Get('lots')
  lots() {
    return this.erp.lots();
  }

  @Post('scan')
  scan(@Body() body: TraceabilityScanDto) {
    return this.erp.traceabilitySearch(body.code);
  }
}
