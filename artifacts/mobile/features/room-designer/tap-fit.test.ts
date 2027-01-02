import { describe, expect, it } from 'vitest';
import type { RoomDesign } from '@/types/room-designer';
import { KITCHEN_TAPS } from '@/data/designer-taps';
import { createPlacedItem, createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { buildRoomCostHtml, buildRoomCostSummary, shoppingLinesFromCost } from './cost-export';
import { estimateRoomCost } from './room-cost';
import { buildOrders } from './room-orders';
import { parseProductLink } from './product-link';
import { localDepartment, searchLocalGoods } from './shop-browser';
import { searchSinks, sinkKey, sinkProduct } from './sink-products';
import { sinkRowOptions } from './sink-bases';
import { fitSink, installedSink, restoreSink } from './sink-layout';
import { kitchenTap, searchTaps, tapCards, tapPurchase } from './tap-products';
import { tapClearance, tapSize } from './tap-fit';
import { buildFurnitureModel } from './furniture-models';

const room = createRoomDesign({ roomType: 'kuchnia', withStarterLayout: true });
const base = sinkRowOptions(room).find((b) => b.key.startsWith('set-238042'))!;
const tap = kitchenTap('store:castorama:3663602482017')!;
const sink = sinkProduct('store:leroymerlin:95484807')!;
const original = { shopKey: sinkKey(sink), side: 'right' as const, topDepthCm: 60.5 };
const spec = { ...original, tapKey: sinkKey(tap) };
const magic = searchTaps('5907798723539')[0];
const manual = { ...original, tapKey: sinkKey(magic) };
const place = (d: RoomDesign) =>
  reduceEditor(createEditorState(d), { type: 'fitSink', id: base.item.id, spec, create: base.create });
const reload = (d: RoomDesign) => parseDesign(serializeDesign(d))!;
const target = (d: RoomDesign) => d.items.find((i) => i.fittedSink)!;
const d = reload(currentDesign(place(room)));
const item = target(d);
const config = { shareTools: false, pickup: false, postcode: '' };

describe('Product selection for a kitchen mixer', () => {
  it('uses the same product, price and picture in the department and picker', () => {
    const offers = new Map(localDepartment(undefined, 'kuchnia').map((c) => [c.good.id, c]));
    expect(tapCards.size).toBe(KITCHEN_TAPS.length);
    for (const p of tapCards.values()) {
      const key = sinkKey(p);
      expect(kitchenTap(key)).toBe(p);
      expect(parseProductLink(p.sourceUrl)).toMatchObject({ store: p.store, sku: p.sku });
      expect(searchTaps(p.sourceUrl)).toEqual([p]);
      expect(p.image).toMatch(/^https:\/\//);
      const offer = offers.get(key);
      expect(offer?.section).toBe('Baterie kuchenne');
      expect(offer?.good.unit).toBe('szt.');
      expect(offer?.good.price).toBe(p.value);
      expect(offer?.good.image).toBe(p.image);
      expect(tapSize(p)).toBe(p.heightMm);
    }
  });
  it('searches by Polish synonyms, shop, SKU and EAN', () => {
    for (const shop of ['leroymerlin', 'merkurymarket', 'castorama', 'bricomarche'] as const) {
      expect(searchTaps('czarny kran', shop).some((p) => p.value != null)).toBe(true);
      expect(searchLocalGoods('czarna bateria kuchenna', shop).some((g) => kitchenTap(g.id))).toBe(true);
    }
    expect(searchTaps(tap.sku)).toEqual([tap]);
    expect(searchTaps(tap.sourceUrl, 'leroymerlin')).toEqual([]);
    expect(magic.name).toMatch(/MAGIC/i);
  });
});

describe('Finished sink and tap', () => {
  it('preserves the selected model in the design, 3D assembly, estimate and shopping list', () => {
    expect(item.fittedSink).toEqual(spec);
    const mesh = buildFurnitureModel(item, null)!.getObjectByName('kitchen-tap')!;
    expect(mesh.getObjectByName('tap-outlet')!.position.z).toBeCloseTo(0.195, 5);
    expect(mesh.getObjectByName('tap-spout')).toBeDefined();
    for (const report of [buildRoomCostSummary(d), buildRoomCostHtml(d)]) {
      expect(report).toContain('Gevuina');
      expect(report).toContain('45,2 cm');
      expect(report).toContain('19,5 cm');
      expect(report).not.toContain('baterię..');
    }
    expect(estimateRoomCost(d).lines.find((l) => l.id === spec.tapKey)).toMatchObject({
      quantity: 1,
      unitPricePLN: 308,
      totalPLN: 308,
    });
    expect(buildOrders([d], config).lines.find((l) => l.sku === tap.sku)).toMatchObject({
      quantity: 1,
      amount: 30800,
    });
  });
  it('keeps the previous sink without corrupt, unknown or duplicate mixer data', () => {
    expect(restoreSink(original)).toEqual(original);
    const bundle = { ...original, shopKey: sinkKey(searchSinks('5901736568800')[0]) };
    for (const bad of [
      { ...spec, tapKey: 'unlisted' },
      manual,
      { ...manual, tapHeightMm: NaN },
      { ...manual, tapHeightMm: 750 },
      { ...bundle, tapKey: spec.tapKey },
    ]) {
      expect(fitSink(d, item.id, bad)).toBeUndefined();
      expect(restoreSink(bad)).toEqual(bad.shopKey === bundle.shopKey ? bundle : original);
    }
    expect(restoreSink({ ...spec, tapHeightMm: 300 })).toEqual(spec);
    const swapped = reload({ ...d, ...fitSink(d, item.id, bundle) });
    expect(target(swapped).fittedSink).toEqual(bundle);
    expect(estimateRoomCost(swapped).lines.some((l) => l.id === spec.tapKey)).toBe(false);
  });
  it('requires a personal measurement for unlisted heights and removes only the tap on request', () => {
    expect(magic.heightMm).toBeUndefined();
    expect(magic.reachMm).toBe(239);
    const choice = { ...manual, tapHeightMm: 335 };
    const updated = reload({ ...d, ...fitSink(d, item.id, choice) });
    expect(target(updated).fittedSink).toEqual(choice);
    expect(buildRoomCostSummary(updated)).toContain('33,5 cm (własna)');
    expect(estimateRoomCost(updated).lines.find((l) => l.id === manual.tapKey)?.totalPLN).toBe(449);
    const cleared = reload({ ...updated, ...fitSink(updated, item.id, original) });
    expect(target(cleared).fittedSink).toEqual(original);
    expect(buildOrders([cleared], config).lines.some((l) => l.sku === magic.sku)).toBe(false);
    expect(buildFurnitureModel(target(cleared), null)?.getObjectByName('kitchen-tap')).toBeUndefined();
  });
  it('uses exactly one spare, preserves price, and supports undo and owned purchases', () => {
    const good = tapPurchase(tap);
    const source = { ...room, goods: [{ ...good, quantity: 2 }], priceOverrides: { [good.id]: 299 } };
    const state = place(source);
    const kitchen = reload(currentDesign(state));
    expect(kitchen.goods?.find((g) => g.id === good.id)?.quantity).toBe(1);
    expect(estimateRoomCost(kitchen).lines.find((l) => l.id === good.id)).toMatchObject({
      quantity: 2,
      totalPLN: 598,
    });
    expect(buildOrders([kitchen], config).lines.find((l) => l.sku === tap.sku)).toMatchObject({
      quantity: 2,
      amount: 59800,
    });
    expect(currentDesign(reduceEditor(state, { type: 'undo' })).goods).toEqual(source.goods);
    const owned = reload(currentDesign(place({ ...room, goods: [good], ownedItemIds: [good.id] })));
    expect(shoppingLinesFromCost(owned).some((l) => l.materialId.endsWith(good.id))).toBe(false);
  });
  it('checks window height and clearance under hanging cupboards, including the planned worktop and rim', () => {
    const fit = installedSink(d, item)!.tap!;
    expect(fit.warning).toContain('oknem');
    const high = { ...d, openings: d.openings.map((o) => ({ ...o, sillM: 1.55 })) };
    expect(installedSink(high, item)?.tap?.warning).not.toContain('oknem');
    const upper = {
      ...createPlacedItem('wall-cabinet', fit.x, fit.y),
      x: fit.x,
      y: fit.y,
      widthM: 0.3,
      depthM: 0.3,
      heightM: 0.6,
      mountM: item.heightM + 0.033 + 0.4,
    };
    const limited = { ...d, items: [...d.items, upper] };
    expect(installedSink(limited, item)?.tap).toMatchObject({ available: 400, margin: -52 });
    expect(installedSink(limited, item)?.problem).toContain('Brakuje 5,2 cm');
    expect(fitSink(limited, item.id, spec)).toBeUndefined();
    const short = { ...spec, tapKey: 'store:leroymerlin:86223891' };
    const fixed = { ...limited, ...fitSink(limited, item.id, short) };
    expect(installedSink(fixed, target(fixed))?.tap).toMatchObject({
      height: 340,
      margin: 60,
      problem: undefined,
    });
  });
  it('rotates the suggested mounting point with the cabinet', () => {
    const centre = { ...item, x: 1.7, y: 1.5 };
    const positions = ([0, 90, 180, 270] as const).map(
      (rotationDeg) => tapClearance(d, { ...centre, rotationDeg }, sink, 60.5, 'right', spec)!
    );
    const offset = centre.y - positions[0].y;
    expect(offset).toBeGreaterThan(0.1);
    expect(positions[1].x).toBeCloseTo(centre.x - offset);
    expect(positions[2].y).toBeCloseTo(centre.y + offset);
    expect(positions[3].x).toBeCloseTo(centre.x + offset);
  });
});
