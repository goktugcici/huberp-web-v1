var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { AccountType, FinanceDirection, PurchaseStatus, Role, StockMovementType } from '@prisma/client';
import { IsBoolean, IsDateString, IsEmail, IsEnum, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';
export class LoginDto {
    username;
    password;
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], LoginDto.prototype, "username", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], LoginDto.prototype, "password", void 0);
export class RefreshDto {
    refreshToken;
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], RefreshDto.prototype, "refreshToken", void 0);
export class LogoutDto {
    refreshToken;
}
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], LogoutDto.prototype, "refreshToken", void 0);
export class CreateAccountDto {
    code;
    name;
    type;
    taxNumber;
    email;
    phone;
    balance;
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateAccountDto.prototype, "code", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateAccountDto.prototype, "name", void 0);
__decorate([
    IsEnum(AccountType),
    __metadata("design:type", String)
], CreateAccountDto.prototype, "type", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateAccountDto.prototype, "taxNumber", void 0);
__decorate([
    IsOptional(),
    IsEmail(),
    __metadata("design:type", String)
], CreateAccountDto.prototype, "email", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateAccountDto.prototype, "phone", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    __metadata("design:type", Number)
], CreateAccountDto.prototype, "balance", void 0);
export class CreateProductDto {
    sku;
    name;
    category;
    unit;
    barcode;
    qrPayload;
    currentStock;
    minStock;
    unitCost;
    warehouseId;
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "sku", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "name", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "category", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "unit", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "barcode", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "qrPayload", void 0);
__decorate([
    IsNumber(),
    Min(0),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "currentStock", void 0);
__decorate([
    IsNumber(),
    Min(0),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "minStock", void 0);
__decorate([
    IsNumber(),
    Min(0),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "unitCost", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "warehouseId", void 0);
export class CreateWarehouseDto {
    code;
    name;
    location;
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateWarehouseDto.prototype, "code", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateWarehouseDto.prototype, "name", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateWarehouseDto.prototype, "location", void 0);
export class CreateStockMovementDto {
    productId;
    warehouseId;
    type;
    quantity;
    reason;
    reference;
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateStockMovementDto.prototype, "productId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateStockMovementDto.prototype, "warehouseId", void 0);
__decorate([
    IsEnum(StockMovementType),
    __metadata("design:type", String)
], CreateStockMovementDto.prototype, "type", void 0);
__decorate([
    IsNumber(),
    Min(0),
    __metadata("design:type", Number)
], CreateStockMovementDto.prototype, "quantity", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateStockMovementDto.prototype, "reason", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateStockMovementDto.prototype, "reference", void 0);
export class CreatePurchaseOrderDto {
    orderNo;
    supplierId;
    productId;
    warehouseId;
    quantity;
    unitPrice;
    status;
}
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreatePurchaseOrderDto.prototype, "orderNo", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreatePurchaseOrderDto.prototype, "supplierId", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreatePurchaseOrderDto.prototype, "productId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreatePurchaseOrderDto.prototype, "warehouseId", void 0);
__decorate([
    IsNumber(),
    Min(0.001),
    __metadata("design:type", Number)
], CreatePurchaseOrderDto.prototype, "quantity", void 0);
__decorate([
    IsNumber(),
    Min(0),
    __metadata("design:type", Number)
], CreatePurchaseOrderDto.prototype, "unitPrice", void 0);
__decorate([
    IsOptional(),
    IsEnum(PurchaseStatus),
    __metadata("design:type", String)
], CreatePurchaseOrderDto.prototype, "status", void 0);
export class CreateStockTransferDto {
    transferNo;
    productId;
    fromWarehouseId;
    toWarehouseId;
    quantity;
    note;
}
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateStockTransferDto.prototype, "transferNo", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateStockTransferDto.prototype, "productId", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateStockTransferDto.prototype, "fromWarehouseId", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateStockTransferDto.prototype, "toWarehouseId", void 0);
__decorate([
    IsNumber(),
    Min(0.001),
    __metadata("design:type", Number)
], CreateStockTransferDto.prototype, "quantity", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateStockTransferDto.prototype, "note", void 0);
export class CreateOfferDto {
    offerNo;
    customerId;
    productId;
    quantity;
    unitPrice;
}
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateOfferDto.prototype, "offerNo", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateOfferDto.prototype, "customerId", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateOfferDto.prototype, "productId", void 0);
__decorate([
    IsNumber(),
    Min(0.001),
    __metadata("design:type", Number)
], CreateOfferDto.prototype, "quantity", void 0);
__decorate([
    IsNumber(),
    Min(0),
    __metadata("design:type", Number)
], CreateOfferDto.prototype, "unitPrice", void 0);
export class CreateWorkOrderDto {
    orderNo;
    productId;
    quantity;
    plannedStart;
    plannedEnd;
    dueDate;
}
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateWorkOrderDto.prototype, "orderNo", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateWorkOrderDto.prototype, "productId", void 0);
__decorate([
    IsNumber(),
    Min(0.001),
    __metadata("design:type", Number)
], CreateWorkOrderDto.prototype, "quantity", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreateWorkOrderDto.prototype, "plannedStart", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreateWorkOrderDto.prototype, "plannedEnd", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreateWorkOrderDto.prototype, "dueDate", void 0);
export class CompleteWorkOrderDto {
    goodQuantity;
    scrapQuantity;
}
__decorate([
    IsNumber(),
    Min(0),
    __metadata("design:type", Number)
], CompleteWorkOrderDto.prototype, "goodQuantity", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    Min(0),
    __metadata("design:type", Number)
], CompleteWorkOrderDto.prototype, "scrapQuantity", void 0);
export class RejectInspectionDto {
    ncrNote;
}
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], RejectInspectionDto.prototype, "ncrNote", void 0);
export class CreateFinanceTransactionDto {
    code;
    direction;
    category;
    description;
    amount;
    reference;
}
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateFinanceTransactionDto.prototype, "code", void 0);
__decorate([
    IsEnum(FinanceDirection),
    __metadata("design:type", String)
], CreateFinanceTransactionDto.prototype, "direction", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateFinanceTransactionDto.prototype, "category", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateFinanceTransactionDto.prototype, "description", void 0);
__decorate([
    IsNumber(),
    Min(0),
    __metadata("design:type", Number)
], CreateFinanceTransactionDto.prototype, "amount", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateFinanceTransactionDto.prototype, "reference", void 0);
export class CreateUserDto {
    username;
    displayName;
    password;
    role;
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "username", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "displayName", void 0);
__decorate([
    IsString(),
    MinLength(10),
    __metadata("design:type", String)
], CreateUserDto.prototype, "password", void 0);
__decorate([
    IsEnum(Role),
    __metadata("design:type", String)
], CreateUserDto.prototype, "role", void 0);
export class CreateOeeRecordDto {
    workOrderId;
    machineName;
    shiftCode;
    plannedMinutes;
    runMinutes;
    idealCycleSeconds;
    totalUnits;
    goodUnits;
    recordedAt;
}
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateOeeRecordDto.prototype, "workOrderId", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateOeeRecordDto.prototype, "machineName", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateOeeRecordDto.prototype, "shiftCode", void 0);
__decorate([
    IsNumber(),
    Min(1),
    __metadata("design:type", Number)
], CreateOeeRecordDto.prototype, "plannedMinutes", void 0);
__decorate([
    IsNumber(),
    Min(0),
    __metadata("design:type", Number)
], CreateOeeRecordDto.prototype, "runMinutes", void 0);
__decorate([
    IsNumber(),
    Min(1),
    __metadata("design:type", Number)
], CreateOeeRecordDto.prototype, "idealCycleSeconds", void 0);
__decorate([
    IsNumber(),
    Min(0),
    __metadata("design:type", Number)
], CreateOeeRecordDto.prototype, "totalUnits", void 0);
__decorate([
    IsNumber(),
    Min(0),
    __metadata("design:type", Number)
], CreateOeeRecordDto.prototype, "goodUnits", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreateOeeRecordDto.prototype, "recordedAt", void 0);
export class TraceabilityScanDto {
    code;
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], TraceabilityScanDto.prototype, "code", void 0);
export class UpdateUserDto {
    displayName;
    role;
    password;
    active;
}
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "displayName", void 0);
__decorate([
    IsOptional(),
    IsEnum(Role),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "role", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MinLength(10),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "password", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateUserDto.prototype, "active", void 0);
