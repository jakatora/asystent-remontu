import { describe, expect, it } from 'vitest';
import { layoutIssues } from './opening-products';
import { createPlacedItem, createRoomDesign } from './factory';
import {
  collidingIds,
  computeRoomAreas,
  findClearanceIssues,
  itemAabb,
  openingClearance,
  snapItemPosition,
} from './geometry';

describe('room designer geometry', () => {
  it('computes floor, wall and opening areas', () => {
    const design = createRoomDesign({
      roomType: 'salon',
      lengthM: 5,
      widthM: 4,
      heightM: 2.5,
      withStarterLayout: false,
    });
    const areas = computeRoomAreas(design);
    expect(areas.floorM2).toBe(20);
    expect(areas.ceilingM2).toBe(20);
    expect(areas.perimeterM).toBe(18);
    expect(areas.grossWallM2).toBe(45);
    expect(areas.openingM2).toBeGreaterThan(0);
    expect(areas.netWallM2).toBeLessThan(areas.grossWallM2);
  });

  it('snaps items to the grid and walls', () => {
    const design = createRoomDesign({ roomType: 'biuro', lengthM: 4, widthM: 3, withStarterLayout: false });
    const desk = createPlacedItem('desk', 0.72, 0.38);
    const snapped = snapItemPosition(design, desk, 0.72, 0.38);
    expect(snapped.x).toBeCloseTo(desk.widthM / 2, 2);
    expect(snapped.y).toBeCloseTo(desk.depthM / 2, 2);
  });

  it('detects overlapping furniture', () => {
    const a = createPlacedItem('sofa', 2, 2);
    const b = createPlacedItem('coffee-table', 2.1, 2.05);
    expect(collidingIds([a, b]).size).toBe(2);
  });

  it('keeps rotated footprints inside the AABB helper', () => {
    const bed = { ...createPlacedItem('bed', 2, 2), rotationDeg: 90 };
    const box = itemAabb(bed);
    expect(box.maxX - box.minX).toBeCloseTo(bed.depthM, 5);
    expect(box.maxY - box.minY).toBeCloseTo(bed.widthM, 5);
  });

  it('keeps starter furniture, doorways and working space clear in every default room shape', () => {
    const types = [
      'salon',
      'sypialnia',
      'lazienka',
      'kuchnia',
      'przedpokoj',
      'biuro',
      'pokoj',
      'inne',
    ] as const;
    for (const roomType of types) {
      const inventory = createRoomDesign({ roomType, withStarterLayout: true }).items.map((i) => i.kind);
      if (roomType !== 'inne') expect(inventory.length).toBeGreaterThan(0);
      for (const shape of ['rect', 'l', 'niche'] as const) {
        const d = createRoomDesign({ roomType, shape, withStarterLayout: true });
        expect(d.items.map((i) => i.kind)).toEqual(inventory);
        expect(layoutIssues(d), roomType + ' / ' + shape).toEqual([]);
        const window = d.openings.find((o) => o.kind === 'window')!;
        const box = openingClearance(d, window);
        for (const item of d.items.filter((i) => i.heightM > window.sillM)) {
          const footprint = itemAabb(item);
          expect(
            footprint.minY >= box.maxY || footprint.minX >= box.maxX || footprint.maxX <= box.minX,
            roomType + ' / ' + shape + ' / ' + item.kind
          ).toBe(true);
        }
      }
    }
  });

  it('does not drop pieces or silence warnings in a room that is too small', () => {
    const d = createRoomDesign({ roomType: 'pokoj', lengthM: 1.6, widthM: 1.5, withStarterLayout: true });
    expect(d.items.map((i) => i.kind)).toEqual(['bed', 'desk', 'wardrobe', 'chair']);
    expect(layoutIssues(d).length).toBeGreaterThan(0);
  });

  it('flags missing front clearance against a wall', () => {
    const design = createRoomDesign({
      roomType: 'lazienka',
      lengthM: 2.4,
      widthM: 2.2,
      withStarterLayout: false,
    });
    const toilet = createPlacedItem('toilet', 1.2, 1.95);
    const issues = findClearanceIssues({ ...design, items: [toilet] });
    expect(issues.some((issue) => issue.itemId === toilet.id && issue.reason === 'front')).toBe(true);
  });
});
