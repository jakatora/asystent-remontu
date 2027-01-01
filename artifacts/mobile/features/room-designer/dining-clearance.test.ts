import { describe, expect, it } from 'vitest';
import { createPlacedItem } from './factory';
import { ARRANGEMENT_TEMPLATES, createArrangement } from './templates';
import { parseDesign, serializeDesign } from './serialize';
import { layoutIssues, passageConflicts } from './opening-products';
import {
  aabbOverlap,
  constrainItemsToRoom,
  furnitureClearanceBox,
  itemAabb,
  openingClearance,
  placeAdditionalItem,
} from './geometry';

describe('Circulation in furnished rooms', () => {
  it('leaves entrances, working space and pull-out zones clear in every template after reload', () => {
    for (const t of ARRANGEMENT_TEMPLATES) {
      const r = createArrangement(t.id);
      expect(layoutIssues(r), t.id).toEqual([]);
      const copy = parseDesign(serializeDesign(r))!;
      expect(layoutIssues(copy), t.id).toEqual([]);
      expect(copy.items.length).toBe(r.items.length);
      expect(copy.openings.length).toBe(r.openings.length);
    }
  });

  it('keeps four seats facing the dining table with space to pull them out while both counters remain usable', () => {
    const r = createArrangement('l-kitchen');
    const seats = r.items.filter((i) => i.kind === 'chair');
    const table = r.items.find((i) => i.kind === 'dining-table')!;
    const counters = r.items.filter((i) => i.kind === 'kitchen-counter');
    expect(seats.length).toBe(4);
    expect(counters.length).toBe(2);
    for (const seat of seats) {
      const space = furnitureClearanceBox(r, seat)!;
      expect(aabbOverlap(space, itemAabb(table))).toBe(false);
      expect(r.openings.some((o) => o.kind === 'door' && aabbOverlap(space, openingClearance(r, o)))).toBe(
        false
      );
      for (const counter of counters)
        expect(aabbOverlap(itemAabb(seat), furnitureClearanceBox(r, counter)!)).toBe(false);
    }
    expect(constrainItemsToRoom(r)).toEqual(r.items);
    const plant = { ...createPlacedItem('plant', 0.28, 1.8), widthM: 0.25, depthM: 0.25 };
    const placed = placeAdditionalItem(r, plant);
    expect(aabbOverlap(itemAabb(placed), furnitureClearanceBox(r, seats[0])!)).toBe(false);
  });

  it('still flags a wall, a cabinet or an entrance where the chair would slide out', () => {
    const r = createArrangement('l-kitchen');
    const seat = r.items.find((i) => i.kind === 'chair')!;
    const table = r.items.find((i) => i.kind === 'dining-table')!;
    const chairBlocked = { itemId: seat.id, reason: 'front' };
    const base = { ...r, items: [seat, table] };
    const blocked = { ...createPlacedItem('dresser', 0.3, 1.8), widthM: 0.35, depthM: 0.5 };
    expect(layoutIssues({ ...base, items: [seat, table, blocked] })).toContainEqual(chairBlocked);
    const door = { ...r.openings[0], wall: 'west' as const, offsetM: 1.55 };
    expect(passageConflicts(base, door)).toEqual([]);
    expect(layoutIssues({ ...base, openings: [door] })).toContainEqual(chairBlocked);
    expect(layoutIssues({ ...base, items: base.items.map((i) => ({ ...i, x: i.x - 0.18 })) })).toContainEqual(
      chairBlocked
    );
    expect(layoutIssues(base)).toEqual([]);
  });

  it('retains warnings for a chair facing cabinetry, a turned seat at the front of a table, and real overlaps', () => {
    const r = createArrangement('l-kitchen');
    const seat = r.items.find((i) => i.kind === 'chair' && i.x > 2)!;
    const table = r.items.find((i) => i.kind === 'dining-table')!;
    const counter = { ...table, kind: 'kitchen-counter' as const };
    expect(layoutIssues({ ...r, items: [seat, counter] })).toContainEqual({
      itemId: seat.id,
      reason: 'front',
    });
    expect(layoutIssues({ ...r, items: [{ ...seat, rotationDeg: 90 }, table] })).toContainEqual({
      itemId: table.id,
      reason: 'front',
    });
    expect(layoutIssues({ ...r, items: [{ ...seat, x: 1.98 }, table] })).toContainEqual({
      itemId: table.id,
      reason: 'overlap',
    });
  });

  it('keeps reporting the blocked doorway if the bathroom entrance is moved back in front of the washer', () => {
    const r = createArrangement('functional-bath');
    const door = r.openings.find((o) => o.kind === 'door')!;
    expect(passageConflicts(r, door)).toEqual([]);
    expect(passageConflicts(r, { ...door, offsetM: 1.7 }).map((i) => i.kind)).toEqual(
      expect.arrayContaining(['washer', 'toilet'])
    );
  });
});
