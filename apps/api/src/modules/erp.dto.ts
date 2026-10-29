import { AccountType, FinanceDirection, PurchaseStatus, Role, StockMovementType } from '@prisma/client';
import { IsBoolean, IsDateString, IsEmail, IsEnum, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class LoginDto {
  @IsString()
  username!: string;

  @IsString()
  password!: string;
}

export class RefreshDto {
  @IsString()
  refreshToken!: string;
}

export class LogoutDto {
  @IsOptional()
  @IsString()
  refreshToken?: string;
}

export class CreateAccountDto {
  @IsString()
  code!: string;

  @IsString()
  name!: string;

  @IsEnum(AccountType)
  type!: AccountType;

  @IsOptional()
  @IsString()
  taxNumber?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsNumber()
  balance?: number;
}

export class CreateProductDto {
  @IsString()
  sku!: string;

  @IsString()
  name!: string;

  @IsString()
  category!: string;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsString()
  barcode?: string;

  @IsOptional()
  @IsString()
  qrPayload?: string;

  @IsNumber()
  @Min(0)
  currentStock!: number;

  @IsNumber()
  @Min(0)
  minStock!: number;

  @IsNumber()
  @Min(0)
  unitCost!: number;

  @IsOptional()
  @IsString()
  warehouseId?: string;
}

export class CreateWarehouseDto {
  @IsString()
  code!: string;

  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  location?: string;
}

export class CreateStockMovementDto {
  @IsString()
  productId!: string;

  @IsOptional()
  @IsString()
  warehouseId?: string;

  @IsEnum(StockMovementType)
  type!: StockMovementType;

  @IsNumber()
  @Min(0)
  quantity!: number;

  @IsString()
  reason!: string;

  @IsOptional()
  @IsString()
  reference?: string;
}

export class CreatePurchaseOrderDto {
  @IsOptional()
  @IsString()
  orderNo?: string;

  @IsString()
  supplierId!: string;

  @IsString()
  productId!: string;

  @IsOptional()
  @IsString()
  warehouseId?: string;

  @IsNumber()
  @Min(0.001)
  quantity!: number;

  @IsNumber()
  @Min(0)
  unitPrice!: number;

  @IsOptional()
  @IsEnum(PurchaseStatus)
  status?: PurchaseStatus;
}

export class CreateStockTransferDto {
  @IsOptional()
  @IsString()
  transferNo?: string;

  @IsString()
  productId!: string;

  @IsString()
  fromWarehouseId!: string;

  @IsString()
  toWarehouseId!: string;

  @IsNumber()
  @Min(0.001)
  quantity!: number;

  @IsOptional()
  @IsString()
  note?: string;
}

export class CreateOfferDto {
  @IsOptional()
  @IsString()
  offerNo?: string;

  @IsString()
  customerId!: string;

  @IsString()
  productId!: string;

  @IsNumber()
  @Min(0.001)
  quantity!: number;

  @IsNumber()
  @Min(0)
  unitPrice!: number;
}

export class CreateWorkOrderDto {
  @IsOptional()
  @IsString()
  orderNo?: string;

  @IsString()
  productId!: string;

  @IsNumber()
  @Min(0.001)
  quantity!: number;

  @IsOptional()
  @IsDateString()
  plannedStart?: string;

  @IsOptional()
  @IsDateString()
  plannedEnd?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}

export class CompleteWorkOrderDto {
  @IsNumber()
  @Min(0)
  goodQuantity!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  scrapQuantity?: number;
}

export class RejectInspectionDto {
  @IsOptional()
  @IsString()
  ncrNote?: string;
}

export class CreateFinanceTransactionDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsEnum(FinanceDirection)
  direction!: FinanceDirection;

  @IsString()
  category!: string;

  @IsString()
  description!: string;

  @IsNumber()
  @Min(0)
  amount!: number;

  @IsOptional()
  @IsString()
  reference?: string;
}

export class CreateUserDto {
  @IsString()
  username!: string;

  @IsString()
  displayName!: string;

  @IsString()
  @MinLength(10)
  password!: string;

  @IsEnum(Role)
  role!: Role;
}

export class CreateOeeRecordDto {
  @IsOptional()
  @IsString()
  workOrderId?: string;

  @IsString()
  machineName!: string;

  @IsString()
  shiftCode!: string;

  @IsNumber()
  @Min(1)
  plannedMinutes!: number;

  @IsNumber()
  @Min(0)
  runMinutes!: number;

  @IsNumber()
  @Min(1)
  idealCycleSeconds!: number;

  @IsNumber()
  @Min(0)
  totalUnits!: number;

  @IsNumber()
  @Min(0)
  goodUnits!: number;

  @IsOptional()
  @IsDateString()
  recordedAt?: string;
}

export class TraceabilityScanDto {
  @IsString()
  code!: string;
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  displayName?: string;

  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @IsOptional()
  @IsString()
  @MinLength(10)
  password?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
