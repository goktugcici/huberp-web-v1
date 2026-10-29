var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth/auth.controller.js';
import { AuthService } from './auth/auth.service.js';
import { JwtAuthGuard } from './auth/jwt-auth.guard.js';
import { RolesGuard } from './auth/roles.guard.js';
import { PrismaService } from './common/prisma.service.js';
import { AccountsController, AuditController, FinanceController, HealthController, InventoryController, ProductionController, PurchasingController, QualityController, ReportsController, SalesController, SystemController, TraceabilityController, UsersController } from './modules/erp.controller.js';
import { ErpService } from './modules/erp.service.js';
let AppModule = class AppModule {
};
AppModule = __decorate([
    Module({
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
], AppModule);
export { AppModule };
