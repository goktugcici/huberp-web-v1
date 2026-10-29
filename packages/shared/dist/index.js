export const HUBERP_VERSION = '1.0.0';
export const HUBERP_PRODUCT_NAME = 'HubERP Web';
export const HUBERP_DEFAULT_EDITION = 'Commercial Readiness';
export const roles = ['ADMIN', 'MANAGER', 'SALES', 'PURCHASING', 'PRODUCTION', 'QUALITY', 'FINANCE', 'VIEWER'];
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
];
export const permissionsByRole = {
    ADMIN: [...moduleKeys],
    MANAGER: [...moduleKeys],
    SALES: ['dashboard', 'accounts', 'sales', 'finance', 'reports'],
    PURCHASING: ['dashboard', 'accounts', 'inventory', 'purchasing', 'reports'],
    PRODUCTION: ['dashboard', 'inventory', 'production', 'quality', 'reports'],
    QUALITY: ['dashboard', 'inventory', 'production', 'quality', 'reports'],
    FINANCE: ['dashboard', 'accounts', 'sales', 'purchasing', 'finance', 'reports'],
    VIEWER: ['dashboard', 'reports']
};
export function canAccess(role, module) {
    return permissionsByRole[role]?.includes(module) ?? false;
}
export function calculateBomCost(components) {
    return roundMoney(components.reduce((total, item) => total + item.quantity * item.unitCost, 0));
}
export function calculateMrpNetRequirements(demands, products) {
    const onHand = new Map(products.map((product) => [product.id, product.currentStock]));
    const gross = new Map();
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
export function calculateOee(input) {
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
export function calculateFinanceNet(transactions) {
    return roundMoney(transactions.reduce((total, item) => total + (item.direction === 'INCOME' ? item.amount : -item.amount), 0));
}
export function calculateStockDelta(currentQuantity, direction, quantity) {
    if (!Number.isFinite(currentQuantity) || !Number.isFinite(quantity) || quantity < 0)
        return 0;
    if (direction === 'OUT')
        return -quantity;
    if (direction === 'ADJUSTMENT')
        return quantity - currentQuantity;
    return quantity;
}
export function roundMoney(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
}
function safeRatio(numerator, denominator) {
    if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0)
        return 0;
    return numerator / denominator;
}
function roundPercent(value) {
    return Math.round(value * 10000) / 100;
}
