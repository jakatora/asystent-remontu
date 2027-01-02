import { describe, expect, it } from 'vitest';
import { createArrangement } from './templates';
import { buildThreeRoom, disposeObject } from './three-builder';
import { topOrthoHalfExtents, topPlanContentHalf, TOP_PLAN_FILL } from './camera';
import { formatPlanMetres } from './top-plan';

describe('stage 19 top plan', () => {
  it('formats dimensions with a Polish decimal comma', () => {
    expect(formatPlanMetres(4.2)).toBe('4,20 m');
    expect(formatPlanMetres(5.4)).toBe('5,40 m');
  });

  it('fits the room and dimension labels to about 92% of the tight canvas axis', () => {
    const living = createArrangement('modern-living');
    const content = topPlanContentHalf(living);
    const phone = topOrthoHalfExtents(living, 370 / 389);
    const widthFill = content.halfW / phone.halfW;
    const heightFill = content.halfH / phone.halfH;
    expect(Math.max(widthFill, heightFill)).toBeCloseTo(TOP_PLAN_FILL, 5);
    expect(Math.min(widthFill, heightFill)).toBeGreaterThan(0.55);
  });

  it('draws full wall cuts, window lines, installation symbols and clipped furniture', () => {
    const living = createArrangement('modern-living');
    const root = buildThreeRoom(living, 'top');
    const cuts: number[] = [];
    root.traverse((obj) => {
      if (obj.name === 'top-plan-wall-cut') cuts.push(1);
    });
    expect(cuts.length).toBeGreaterThanOrEqual(4);
    expect(root.getObjectByName('top-plan-window')).toBeTruthy();
    expect(root.getObjectByName('top-plan-outlet')).toBeTruthy();
    expect(root.getObjectByName('top-plan-switch')).toBeTruthy();
    expect(root.getObjectByName('top-plan-dim-line')).toBeTruthy();
    expect(root.getObjectByName('top-plan-dim-tick')).toBeTruthy();
    const label = root.getObjectByName('top-plan-dimension');
    expect(label?.userData.label).toMatch(/^\d,\d{2} m$/);
    const stand = living.items.find((item) => item.kind === 'tv-stand')!;
    const mesh = root.getObjectByName(`item-${stand.id}`)?.children.find((child) => (child as { isMesh?: boolean }).isMesh) as
      | { material?: { clippingPlanes?: unknown[] } }
      | undefined;
    const clipped = root.getObjectByName(`item-${stand.id}`);
    let planes = 0;
    clipped?.traverse((obj) => {
      const material = (obj as { material?: { clippingPlanes?: unknown[] | null } }).material;
      if (material?.clippingPlanes?.length) planes = material.clippingPlanes.length;
    });
    expect(planes).toBe(4);
    expect(mesh === undefined || planes === 4).toBe(true);
    disposeObject(root);
  });
});
