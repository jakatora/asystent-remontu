import { describe, it, expect } from 'vitest';
import { createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { compareFinishes } from './compare-finishes';
import { readSamples } from './samples';
import { estimateRoomCost } from './room-cost';
import { parseDesign, serializeDesign } from './serialize';
import { FINISH_CATALOG } from './finish-catalog';
import { asShopGood } from './local-shop';
import { parseProductLink } from './product-link';

const dark = 'solace-black-60',
  light = 'tile:store:castorama:5063022581426',
  unknown = 'brico-toronto-60';
const room = createRoomDesign({ roomType: 'lazienka', withStarterLayout: false, lengthM: 2.6, widthM: 2.2 });
const base = { ...room, finishSamples: { floor: [dark, light], wall: [dark] } };

describe('Room samples are independent of purchases', () => {
  it('ignores invalid and duplicate references, limits the number and handles the two surfaces separately', () => {
    expect(
      readSamples({
        floor: [null, 123, '', dark, dark, unknown, light, 'leroy-toronto-60'],
        wall: ['leroy-toronto-60', dark],
      })
    ).toEqual({ floor: [dark, unknown, light], wall: [dark] });
    const state = createEditorState(base);
    const full = reduceEditor(state, { type: 'toggleSample', target: 'floor', materialId: unknown });
    expect(
      reduceEditor(full, { type: 'toggleSample', target: 'floor', materialId: 'leroy-toronto-60' })
    ).toBe(full);
    const swapped = reduceEditor(full, {
      type: 'toggleSample',
      target: 'floor',
      materialId: 'leroy-toronto-60',
      replaceId: unknown,
    });
    expect(currentDesign(swapped).finishSamples?.floor).toEqual([dark, light, 'leroy-toronto-60']);
    expect(currentDesign(reduceEditor(swapped, { type: 'undo' })).finishSamples?.floor).toEqual([
      dark,
      light,
      unknown,
    ]);
    expect(estimateRoomCost(currentDesign(swapped))).toEqual(estimateRoomCost(base));
    const next = currentDesign(
      reduceEditor(full, { type: 'toggleSample', target: 'floor', materialId: dark })
    );
    expect(parseDesign(serializeDesign(next))?.finishSamples).toEqual({
      floor: [light, unknown],
      wall: [dark],
    });
    expect(estimateRoomCost(next)).toEqual(estimateRoomCost(room));
  });
  it('respects wet room restrictions and unsupported walls', () => {
    const p = FINISH_CATALOG.find((x) => x.dryOnly)!;
    const state = createEditorState(base);
    expect(
      reduceEditor(state, {
        type: 'toggleSample',
        target: p.appliesTo === 'floor' ? 'floor' : 'wall',
        materialId: p.id,
      })
    ).toBe(state);
    expect(
      reduceEditor(state, { type: 'toggleSample', target: 'wall', materialId: 'leroy-toronto-60' })
    ).toBe(state);
  });
  it('shares whole packs with a wall, uses the applied room result and keeps both previews detached', () => {
    const wall = currentDesign(
      reduceEditor(createEditorState(base), { type: 'setWallMaterial', materialId: dark, wall: 'north' })
    );
    const initial = serializeDesign(wall);
    const [a, b] = compareFinishes(wall, 'floor', 'all');
    expect(serializeDesign(wall)).toBe(initial);
    expect(a.preview.floorMaterialId).toBe(dark);
    expect(b.preview.floorMaterialId).toBe(light);
    expect(a.line!.quantity).toBeGreaterThan(a.qty.packages);
    const expected = estimateRoomCost(
      currentDesign(reduceEditor(createEditorState(wall), { type: 'setFloorMaterial', materialId: dark }))
    );
    expect(a.budget.cents).toBe(Math.round(expected.materialsTotalPLN * 100));
    expect(Math.min(a.extra!, b.extra!)).toBe(0);
    expect(Math.round((a.extra! - b.extra!) * 100)).toBe(a.budget.cents - b.budget.cents);
  });
  it('never promotes an option with missing prices or treats a changed unknown as free', () => {
    const results = compareFinishes({ ...base, finishSamples: { floor: [unknown, dark] } }, 'floor', 'all');
    expect(results.every((o) => o.extra == null)).toBe(true);
    expect(results[0].priced).toBe(false);
    expect(results[0].delta).toBeUndefined();
  });
  it('keeps entered pack prices and replaces loose purchases once', () => {
    const card = FINISH_CATALOG.find((f) => f.id === dark)!;
    const item = asShopGood(parseProductLink(card.sourceUrl)!);
    const design = { ...base, goods: [{ ...item, quantity: 8 }], priceOverrides: { [item.id]: 33.43 } };
    const [a, b] = compareFinishes(design, 'floor', 'all');
    expect(a.line?.unitPricePLN).toBe(33.43);
    expect(a.preview.goods).toHaveLength(0);
    expect(b.preview.goods).toHaveLength(1);
    expect(design.goods[0].quantity).toBe(8);
  });
});
