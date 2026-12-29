import { describe, expect, it } from 'vitest';
import { createRoomDesign, createPlacedItem } from './factory';
import { FINISH_CATALOG, interleaveByColor } from './finish-catalog';
import { estimateRoomCost } from './room-cost';
import { estimateSupplies } from './supplies';

describe('round 9 supplies and exclusions', () => {
  it('adds adhesive, grout, primer and bathroom waterproofing for tiled rooms', () => {
    const design = {
      ...createRoomDesign({ name: 'Łazienka', roomType: 'lazienka', lengthM: 2.4, widthM: 2.2, heightM: 2.6 }),
      floorMaterialId: 'maldo-anthracite-60',
      wallMaterialId: 'viesta-white-30x60',
      floorFinish: 'tiles' as const,
      wallFinish: 'tiles' as const,
    };
    const supplies = estimateSupplies(design);
    expect(supplies.some((line) => line.id === 'supply-adhesive')).toBe(true);
    expect(supplies.some((line) => line.id === 'supply-grout' && line.priceKind === 'orientacyjna')).toBe(true);
    expect(supplies.some((line) => line.id === 'supply-waterproofing')).toBe(true);
    expect(supplies.some((line) => line.id === 'supply-silicone')).toBe(true);
    const cost = estimateRoomCost(design);
    expect(cost.lines.some((line) => line.id === 'supply-adhesive' && line.totalPLN > 0)).toBe(true);
  });

  it('adds underlay and skirting for laminate floors', () => {
    const design = {
      ...createRoomDesign({ name: 'Salon', roomType: 'salon', lengthM: 4, widthM: 3.5, heightM: 2.6 }),
      floorMaterialId: 'calgary-laminate',
      floorFinish: 'oak-panels' as const,
    };
    const supplies = estimateSupplies(design);
    expect(supplies.some((line) => line.id === 'supply-underlay-laminate')).toBe(true);
    expect(supplies.some((line) => line.id === 'supply-skirting')).toBe(true);
  });

  it('leaves owned items out of the room total', () => {
    const base = createRoomDesign({ name: 'Łazienka', roomType: 'lazienka', lengthM: 2.4, widthM: 2.2, heightM: 2.6 });
    const toilet = createPlacedItem('toilet', 1, 1);
    const design = { ...base, items: [toilet] };
    const full = estimateRoomCost(design);
    const owned = estimateRoomCost({ ...design, ownedItemIds: [toilet.id] });
    expect(full.byCategory.wyposazenie).toBeGreaterThan(0);
    expect(owned.byCategory.wyposazenie).toBe(0);
    expect(owned.totalPLN).toBeLessThan(full.totalPLN);
  });

  it('keeps a varied catalog and interleaves colors', () => {
    expect(FINISH_CATALOG.length).toBeGreaterThanOrEqual(38);
    const mixed = interleaveByColor(FINISH_CATALOG.filter((item) => item.appliesTo !== 'wall'));
    expect(new Set(mixed.slice(0, 4).map((item) => item.colorFamily)).size).toBeGreaterThan(1);
  });
});
