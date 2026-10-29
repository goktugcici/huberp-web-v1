import { describe, expect, it } from 'vitest';
import { calculateBomCost, calculateFinanceNet, calculateMrpNetRequirements, calculateOee, calculateStockDelta, canAccess } from './index';
describe('shared ERP calculations', () => {
    it('calculates BOM cost from component quantities', () => {
        expect(calculateBomCost([
            { componentProductId: 'steel', quantity: 2, unitCost: 35.25 },
            { componentProductId: 'bolt', quantity: 8, unitCost: 1.5 }
        ])).toBe(82.5);
    });
    it('calculates net MRP requirements from demand and on-hand stock', () => {
        expect(calculateMrpNetRequirements([
            { productId: 'A', quantity: 10 },
            { productId: 'A', quantity: 7 },
            { productId: 'B', quantity: 2 }
        ], [
            { id: 'A', sku: 'A', name: 'A', currentStock: 12, minStock: 5, unitCost: 1 },
            { id: 'B', sku: 'B', name: 'B', currentStock: 5, minStock: 1, unitCost: 1 }
        ])).toEqual([
            { productId: 'A', grossRequirement: 17, onHand: 12, netRequirement: 5 },
            { productId: 'B', grossRequirement: 2, onHand: 5, netRequirement: 0 }
        ]);
    });
    it('calculates OEE from availability, performance and quality', () => {
        expect(calculateOee({
            plannedMinutes: 480,
            runMinutes: 420,
            idealCycleSeconds: 60,
            totalUnits: 390,
            goodUnits: 370
        }).oee).toBe(77.08);
    });
    it('calculates finance net and role permissions', () => {
        expect(calculateFinanceNet([{ direction: 'INCOME', amount: 500 }, { direction: 'EXPENSE', amount: 125.25 }])).toBe(374.75);
        expect(canAccess('QUALITY', 'quality')).toBe(true);
        expect(canAccess('QUALITY', 'finance')).toBe(false);
    });
    it('calculates warehouse stock deltas for movement types', () => {
        expect(calculateStockDelta(12, 'IN', 5)).toBe(5);
        expect(calculateStockDelta(12, 'OUT', 4)).toBe(-4);
        expect(calculateStockDelta(12, 'ADJUSTMENT', 9)).toBe(-3);
    });
});
