import { describe, expect, it } from 'vitest';
import { createArrangement } from './templates';
import { createRoomDesign } from './factory';
import { supplyAreas, estimateSupplies } from './supplies';
import { estimateRoomCost } from './room-cost';
import { buildRoomCostHtml } from './cost-export';

describe('round 11 supplies and export', () => {
  it('prices template walls and counts supplies only for tiled surfaces', () => {
    const bathroom = createArrangement('functional-bath');
    expect(bathroom.floorMaterialId).toBeTruthy();
    expect(bathroom.wallMaterialId).toBeTruthy();
    const cost = estimateRoomCost(bathroom);
    expect(cost.byCategory.sciany).toBeGreaterThan(0);

    const floorOnly = {
      ...createRoomDesign({ name: 'Łazienka', roomType: 'lazienka', lengthM: 2.8, widthM: 2.4, heightM: 2.6 }),
      floorMaterialId: 'athena-oak-20x120',
      floorFinish: 'tiles' as const,
      wallFinish: 'paint' as const,
      wallMaterialId: 'dekoral-bez-2-5l',
    };
    const full = {
      ...floorOnly,
      wallFinish: 'tiles' as const,
      wallMaterialId: 'sirene-blue-30x60',
    };
    const floorAreas = supplyAreas(floorOnly);
    const fullAreas = supplyAreas(full);
    expect(floorAreas.tiledFloorM2).toBe(6.72);
    expect(floorAreas.tiledWallM2).toBe(0);
    expect(fullAreas.tiledFloorM2).toBe(6.72);
    expect(fullAreas.tiledWallM2).toBeGreaterThan(20);
    const floorAdhesive = estimateSupplies(floorOnly).find((line) => line.id === 'supply-adhesive');
    const fullAdhesive = estimateSupplies(full).find((line) => line.id === 'supply-adhesive');
    expect(floorAdhesive!.quantity).toBe(2);
    expect(fullAdhesive!.quantity).toBe(5);
    expect(estimateSupplies(floorOnly).find((line) => line.id === 'supply-grout')!.quantity).toBe(2);
    expect(estimateSupplies(full).find((line) => line.id === 'supply-grout')!.quantity).toBe(7);

    const unpricedWalls = { ...createArrangement('functional-bath'), wallMaterialId: undefined };
    expect(supplyAreas(unpricedWalls).tiledWallM2).toBe(0);
    expect(estimateSupplies(unpricedWalls).find((line) => line.id === 'supply-adhesive')!.quantity).toBe(2);
  });

  it('keeps bathroom wet-zone waterproofing near 10 to 14 m²', () => {
    const bathroom = createArrangement('functional-bath');
    const areas = supplyAreas(bathroom);
    expect(areas.waterproofM2).toBeGreaterThanOrEqual(10);
    expect(areas.waterproofM2).toBeLessThanOrEqual(14);
    const foil = estimateSupplies(bathroom).find((line) => line.id === 'supply-waterproofing');
    expect(foil!.quantity).toBe(3);
    expect(foil!.quantity * 5).toBeLessThan(20);
  });

  it('builds a printable estimate with a table and print button', () => {
    const html = buildRoomCostHtml(createArrangement('functional-bath'), null);
    expect(html).toContain('Drukuj / PDF');
    expect(html).toContain('Cena jedn.');
    expect(html).toContain('Materiały montażowe');
    expect(html).toContain('Razem:');
  });
});
