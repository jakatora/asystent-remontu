import { describe, it, expect } from 'vitest';
import { WHITE_PAINTS } from '@/data/designer-white-paints';
import { CEILING_PAINTS } from '@/data/designer-ceiling-paints';
import { createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { ceilingPaint, filterFinishCatalog, getFinishProduct } from './finish-catalog';
import { finishAreas, finishScope } from './surface-measure';
import { buildMaterialSuggestions } from './materials-bridge';
import { estimateRoomCost } from './room-cost';
import { compareDesign } from './variants';
import { buildOrders } from './room-orders';
import { shoppingLinesFromCost } from './cost-export';
import { toolKit } from './tool-kit';
import { parseDesign, serializeDesign } from './serialize';
import { parseProductLink } from './product-link';
import { asShopGood, measuredGood } from './local-shop';
import { roomOutline, pointInRoom } from './room-shape';
import { cameraForPreset, cartesianToSpherical, sphericalToCartesian, wallsHiddenForCamera } from './camera';
import { ceilingChoices, paintOptions } from './ceiling';
import { buildThreeRoom, disposeObject } from './three-builder';
import type { RoomDesign } from '@/types/room-designer';

const id = 'finish:store:leroymerlin:99381378';
const paint = getFinishProduct(id)!;
const dulux = 'finish:store:castorama:5904078206898';
const make = (): RoomDesign => ({
  ...createRoomDesign({ roomType: 'salon', widthM: 2, lengthM: 2, heightM: 2.5 }),
  openings: [],
  items: [],
});
const on = (d: RoomDesign, materialId: string) =>
  currentDesign(reduceEditor(createEditorState(d), { type: 'setCeilingPaint', materialId }));

describe('ceiling paint coverage', () => {
  it('traces every imported can, limits application in bathrooms, preserves shade and price per pack', () => {
    const found = new Set<string>();
    const updated = new Map(WHITE_PAINTS.map((p) => [p.sourceUrl, p]));
    for (const first of CEILING_PAINTS) {
      const card = updated.get(first.sourceUrl) ?? first;
      const r = parseProductLink(card.sourceUrl)!;
      expect(r).toMatchObject({ store: card.store, sku: card.sku });
      const key = 'finish:store:' + r.store + ':' + r.sku;
      expect(found.has(key)).toBe(false);
      found.add(key);
      const p = getFinishProduct(key);
      expect(p).toMatchObject({
        ceiling: true,
        canLiters: card.liters,
        coats: card.coats,
        coverageM2PerLiter: card.coverage,
        packagePricePLN: card.value,
      });
      expect(p!.packagePricePLN).toBeGreaterThan(0);
      expect(p!.image).toMatch(/^https:\/\//);
      expect(!!ceilingPaint({ roomType: 'lazienka', ceilingPaintId: key })).toBe(!!card.bath);
      if (card.hex) expect(p!.color).toBe(card.hex);
    }
    expect(found.size).toBe(834);
  });
  it('supports Polish colour, can size, seller, shade code, and same series only', () => {
    const d = make();
    expect(ceilingChoices(d, 'biała farba na sufit 9l', 'castorama').map((o) => o.product.id)).toContain(
      dulux
    );
    expect(ceilingChoices(d, 'H0912')).toHaveLength(9);
    expect(ceilingChoices({ ...d, roomType: 'lazienka' }, 'H0912')).toHaveLength(3);
    const choices = paintOptions(paint, ceilingChoices(d));
    expect(choices.map((o) => o.product.canLiters).sort((a, b) => a! - b!)).toEqual([2, 5, 10]);
    expect(
      choices.every((o) => o.product.color === '#5D6165' && o.product.paintSeries === 'q-ceramiczna')
    ).toBe(true);
    const offers = paintOptions(getFinishProduct(dulux)!, ceilingChoices({ ...d, lengthM: 5.2, widthM: 4 }));
    expect(offers.map((o) => [o.product.canLiters, o.added, o.increment])).toEqual([
      [9, 1, 219],
      [9, 1, 248],
      [3, 2, 276],
    ]);
  });
  it('rejects tiles, unknown SKUs and dry-room paints during editing and on load', () => {
    const d = { ...make(), roomType: 'lazienka' as const };
    for (const key of [dulux, 'bad-id', filterFinishCatalog({ query: 'czarna płytka' })[0].id]) {
      expect(on(d, key)).toBe(d);
      expect(parseDesign(JSON.stringify({ ...d, ceilingPaintId: key }))?.ceilingPaintId).toBeUndefined();
    }
    expect(ceilingPaint(parseDesign(serializeDesign(on(d, id)))!)?.id).toBe(id);
  });
  it('uses the spare paint from walls before buying an extra can, including labour once', () => {
    const state = reduceEditor(createEditorState(make()), { type: 'setWallMaterial', materialId: id });
    const wall = currentDesign(state);
    const offer = ceilingChoices(wall, '99381378')[0];
    expect(offer).toMatchObject({
      wall: 20,
      area: 4,
      added: 0,
      increment: 0,
      qty: { packages: 1, liters: 7.6 },
    });
    const d = { ...on(wall, id), includeLabor: true };
    const group = finishAreas(d).find((g) => g.product?.id === id)!;
    expect(finishScope(group)).toBe('Sufit i wszystkie ściany');
    const lines = estimateRoomCost(d).lines;
    expect(lines.find((l) => l.id === 'robocizna-sciany-paint')?.quantity).toBe(24);
    expect(lines.filter((l) => l.editableKey === id)).toMatchObject([{ quantity: 1, totalPLN: 326 }]);
    expect(buildMaterialSuggestions(d).find((s) => s.materialId.endsWith(id))).toMatchObject({ quantity: 1 });
    expect(shoppingLinesFromCost(d).filter((l) => l.name.includes('H0912'))).toMatchObject([
      { quantity: 1, estimatedPrice: 326 },
    ]);
    expect(compareDesign(d).paintLiters).toBe(7.6);
  });

  it('keeps checked can prices, but never a price per square metre or another unit', () => {
    const checked = { ...asShopGood(parseProductLink(paint.sourceUrl)!), price: 267.3 };
    const d = { ...make(), goods: [checked] };
    expect(ceilingChoices(d, '99381378')[0].increment).toBe(267.3);
    expect(estimateRoomCost(on(d, id)).lines.find((l) => l.editableKey === id)?.unitPricePLN).toBe(267.3);
    expect(ceilingChoices({ ...d, goods: [{ ...checked, unit: 'm²' }] }, '99381378')[0].increment).toBe(326);
  });
  it('transfers manual purchase overrides, supports undo and removes only the ceiling', () => {
    const good = { ...asShopGood(parseProductLink(paint.sourceUrl)!), quantity: 2 };
    const start = { ...make(), goods: [good], priceOverrides: { [good.id]: 43.12 } };
    const saved = reduceEditor(createEditorState(start), { type: 'setCeilingPaint', materialId: id });
    const d = currentDesign(saved);
    expect(d.goods).toHaveLength(0);
    expect(measuredGood(good, d)).toBeTruthy();
    expect(d.priceOverrides?.[id]).toEqual(43.12);
    const undone = currentDesign(reduceEditor(saved, { type: 'undo' }));
    // Undo restores values, but is itself a new edit for autosave.
    expect(Date.parse(undone.updatedAt)).toBeGreaterThanOrEqual(Date.parse(start.updatedAt));
    expect(undone).toEqual({ ...start, updatedAt: undone.updatedAt });
    const shared = reduceEditor(saved, { type: 'setWallMaterial', materialId: id });
    const removed = currentDesign(reduceEditor(shared, { type: 'setCeilingPaint' }));
    expect(removed.wallMaterialId).toBe(id);
    expect(removed.ceilingPaintId).toBeUndefined();
    expect(estimateRoomCost(removed).lines.find((l) => l.editableKey === id)?.unitPricePLN).toBe(43.12);
  });
  it('keeps only the same seller and SKU together, excludes unknown delivery, includes tools', () => {
    const base = { ...make(), wallFinish: 'tiles' as const, wallMaterialId: undefined };
    const a = on({ ...base, id: 'a' }, id);
    const b = { ...a, id: 'b' };
    expect(finishScope(finishAreas(a).find((g) => g.product?.id === id)!)).toBe('Sufit');
    expect(toolKit(a).find((g) => g.id === 'roll')?.title).toMatch(/Malowanie/);
    const basket = buildOrders([a, b], { postcode: '30-001', shareTools: false, pickup: false });
    expect(basket.lines.find((l) => l.sku === '99381378')).toMatchObject({
      quantity: 1,
      separate: 2,
      amount: 32600,
      saving: 32600,
    });
    expect(basket.orders.find((g) => g.seller === 'Q-COVER')!.delivery.grosze).toBeUndefined();
    expect(basket.final).toBeUndefined();
  });
  it('follows a cutout and a niche, hides the ceiling from above and keeps the camera inside', () => {
    for (const shape of ['l', 'niche'] as const) {
      const d = on(
        {
          ...make(),
          shape,
          widthM: 4,
          lengthM: 5,
          cutout: { corner: 'nw', lengthM: 3, widthM: 2 },
          niche: { wall: 'north', offsetM: 1, widthM: 1, depthM: 0.5 },
        },
        id
      );
      const offer = ceilingChoices(d, '99381378')[0];
      expect(offer.area).toBe(shape === 'l' ? 14 : 20.5);
      const pose = cameraForPreset('ceiling', d);
      const { theta, phi, radius } = cartesianToSpherical(pose.position, pose.target);
      const eye = sphericalToCartesian(pose.target, radius, theta, phi, true);
      expect(pointInRoom(eye[0], eye[2], roomOutline(d))).toBe(true);
      expect(eye[1]).toBeCloseTo(pose.position[1], 5);
      expect(eye[1]).toBeLessThan(pose.target[1]);
      expect(wallsHiddenForCamera(eye, d, 'ceiling')).toEqual([]);
      const scene = buildThreeRoom(d, 'ceiling');
      const mesh = scene.getObjectByName('ceiling-paint');
      expect(mesh?.position.y).toBe(d.heightM);
      expect(mesh).toMatchObject({ material: { side: 1 } });
      disposeObject(scene);
    }
  });
});
