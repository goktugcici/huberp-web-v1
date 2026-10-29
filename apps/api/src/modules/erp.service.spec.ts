import { describe, expect, it } from 'vitest';
import { calculateFinanceNet, calculateMrpNetRequirements } from '@huberp/shared';

describe('ERP contract calculations used by API endpoints', () => {
  it('keeps finance totals deterministic', () => {
    expect(
      calculateFinanceNet([
        { direction: 'INCOME', amount: 1000 },
        { direction: 'EXPENSE', amount: 275.5 }
      ])
    ).toBe(724.5);
  });

  it('keeps MRP-lite net requirements deterministic', () => {
    expect(
      calculateMrpNetRequirements(
        [{ productId: 'mam-001', quantity: 30 }],
        [{ id: 'mam-001', sku: 'MAM-001', name: 'Hidrolik Vana Seti', currentStock: 18, minStock: 12, unitCost: 2680 }]
      )[0]
    ).toMatchObject({ grossRequirement: 30, onHand: 18, netRequirement: 12 });
  });
});
