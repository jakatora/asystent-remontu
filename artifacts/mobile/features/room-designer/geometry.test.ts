import { describe, expect, it } from 'vitest';
import { createPlacedItem, createRoomDesign } from './factory';
import {
  collidingIds,
  computeRoomAreas,
  findClearanceIssues,
  itemAabb,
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
    const bed = { ...createPlacedItem('bed', 2, 2), rotationDeg: 90 as const };
    const box = itemAabb(bed);
    expect(box.maxX - box.minX).toBeCloseTo(bed.depthM, 5);
    expect(box.maxY - box.minY).toBeCloseTo(bed.widthM, 5);
  });

  it('places starter furniture without collisions for every room type', () => {
    const types = ['salon', 'sypialnia', 'lazienka', 'kuchnia', 'przedpokoj', 'biuro', 'pokoj'] as const;
    for (const roomType of types) {
      const design = createRoomDesign({ roomType, withStarterLayout: true });
      expect(design.items.length).toBeGreaterThan(0);
      expect(collidingIds(design.items).size, roomType).toBe(0);
    }
  });

  it('flags missing front clearance against a wall', () => {
    const design = createRoomDesign({ roomType: 'lazienka', lengthM: 2.4, widthM: 2.2, withStarterLayout: false });
    const toilet = createPlacedItem('toilet', 1.2, 1.95);
    const issues = findClearanceIssues({ ...design, items: [toilet] });
    expect(issues.some((issue) => issue.itemId === toilet.id && issue.reason === 'front')).toBe(true);
  });
});
