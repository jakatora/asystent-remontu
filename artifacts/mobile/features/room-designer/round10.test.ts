import { describe, expect, it } from 'vitest';
import { createPlacedItem, createRoomDesign } from './factory';
import { layoutTiles, orientedTileSize, tiledWallAreaM2 } from './tile-layout';
import { estimateSupplies, wetZoneM2 } from './supplies';
import { shoppingLinesFromCost } from './cost-export';
import { estimateRoomCost } from './room-cost';

describe('round 10 layout, waterproofing and export', () => {
  it('keeps 30×60 and 20×120 tiles rectangular', () => {
    const rect = orientedTileSize({ tileWM: 0.3, tileHM: 0.6 }, 'wzdluz');
    expect(rect.w / rect.h).toBeCloseTo(0.5);
    const turned = orientedTileSize({ tileWM: 0.3, tileHM: 0.6 }, 'wpoprzek');
    expect(turned.w / turned.h).toBeCloseTo(2);
    const plank = layoutTiles(2.4, 1.2, 0.2, 1.2, '1/2');
    const full = plank.find((tile) => tile.w > 0.19 && tile.h > 1.1);
    expect(full).toBeTruthy();
    expect((full?.h ?? 0) / (full?.w ?? 1)).toBeCloseTo(6);
    const shifted = layoutTiles(1.2, 1.2, 0.3, 0.6, '1/3');
    expect(shifted.some((tile) => tile.y >= 0.59 && Math.abs(tile.x - 0.2) < 0.001)).toBe(true);
  });

  it('waterproofs wet zones by default and the whole room on request', () => {
    const base = createRoomDesign({ name: 'Łazienka', roomType: 'lazienka', lengthM: 2.8, widthM: 2.4, heightM: 2.6 });
    const design = {
      ...base,
      floorFinish: 'tiles' as const,
      wallFinish: 'tiles' as const,
      floorMaterialId: 'norwegio-beige-30x60',
      wallMaterialId: 'sirene-blue-30x60',
      items: [createPlacedItem('shower', 1.6, 0.6), createPlacedItem('bathtub', 0.9, 0.5)],
    };
    const wet = estimateSupplies(design).find((line) => line.id === 'supply-waterproofing');
    const room = estimateSupplies({ ...design, waterproofingScope: 'room' }).find((line) => line.id === 'supply-waterproofing');
    expect(wet).toBeTruthy();
    expect(room).toBeTruthy();
    expect(wet!.quantity).toBeLessThan(room!.quantity);
    expect(wetZoneM2(design, 6.72)).toBeLessThan(6.72 + 20);
    expect(estimateSupplies(design).some((line) => line.id === 'supply-skirting')).toBe(false);
  });

  it('uses a lower wall tile height for tile quantity', () => {
    const design = {
      ...createRoomDesign({ name: 'Łazienka', roomType: 'lazienka', lengthM: 2.8, widthM: 2.4, heightM: 2.6 }),
      wallMaterialId: 'sirene-blue-30x60',
      wallFinish: 'tiles' as const,
      wallTileHeightM: 1.2,
    };
    expect(tiledWallAreaM2(design, 20)).toBeCloseTo(20 * (1.2 / 2.6), 1);
    const full = estimateRoomCost({ ...design, wallTileHeightM: undefined });
    const half = estimateRoomCost(design);
    const fullWall = full.lines.find((line) => line.category === 'sciany');
    const halfWall = half.lines.find((line) => line.category === 'sciany');
    expect(halfWall!.quantity).toBeLessThan(fullWall!.quantity);
  });

  it('exports each cost line once', () => {
    const design = {
      ...createRoomDesign({ name: 'Łazienka', roomType: 'lazienka', lengthM: 2.8, widthM: 2.4, heightM: 2.6 }),
      floorMaterialId: 'norwegio-beige-30x60',
      wallMaterialId: 'sirene-blue-30x60',
      floorFinish: 'tiles' as const,
      wallFinish: 'tiles' as const,
    };
    const rows = shoppingLinesFromCost(design);
    expect(rows.length).toBeGreaterThan(3);
    expect(new Set(rows.map((row) => row.materialId)).size).toBe(rows.length);
  });
});
