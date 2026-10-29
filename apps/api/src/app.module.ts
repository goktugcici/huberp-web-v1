import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth/auth.controller.js';
import { AuthService } from './auth/auth.service.js';
import { JwtAuthGuard } from './auth/jwt-auth.guard.js';
import { RolesGuard } from './auth/roles.guard.js';
import { PrismaService } from './common/prisma.service.js';
import {
  AccountsController,
  AuditController,
  FinanceController,
  HealthController,
  InventoryController,
  ProductionController,
  PurchasingController,
  QualityController,
  ReportsController,
  SalesController,
  SystemController,
  TraceabilityController,
  UsersController
} from './modules/erp.controller.js';
import { ErpService } from './modules/erp.service.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), JwtModule.register({ global: true })],
  controllers: [
    HealthController,
    AuthController,
    AccountsController,
    InventoryController,
    PurchasingController,
    SalesController,
    ProductionController,
    QualityController,
    FinanceController,
    ReportsController,
    AuditController,
    UsersController,
    SystemController,
    TraceabilityController
  ],
  providers: [
    PrismaService,
    AuthService,
    ErpService,
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard }
  ]
})
export class AppModule {}
