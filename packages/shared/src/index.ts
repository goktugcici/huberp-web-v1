export const HUBERP_VERSION = '1.0.0';
export const HUBERP_PRODUCT_NAME = 'HubERP Web';
export const HUBERP_DEFAULT_EDITION = 'Commercial Readiness';

export type DeploymentMode = 'DEMO' | 'PILOT' | 'PRODUCTION';
export type ReadinessStatus = 'ready' | 'attention' | 'planned';

export interface CommercialReadinessItem {
  key: string;
  label: string;
  status: ReadinessStatus;
  detail: string;
}

export interface CommercialReadinessSummary {
  product: string;
  version: string;
  edition: string;
  deploymentMode: DeploymentMode;
  customerName: string | null;
  installationId: string;
  generatedAt: string;
  counts: {
    users: number;
    accounts: number;
    products: number;
    warehouses: number;
    auditLogs: number;
  };
  items: CommercialReadinessItem[];
}

export const roles = ['ADMIN', 'MANAGER', 'SALES', 'PURCHASING', 'PRODUCTION', 'QUALITY', 'FINANCE', 'VIEWER'] as const;
export type Role = (typeof roles)[number];

export const moduleKeys = [
  'dashboard',
  'accounts',
  'inventory',
  'purchasing',
  'sales',
  'production',
  'quality',
  'finance',
  'reports',
  'audit'
] as const;
export type ModuleKey = (typeof moduleKeys)[number];

export type MoneyDirection = 'INCOME' | 'EXPENSE';
export type StockDirection = 'IN' | 'OUT' | 'ADJUSTMENT';
export type QualityStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';
export type OrderStatus = 'DRAFT' | 'OPEN' | 'APPROVED' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';

export interface ProductSnapshot {
  id: string;
  sku: string;
  name: string;
  currentStock: number;
  minStock: number;
  unitCost: number;
}

export interface BomComponent {
  componentProductId: string;
  quantity: number;
  unitCost: number;
}

export interface WorkOrderDemand {
  productId: string;
  quantity: number;
}

export interface MrpRequirement {
  productId: string;
  grossRequirement: number;
  onHand: number;
  netRequirement: number;
}

export interface OeeInput {
  plannedMinutes: number;
  runMinutes: number;
  idealCycleSeconds: number;
  totalUnits: number;
  goodUnits: number;
}

export interface OeeResult {
  availability: number;
  performance: number;
  quality: number;
  oee: number;
}

export const permissionsByRole: Record<Role, ModuleKey[]> = {
  ADMIN: [...moduleKeys],
  MANAGER: [...moduleKeys],
  SALES: ['dashboard', 'accounts', 'sales', 'finance', 'reports'],
  PURCHASING: ['dashboard', 'accounts', 'inventory', 'purchasing', 'reports'],
  PRODUCTION: ['dashboard', 'inventory', 'production', 'quality', 'reports'],
  QUALITY: ['dashboard', 'inventory', 'production', 'quality', 'reports'],
  FINANCE: ['dashboard', 'accounts', 'sales', 'purchasing', 'finance', 'reports'],
  VIEWER: ['dashboard', 'reports']
};

export function canAccess(role: Role, module: ModuleKey): boolean {
  return permissionsByRole[role]?.includes(module) ?? false;
}

export function calculateBomCost(components: BomComponent[]): number {
  return roundMoney(components.reduce((total, item) => total + item.quantity * item.unitCost, 0));
}

export function calculateMrpNetRequirements(
  demands: WorkOrderDemand[],
  products: ProductSnapshot[]
): MrpRequirement[] {
  const onHand = new Map(products.map((product) => [product.id, product.currentStock]));
  const gross = new Map<string, number>();

  for (const demand of demands) {
    gross.set(demand.productId, (gross.get(demand.productId) ?? 0) + demand.quantity);
  }

  return [...gross.entries()]
    .map(([productId, grossRequirement]) => {
      const available = onHand.get(productId) ?? 0;
      return {
        productId,
        grossRequirement,
        onHand: available,
        netRequirement: Math.max(0, grossRequirement - available)
      };
    })
    .sort((a, b) => b.netRequirement - a.netRequirement);
}

export function calculateOee(input: OeeInput): OeeResult {
  const availability = safeRatio(input.runMinutes, input.plannedMinutes);
  const expectedUnits = input.idealCycleSeconds > 0 ? (input.runMinutes * 60) / input.idealCycleSeconds : 0;
  const performance = safeRatio(input.totalUnits, expectedUnits);
  const quality = safeRatio(input.goodUnits, input.totalUnits);

  return {
    availability: roundPercent(availability),
    performance: roundPercent(Math.min(performance, 1)),
    quality: roundPercent(quality),
    oee: roundPercent(availability * Math.min(performance, 1) * quality)
  };
}

export function calculateFinanceNet(transactions: Array<{ direction: MoneyDirection; amount: number }>): number {
  return roundMoney(
    transactions.reduce((total, item) => total + (item.direction === 'INCOME' ? item.amount : -item.amount), 0)
  );
}

export function calculateStockDelta(currentQuantity: number, direction: StockDirection, quantity: number): number {
  if (!Number.isFinite(currentQuantity) || !Number.isFinite(quantity) || quantity < 0) return 0;
  if (direction === 'OUT') return -quantity;
  if (direction === 'ADJUSTMENT') return quantity - currentQuantity;
  return quantity;
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function safeRatio(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) return 0;
  return numerator / denominator;
}

function roundPercent(value: number): number {
  return Math.round(value * 10000) / 100;
}
