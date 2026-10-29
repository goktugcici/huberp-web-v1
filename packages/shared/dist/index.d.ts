export declare const HUBERP_VERSION = "1.0.0";
export declare const HUBERP_PRODUCT_NAME = "HubERP Web";
export declare const HUBERP_DEFAULT_EDITION = "Commercial Readiness";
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
export declare const roles: readonly ["ADMIN", "MANAGER", "SALES", "PURCHASING", "PRODUCTION", "QUALITY", "FINANCE", "VIEWER"];
export type Role = (typeof roles)[number];
export declare const moduleKeys: readonly ["dashboard", "accounts", "inventory", "purchasing", "sales", "production", "quality", "finance", "reports", "audit"];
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
export declare const permissionsByRole: Record<Role, ModuleKey[]>;
export declare function canAccess(role: Role, module: ModuleKey): boolean;
export declare function calculateBomCost(components: BomComponent[]): number;
export declare function calculateMrpNetRequirements(demands: WorkOrderDemand[], products: ProductSnapshot[]): MrpRequirement[];
export declare function calculateOee(input: OeeInput): OeeResult;
export declare function calculateFinanceNet(transactions: Array<{
    direction: MoneyDirection;
    amount: number;
}>): number;
export declare function calculateStockDelta(currentQuantity: number, direction: StockDirection, quantity: number): number;
export declare function roundMoney(value: number): number;
