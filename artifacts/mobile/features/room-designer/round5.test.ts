import { describe, expect, it } from 'vitest';
import { ARRANGEMENT_TEMPLATES, createArrangement } from './templates';
import { clearanceOutOfBounds, collidingIds, findClearanceIssues, itemOutOfBounds } from './geometry';
import { wallItemsBlockingOpenings } from './openings-audit';
import { buildThreeRoom } from './three-builder';

describe('starter template geometry audit', () => {
  it('keeps every starter template free of collisions, out-of-bounds clearances and blocked openings', () => {
    expect(ARRANGEMENT_TEMPLATES).toHaveLength(4);
    for (const template of ARRANGEMENT_TEMPLATES) {
      const design = createArrangement(template.id);
      expect(collidingIds(design.items).size, `${template.id} collisions`).toBe(0);
      expect(
        design.items.filter((item) => itemOutOfBounds(design, item)).map((item) => item.kind),
        `${template.id} items out of bounds`
      ).toEqual([]);
      expect(
        design.items.filter((item) => clearanceOutOfBounds(design, item)).map((item) => item.kind),
        `${template.id} clearance out of bounds`
      ).toEqual([]);
      expect(wallItemsBlockingOpenings(design), `${template.id} wall items on openings`).toEqual([]);
      expect(
        findClearanceIssues(design).filter((issue) => issue.reason === 'bounds' || issue.reason === 'overlap'),
        `${template.id} bounds or overlap issues`
      ).toEqual([]);
    }
  });

  it('keeps living-room, bathroom and bedroom free of front-clearance collisions', () => {
    for (const id of ['modern-living', 'functional-bath', 'scandi-bedroom'] as const) {
      const design = createArrangement(id);
      expect(
        findClearanceIssues(design).filter((issue) => issue.reason === 'front'),
        `${id} front clearance`
      ).toEqual([]);
    }
  });

  it('faces the living-room sofa toward the TV and keeps the window off the accent wall', () => {
    const design = createArrangement('modern-living');
    const sofa = design.items.find((item) => item.kind === 'sofa')!;
    const tv = design.items.find((item) => item.kind === 'wall-tv')!;
    const window = design.openings.find((opening) => opening.kind === 'window')!;
    expect(sofa.rotationDeg).toBe(180);
    expect(sofa.y).toBeGreaterThan(tv.y);
    expect(window.wall).not.toBe('north');
    expect(design.wallOverrides?.north?.finish).toBe('slats');
  });

  it('builds compact sconces, flush plates and a ceiling rose for lighting fixtures', () => {
    const design = createArrangement('modern-living');
    const root = buildThreeRoom(design, 'interior');
    const sconce = design.items.find((item) => item.kind === 'wall-light-point')!;
    const pendant = design.items.find((item) => item.kind === 'ceiling-lamp')!;
    const outlet = design.items.find((item) => item.kind === 'outlet')!;
    expect(root.getObjectByName(`item-${sconce.id}`)?.children.length).toBeGreaterThan(2);
    expect(root.getObjectByName(`item-${pendant.id}`)?.children.length).toBeGreaterThan(2);
    expect(root.getObjectByName(`item-${outlet.id}`)?.children.length).toBeGreaterThan(1);
  });
});
