import { describe, expect, it } from 'vitest';
import type { RoomDesign } from '@/types/room-designer';
import type { ShoppingItem } from '@/types/domain';
import { createRoomDesign } from './factory';
import { basketOptions, changeGroups } from './basket-options';
import { compareBaskets } from './basket-comparison';
import { estimateRoomCost } from './room-cost';
import { buildOrders } from './room-orders';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { getFinishProduct, FINISH_CATALOG } from './finish-catalog';
import { parseDesign, serializeDesign } from './serialize';
import { supplySets, packOffers } from './supply-range';
import { asShopGood } from './local-shop';
import { parseProductLink } from './product-link';

const bath: RoomDesign = {
  ...createRoomDesign({ roomType: 'lazienka', heightM: 2.6, widthM: 2.2, lengthM: 2.6 }),
  id: 'room',
  items: [],
  openings: [],
};
const find = (ean: string, shop: string) =>
  FINISH_CATALOG.find((p) => p.packEan === ean && p.sourceUrl.includes(shop))!;
const floor = find('4003992570830', 'bricomarche');
const paint = find('5902829026870', 'castorama');
const kitchen: RoomDesign = {
  ...createRoomDesign({ roomType: 'kuchnia', heightM: 2.6, widthM: 3, lengthM: 3.6 }),
  items: [],
  openings: [],
  floorMaterialId: floor.id,
  floorFinish: floor.floorFinish!,
  wallMaterialId: paint.id,
  wallFinish: 'paint',
};
const settings = { pickup: false, postcode: '30-001', shareTools: false };
const now = Date.parse('2027-01-02T10:00:00Z');
const compare = (d: RoomDesign) => compareBaskets(d, settings, now);
const summary = (d: RoomDesign) => buildOrders([d], settings, [], [], now);
const changes = (d: RoomDesign) =>
  changeGroups(d, estimateRoomCost(d).lines)
    .flat()
    .map((x) => x.key);

describe('Comparison of a complete room shopping basket', () => {
  it('compares each available packing combination by the actual order and keeps partial tariffs separate', () => {
    const result = compare(bath);
    const variants = basketOptions(bath);
    expect(new Set(variants.map((v) => v.key)).size).toBe(48);
    expect(result.count).toBe(48);
    const actual = variants.map((v) => summary(v.design));
    expect(result.products.cart.total).toBe(Math.min(...actual.map((c) => c.total)));
    expect(result.base.cart.total - result.products.cart.total).toBe(4001);
    expect(result.shops.cart.total - result.products.cart.total).toBe(1049);
    expect(result.shops.cart.orders.some(o => o.seller === 'DRAGON')).toBe(true);
    expect(result.shops.count).toBe(2);
    expect(result.products.count).toBe(3);
    expect(result.delivered).toBeUndefined();
    expect(result.known).toBe(0);
    expect(result.products.cart.final).toBeUndefined();
    expect(result.products.cart.unknown).toBeGreaterThan(0);
    expect(compare({ ...bath, includeLabor: true }).products.cart.total).toBe(result.products.cart.total);
  });

  it('does not present a zero-cost shipment or reorder anything in a completed room', () => {
    const checked = summary(kitchen).lines.map((l) => l.key);
    const q = compareBaskets(kitchen, settings, now, { items: [], prices: {}, checked });
    expect(q.base.cart.remaining).toBe(0);
    expect(q.products.key).toBe('');
    expect(q.delivered).toBeUndefined();
    expect(q.known).toBe(0);
    expect(q.count).toBe(1);
  });

  it('includes an actual local fee only on a complete remaining order, and expires it', () => {
    // All items other than the adhesive are already bought for this room.
    const checked = summary(bath)
      .lines.filter((l) => !l.parts.some((p) => p.lineId.startsWith('supply-adhesive')))
      .map((l) => l.key);
    const history = { items: [], prices: {}, checked };
    const q = compareBaskets(bath, settings, now, history);
    expect(q.known).toBe(1);
    const best = q.delivered!;
    expect(best.design.supplyPlans?.adhesive?.shop).toBe('merkurymarket');
    expect(best.cart.shipping).toBe(4500);
    expect(best.cart.final).toBe(best.cart.total + 4500);
    expect(best.cart.completed).toBe(checked.length);
    expect(q.products.cart.final).toBeUndefined();
    expect(compareBaskets(bath, settings, Date.parse('2028-01-01'), history).known).toBe(0);
    expect(compareBaskets(bath, { ...settings, pickup: true }, now, history).known).toBe(0);
  });

  it('keeps owned packs, hand-entered prices, loose quantities and edited or paid project lines', () => {
    const p = packOffers.find((o) => o.family === 'waterproofing' && o.store === 'bricomarche')!;
    const extra = asShopGood(parseProductLink(p.sourceUrl)!);
    for (const room of [
      { ...bath, priceOverrides: { [p.id]: 0 } },
      { ...bath, ownedItemIds: [p.id] },
      { ...bath, supplyPlans: { waterproofing: { owned: true } } },
      { ...bath, goods: [{ ...extra, quantity: 8 }] },
    ])
      expect(changes(room).some((key) => key.startsWith('waterproofing:'))).toBe(false);
    const linked = { ...bath, projectId: 'project' };
    const item: ShoppingItem = {
      id: 'a',
      projectId: 'project',
      name: 'Folia',
      materialId: 'designer:room:supply-waterproofing',
      unit: 'opak.',
      quantity: 2,
      estimatedPrice: 120,
      owned: false,
      purchased: true,
      itemType: 'material',
      tier: 'standard',
      createdAt: '2027-01-01',
    };
    const actual = estimateRoomCost(bath).lines.find((l) => l.supply?.family === 'waterproofing')!;
    for (const update of [
      { purchased: true },
      { purchased: false, customPrice: 300 },
      { purchased: true, quantity: 1 },
    ]) {
      const row = { ...item, ...update, unit: actual.unit };
      const q = compareBaskets(linked, settings, now, { items: [row], checked: [], prices: {} });
      expect(q.base.cart.changed + q.base.cart.covered).toBeGreaterThan(0);
      expect(q.products.design.supplyPlans?.waterproofing).toBeUndefined();
      expect(q.count).toBeLessThan(compare(linked).count);
    }
  });

  it('preserves custom consumption, demand and room geometry across multi-pack changes', () => {
    const room: RoomDesign = { ...bath, supplyPlans: { adhesive: { shop: 'merkurymarket', kgPerM2: 4.3 } } };
    const result = compare(room);
    expect(result.products.changes.length).toBeGreaterThanOrEqual(2);
    expect(result.products.design.supplyPlans?.adhesive?.kgPerM2).toBe(4.3);
    const lines = estimateRoomCost(room).lines;
    for (const candidate of basketOptions(room)) {
      for (const family of ['adhesive', 'waterproofing', 'silicone'] as const) {
        const demand = lines.find((l) => l.supply?.family === family)!.supply!.demand!;
        expect(supplySets(candidate.design, family, demand).active.capacity).toBeGreaterThanOrEqual(demand);
      }
    }
  });

  it('changes two shops by matching EAN in one undoable step and keeps the saved prices and quantities', () => {
    const result = compare(kitchen);
    const best = result.products;
    expect(result.base.cart.total - best.cart.total).toBe(10323);
    expect(best.changes.map((c) => c.proposed - c.current)).toEqual([-6923, -3400]);
    const original = createEditorState(kitchen);
    const action = { type: 'chooseBasket' as const, base: kitchen, key: best.key };
    const next = reduceEditor(original, action);
    const selected = currentDesign(next);
    expect(selected.floorMaterialId).toBe(find('4003992570830', 'castorama').id);
    expect(selected.wallMaterialId).toBe(find('5902829026870', 'bricomarche').id);
    expect(summary(parseDesign(serializeDesign(selected))!).total).toBe(best.cart.total);
    expect(reduceEditor(next, action)).toBe(next);
    expect(reduceEditor(original, { ...action, key: best.key + '|junk' })).toBe(original);
    const restored = currentDesign(reduceEditor(next, { type: 'undo' }));
    expect({ ...restored, updatedAt: kitchen.updatedAt }).toEqual(kitchen);
  });

  it('moves a shared ceiling and accent together without changing manual colours or a separate pack', () => {
    const room: RoomDesign = {
      ...kitchen,
      ceilingPaintId: paint.id,
      wallMaterialOverrides: { north: paint.id },
    };
    const best = compare(room).products;
    expect(getFinishProduct(best.design.ceilingPaintId)?.packEan).toBe(paint.packEan);
    expect(best.design.wallMaterialId).not.toBe(paint.id);
    expect(best.design.wallMaterialOverrides?.north).toBe(best.design.ceilingPaintId);
    expect(best.design.wallColor).toBe(room.wallColor);
    const second = find(paint.packEan!, 'bricomarche');
    const extra = asShopGood(parseProductLink(second.sourceUrl)!);
    for (const d of [
      { ...room, goods: [extra] },
      { ...room, priceOverrides: { [paint.id]: 80 } },
      { ...room, priceOverrides: { [second.id]: 50 } },
      { ...room, ceilingPaintId: second.id },
    ])
      expect(compare(d).products.design.wallMaterialId).toBe(paint.id);
  });
});
