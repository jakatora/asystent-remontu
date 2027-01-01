import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { roomFixtures as FIXTURES, bedModels, partKey } from './bed-products';
import { PARTIAL_FIXTURES } from '@/data/designer-partial-models';
import {
  browseFixtures,
  candidateForCard,
  completeCard,
  matchingCard,
  sizeHint,
  suggestKind,
} from './store-furniture';
import { wallPlacement, placePurchasedModel } from './fixture-placement';
import { footprintInsideRoom, itemAabb } from './geometry';
import { createPlacedItem, createOpening, createRoomDesign } from './factory';
import { estimateRoomCost } from './room-cost';
import { asShopGood } from './local-shop';
import { parseProductLink } from './product-link';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { buildThreeRoom } from './three-builder';
import { buildFurnitureModel } from './furniture-models';
import { parseDesign, serializeDesign } from './serialize';
import type { RoomDesign, WallId } from '@/types/room-designer';

function room(): RoomDesign {
  return {
    ...createRoomDesign({
      roomType: 'kuchnia',
      withStarterLayout: false,
      lengthM: 3,
      widthM: 2.6,
      heightM: 2.7,
    }),
    openings: [],
  };
}
function action(sku: string, wall: WallId = 'north') {
  const card = FIXTURES.find((f) => f.sku === sku)!;
  const draft = createPlacedItem(card.kind, 1, 1);
  return {
    type: 'bindModel' as const,
    draft,
    id: draft.id,
    wall,
    model: candidateForCard(card).model,
    widthM: card.widthCm / 100,
    depthM: card.depthCm / 100,
    heightM: card.heightCm / 100,
  };
}
describe('Store gallery and kitchen layout', () => {
  it('replaces a bathtub with a real shower only on request, and restores purchases and overrides together', () => {
    const layout = createRoomDesign({ roomType: 'lazienka', withStarterLayout: true });
    const old = layout.items.find((i) => i.kind === 'bathtub')!;
    const command = { ...action('3663602317128'), wall: 'auto' as const };
    const good = asShopGood(parseProductLink(command.model.url)!);
    const design = { ...layout, priceOverrides: { [old.id]: 415 }, ownedItemIds: [old.id], goods: [good] };
    const state = createEditorState(design);
    expect(reduceEditor(state, command)).toBe(state);
    expect(reduceEditor(state, { ...command, replaceId: 'stale' })).toBe(state);
    expect(
      reduceEditor(state, { ...command, replaceId: layout.items.find((i) => i.kind === 'toilet')!.id })
    ).toBe(state);
    expect(reduceEditor(state, { ...command, replaceId: old.id, widthM: 4 })).toBe(state);
    const changed = reduceEditor(state, { ...command, replaceId: old.id });
    const placed = currentDesign(changed);
    expect(placed.items).toHaveLength(layout.items.length);
    expect(placed.items.some((i) => i.kind === 'bathtub')).toBe(false);
    expect(placed.items.find((i) => i.kind === 'shower')?.model?.price).toBe(798);
    const shower = placed.items.find((i) => i.kind === 'shower')!;
    expect(Math.min(shower.x, shower.y, placed.lengthM - shower.x, placed.widthM - shower.y)).toBeCloseTo(
      0.4
    );
    expect(placed.priceOverrides?.[old.id]).toBeUndefined();
    expect(placed.ownedItemIds).toEqual([]);
    expect(placed.goods).toEqual([]);
    const undone = reduceEditor(changed, { type: 'undo' });
    const restored = currentDesign(undone);
    const repeated = currentDesign(reduceEditor(undone, { type: 'redo' }));
    expect(Date.parse(restored.updatedAt)).toBeGreaterThanOrEqual(Date.parse(placed.updatedAt));
    expect(restored).toEqual({ ...design, updatedAt: restored.updatedAt });
    expect(Date.parse(repeated.updatedAt)).toBeGreaterThanOrEqual(Date.parse(restored.updatedAt));
    expect(repeated).toEqual({ ...placed, updatedAt: repeated.updatedAt });
  });
  it('distinguishes open modules, drawer counts and doors in the three-dimensional preview', () => {
    for (const [sku, expected] of [
      ['238046', 3],
      ['238052', 2],
      ['86870817', 2],
      ['5903211472879', 0],
    ] as const) {
      const { draft, model, widthM, heightM, depthM } = action(sku);
      const group = buildFurnitureModel({ ...draft, model, widthM, heightM, depthM }, null)!;
      expect(group.children.filter((child) => child.name === 'cabinet-front')).toHaveLength(expected);
      if (!expected) expect(group.getObjectByName('open-shelf')).toBeTruthy();
    }
  });
  it('distinguishes known dimensions and partial listings for every imported SKU', () => {
    const ids = new Set();
    for (const c of [...FIXTURES, ...PARTIAL_FIXTURES.filter(p=>!bedModels.has(partKey(p)))]) {
      expect(parseProductLink(c.sourceUrl)).toMatchObject({ store: c.store, sku: c.sku });
      expect(matchingCard(c.sourceUrl)).toBe(c);
      expect(ids.has(c.store + c.sku)).toBe(false);
      ids.add(c.store + c.sku);
      if (c.cabinet)
        expect(c.kind).toBe(
          { upper: 'wall-cabinet', lower: 'kitchen-counter', tower: 'wardrobe' }[c.cabinet]
        );
      if (c.cabinet) expect(c.name.toLowerCase()).not.toContain('front zmywarki');
    }
    for (const c of PARTIAL_FIXTURES) {
      expect(completeCard(c)).toBe(false);
      expect([c.widthCm, c.heightCm, c.depthCm].some((n) => n != null && n > 0)).toBe(true);
      if(c.value==null){
        if (c.bath) {
          expect(['bathtub','shower']).toContain(c.kind);
          expect(c.depthCm==null||c.heightCm==null).toBe(true);
        } else {
          expect(c).toMatchObject({store:'bricomarche',kind:'mirror',depthCm:null});
          expect(c.heightCm).toBeGreaterThan(0);
        }
        expect(c.widthCm).toBeGreaterThan(0);
        expect(browseFixtures('lazienka',c.sku,c.store,c.kind,true)).not.toContain(c);
      }else expect(c.value).toBeGreaterThan(0);
    }
    expect(
      browseFixtures('kuchnia', 'szafka dolna Valorous Merkury Market').some((f) => f.sku === '238046')
    ).toBe(true);
    expect(browseFixtures('kuchnia', 'szafki górne Valorous').some((f) => f.sku === '238052')).toBe(true);
    const costs = browseFixtures('kuchnia', '', undefined, undefined, true).map((f) => f.value);
    expect(costs.every((x) => x != null)).toBe(true);
    expect(costs).toEqual([...costs].sort((a, b) => a! - b!));
  });
  it('suggests a shape and a dimension order only for an unambiguous unit and one triple', () => {
    expect(suggestKind('Szafka kuchenna wisząca 60 cm')).toBe('wall-cabinet');
    expect(suggestKind('Regał drewniany 50 x 60 x 100 cm')).toBe('shelf');
    expect(sizeHint('Szafka 80x45,5x190 cm biała')).toEqual([80, 45.5, 190]);
    expect(sizeHint('Szafka 800 × 455 × 1900 mm')).toEqual([80, 45.5, 190]);
    expect(sizeHint('Regał 0,8 x 0,455 x 1,9 m')).toEqual([80, 45.5, 190]);
    for (const bad of [
      'Szafka 80x45x160',
      'Zestaw 80x40x70 cm i 90x50x160 cm',
      'Lustro 50 x 60 cm',
      'Karton 50x40x20 cm',
      'Szafa 80-100x60x220 cm',
      'Stół 80x50x140x200 cm',
    ])
      expect(sizeHint(bad), bad).toBeUndefined();
  });
  it('protects the old model and the shopping list on a failed edit, copies it next to the original and keeps its price', () => {
    const command = action('238046');
    let state = reduceEditor(createEditorState(room()), command);
    state = reduceEditor(state, { type: 'setPriceOverride', key: command.id, pricePLN: 250 });
    const oversized = { ...command, draft: undefined, wall: undefined, widthM: 12 };
    expect(reduceEditor(state, oversized)).toBe(state);
    const copy = reduceEditor(state, { type: 'duplicateItem', id: command.id });
    const layout = currentDesign(copy);
    expect(layout.items).toHaveLength(2);
    const [a, b] = layout.items;
    expect(b.id).not.toBe(a.id);
    expect(itemAabb(b).minX).toBeCloseTo(itemAabb(a).maxX);
    expect(layout.priceOverrides?.[b.id]).toBe(250);
    const tight = createEditorState({ ...room(), lengthM: 0.6, widthM: 0.5, items: [a] });
    expect(reduceEditor(tight, { type: 'duplicateItem', id: a.id })).toBe(tight);
  });
  it('propagates partial price observations but never fills absent dimensions', () => {
    const card = PARTIAL_FIXTURES.find((c) => c.sku === '225057')!;
    expect(asShopGood(parseProductLink(card.sourceUrl)!)).toMatchObject({
      name: card.name,
      price: card.value,
      unit: 'szt.',
    });
    expect([card.widthCm, card.depthCm, card.heightCm]).toEqual([50, null, null]);
    for (const c of FIXTURES.filter((c) => c.cabinet === 'lower')) expect(c.heightCm).toBeLessThan(160);
  });
  it('aligns successive lower cabinets to the millimetre and places upper cabinets above them', () => {
    let state = createEditorState(room());
    for (const sku of ['238046', '238046', '238052']) state = reduceEditor(state, action(sku));
    const design = parseDesign(serializeDesign(currentDesign(state)))!;
    const [a, b, c] = design.items;
    expect(a.depthM).toBeCloseTo(0.464, 6);
    expect(itemAabb(a).minX).toBeCloseTo(0);
    expect(itemAabb(a).maxX).toBeCloseTo(itemAabb(b).minX, 6);
    expect(itemAabb(c).minX).toBeCloseTo(0);
    expect(c.kind).toBe('wall-cabinet');
    expect(estimateRoomCost(design).lines.filter((l) => l.url === a.model!.url)).toHaveLength(2);
    const root = buildThreeRoom(design, 'isometric');
    root.updateMatrixWorld(true);
    for (const item of design.items) {
      const shell = root.getObjectByName('item-' + item.id)!.getObjectByName('purchased-model')!;
      const size = new THREE.Box3().setFromObject(shell).getSize(new THREE.Vector3());
      expect(size.x).toBeCloseTo(item.widthM, 5);
      expect(size.z).toBeCloseTo(item.depthM, 5);
      expect(size.y).toBeCloseTo(item.heightM, 5);
      expect(shell.getObjectByName('cabinet-front')).toBeTruthy();
      expect(shell.getObjectByName('counter-top')).toBeFalsy();
    }
    expect(currentDesign(reduceEditor(state, { type: 'undo' })).items).toHaveLength(2);
  });
  it('does not place upper cupboards inside a window or a tall appliance', () => {
    const window = {
      ...createOpening('window', 'north', 0.5),
      offsetM: 0.05,
      widthM: 2,
      heightM: 1.45,
      sillM: 1,
    };
    const layout = { ...room(), openings: [window] };
    const lower = createPlacedItem('kitchen-counter', 1, 1, { widthM: 0.6, heightM: 0.82 });
    const upper = createPlacedItem('wall-cabinet', 1, 1, { widthM: 0.6, heightM: 0.72 });
    expect(wallPlacement(layout, lower, 'north')?.x).toBeCloseTo(0.3);
    const right = wallPlacement(layout, upper, 'north')!;
    expect(right.x).toBeCloseTo(2.35);
    const fridge = createPlacedItem('fridge', 2.52, 0.32, { widthM: 0.9, heightM: 2.1 });
    expect(wallPlacement({ ...layout, items: [fridge] }, upper, 'north')).toBeUndefined();
    const door = { ...window, kind: 'door' as const };
    expect(wallPlacement({ ...layout, openings: [door] }, lower, 'north')?.x).toBeCloseTo(2.35);
  });
  it('avoids a chair in front of drawers, and stacks a matching upper cabinet at the resulting position', () => {
    const chair = createPlacedItem('chair', 0.32, 1);
    const layout = { ...room(), items: [chair] };
    const lower = wallPlacement(
      layout,
      createPlacedItem('kitchen-counter', 0, 0, { widthM: 0.6, depthM: 0.5 }),
      'north'
    )!;
    expect(lower.x).toBeGreaterThan(0.8);
    const top = wallPlacement(
      { ...layout, items: [chair, lower] },
      createPlacedItem('wall-cabinet', 0, 0, { widthM: 0.6 }),
      'north'
    )!;
    expect(top.x).toBeCloseTo(lower.x);
  });
  it('checks rectangular, recessed and cutout walls and rejects a blocked placement without changing purchases', () => {
    const command = action('238046');
    const good = { ...asShopGood(parseProductLink(command.model.url)!), quantity: 2 };
    const state = createEditorState({ ...room(), goods: [good] });
    const impossible = reduceEditor(state, { ...command, widthM: 6 });
    expect(impossible).toBe(state);
    const after = reduceEditor(state, command);
    expect(currentDesign(after).goods?.[0].quantity).toBe(1);
    expect(currentDesign(reduceEditor(after, { type: 'undo' })).goods?.[0].quantity).toBe(2);
    for (const shape of ['l', 'niche', 'rect'] as const) {
      const design = {
        ...room(),
        shape,
        cutout: { corner: 'nw' as const, lengthM: 1, widthM: 0.8 },
        niche: { wall: 'west' as const, widthM: 1, depthM: 0.6, offsetM: 0.7 },
      };
      const item = createPlacedItem('kitchen-counter', 1, 1, { widthM: 0.55, depthM: 0.42 });
      for (const side of ['north', 'east', 'south', 'west'] as const) {
        const placed = wallPlacement(design, item, side);
        expect(placed, shape + ' ' + side).toBeTruthy();
        expect(footprintInsideRoom(design, placed!)).toBe(true);
      }
      expect(placePurchasedModel(design, { ...item, widthM: 8 })).toBeUndefined();
    }
  });
});
