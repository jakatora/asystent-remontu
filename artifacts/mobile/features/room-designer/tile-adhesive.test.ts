import { describe, expect, it } from 'vitest';
import { TILE_ADHESIVE } from '@/data/designer-tile-adhesive';
import { adhesiveNeed } from './adhesive';
import { compareBaskets } from './basket-comparison';
import { groupDelivery } from './designer-delivery';
import { createRoomDesign } from './factory';
import { getFinishProduct } from './finish-catalog';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { buildOrders, shoppingText } from './room-orders';
import { parseDesign, serializeDesign } from './serialize';
import { supplySets } from './supply-range';
import { tileCharge, tileRate } from './tile-delivery';
import { kitDelivery, kitNote } from './tile-adhesive';
import { compareKitGlue, previewTileKit } from './tile-kit-preview';

const now = Date.parse('2027-01-02T13:36:07Z');
const dest = { postcode: '00-002', now, pickup: false, shareTools: false };
const city = { ...dest, postcode: '30-001' };
const floor = getFinishProduct('solace-black-60')!;
const wall = getFinishProduct('tile:store:merkurymarket:108329')!;
const vertigo = getFinishProduct('tile:store:merkurymarket:69448')!;
const room = {
  ...createRoomDesign({
    roomType: 'lazienka',
    heightM: 2.6,
    widthM: 2.2,
    lengthM: 2.6,
    withStarterLayout: true,
  }),
  items: [],
};
function bath(tile = floor, other?: typeof floor) {
  let state = reduceEditor(createEditorState(room), { type: 'setFloorMaterial', materialId: tile.id });
  if (other) state = reduceEditor(state, { type: 'setWallMaterial', materialId: other.id });
  return currentDesign(state);
}
const shop = (cart: ReturnType<typeof buildOrders>) => cart.orders.find((o) => o.store === 'merkurymarket')!;
const money = (n: number) => Math.round(n * 100);

const observed = (receipt: (typeof TILE_ADHESIVE)[number]) =>
  receipt.products.map((p) => {
    const rate = tileRate(p.sku);
    return {
      sku: p.sku,
      unit: rate ? 'opak.' : 'worek',
      quantity: p.quantity,
      amount: money(p.subtotalPLN),
      tileCharge: rate ? tileCharge(rate.sourceUrl, rate.pack, rate.value, p.quantity) : undefined,
      catalogBag: !rate,
    };
  });
function options(d: ReturnType<typeof bath>, rate?: number) {
  const kg = adhesiveNeed({ ...d, supplyPlans: undefined }, rate)!.kg;
  const { choices } = supplySets(d, 'adhesive', kg);
  return { choices, pack: choices.find((x) => x.store === 'merkurymarket')! };
}
describe('Ceramic tiles and Atlas Plus in one delivery', () => {
  it('validates every distinct item, size and gross amount regardless of line order', () => {
    const keys = new Set<string>(),
      tiles = new Set<string>();
    for (const receipt of TILE_ADHESIVE) {
      const lines = observed(receipt).reverse();
      const key = lines
        .map((l) => l.sku + 'x' + l.quantity)
        .sort()
        .join('+');
      expect(keys.has(key)).toBe(false);
      keys.add(key);
      const subtotal = lines.reduce((sum, l) => sum + l.amount, 0);
      const q = groupDelivery('merkurymarket', subtotal, false, dest, lines, now);
      expect(q.tileKit, key).toBeDefined();
      expect(subtotal + money(receipt.value)).toBe(money(receipt.totalPLN));
      expect(q.grosze!).toBeLessThanOrEqual(money(receipt.value));
      const kit = q.tileKit!;
      const bought = lines.filter((l) => l.tileCharge);
      bought.forEach((l) => tiles.add(l.sku));
      expect(kit.packs).toBe(bought.reduce((s, l) => s + l.quantity, 0));
      expect(kit.kg).toBe(
        lines.reduce((s, l) => s + l.quantity * (l.sku === '59114' ? 20 : l.sku === '59115' ? 5 : 0), 0)
      );
      expect(kit.tiles + kit.glue).toBe(subtotal);
      if (kit.split) {
        expect(q.orders).toBe(2);
        expect(q.grosze!).toBeLessThan(money(receipt.value));
        expect(q.comparedCheckout).toBe(money(receipt.value));
      } else {
        expect(q.checkoutAt).toBe(receipt.fetchedAt);
        expect(q.grosze).toBe(money(receipt.value));
      }
      const extra = kit.separate ? kit.separate.tiles + kit.separate.glue - q.grosze! : 0;
      expect(kit.saving ?? 0).toBe(extra);
      if (!kit.separate) expect(kitNote(kit)).toBe('');
    }
    expect(keys.size).toBeGreaterThanOrEqual(122);
    expect(tiles.size).toBeGreaterThanOrEqual(34);
  });
  it('keeps the complete price consistent after applying, reopening, checking off and undoing', () => {
    for (const [design, kg, total, local, remaining] of [
      [bath(), 40, 103178, 95778, 90380],
      [bath(vertigo), 25, 69612, 62212, 59714],
      [bath(floor, wall), 120, 348849, 336949, 310455],
      [bath(vertigo, floor), 105, 362040, 350140, 326546],
    ] as const) {
      const { pack } = options(design);
      const preview = previewTileKit(design, pack, undefined, dest)!;
      expect(preview.total).toBe(total);
      expect(preview.fee.tileKit).toMatchObject({
        kg,
        saving: 11900,
        separate: { tiles: 11900, glue: 11900 },
      });
      const near = previewTileKit(design, pack, undefined, city)!;
      expect(near.total).toBe(local);
      expect(near.fee.tileKit?.saving).toBe(4500);
      const state = reduceEditor(createEditorState(design), {
        type: 'chooseSupply',
        family: 'adhesive',
        plan: { shop: pack.store },
      });
      const loaded = parseDesign(serializeDesign(currentDesign(state)))!;
      const cart = buildOrders([loaded], dest, [], [], now);
      const order = shop(cart);
      expect(order.delivery).toEqual(preview.fee);
      expect(order.subtotal + order.delivery.grosze!).toBe(total);
      const text = shoppingText(cart, dest);
      expect(text.match(/Płytki i klej z dostawą/g)).toHaveLength(1);
      expect(text).toContain('przelew tradycyjny');
      expect(text).not.toContain(dest.postcode);
      const keys = order.lines.filter((l) => l.catalogBag).map((l) => l.key);
      expect(keys).toHaveLength(pack.choices.length);
      const left = shop(buildOrders([loaded], dest, [], keys, now));
      expect(left.delivery.tileKit).toBeUndefined();
      expect(left.subtotal + left.delivery.grosze!).toBe(remaining);
      expect(currentDesign(reduceEditor(state, { type: 'undo' })).supplyPlans).toEqual(design.supplyPlans);
      const checked = buildOrders([design], dest, [], [], now)
        .lines.filter((l) => !l.tileCharge && !l.parts.some((p) => p.lineId.startsWith('supply-adhesive')))
        .map((l) => l.key);
      const result = compareBaskets(design, dest, now, { items: [], prices: {}, checked });
      expect(result.known).toBe(1);
      expect(result.delivered?.cart.final).toBe(total);
    }
  });
  it('uses zero only on the confirmed Kenya order and compares the independent delivery in the right zone', () => {
    const kenya = getFinishProduct('tile:store:merkurymarket:113663')!;
    const d = bath(kenya, kenya);
    const { pack, choices } = options(d);
    const preview = previewTileKit(d, pack, undefined, dest)!;
    expect(preview).toMatchObject({
      total: 696005,
      tiles: 644813,
      packs: 12,
      fee: { reason: 'courier', grosze: 0, tileKit: { kg: 160, saving: 23800 } },
    });
    const near = previewTileKit(d, pack, undefined, city)!;
    expect(near.fee).toMatchObject({ reason: 'area', grosze: 0, tileKit: { saving: 4500 } });
    const alt = (item: typeof preview) =>
      compareKitGlue(item, pack, choices, d, now).find((row) => row.other.store === 'castorama')!.difference;
    expect(alt(preview)).toBe(-3094);
    expect(alt(near)).toBe(8806);
    const altered = observed(TILE_ADHESIVE.find((r) => money(r.totalPLN) === 696005)!).map((l) =>
      l.catalogBag ? { ...l, quantity: 7, amount: 44793 } : l
    );
    const test = groupDelivery('merkurymarket', 689606, false, dest, altered, now);
    expect(test).toMatchObject({ orders: 2, grosze: 23800, tileKit: { split: true } });
    expect(test.comparedCheckout).toBeUndefined();
  });
  it('gives a strict freight threshold rather than granting free delivery to a cheaper glue', () => {
    const d = bath(vertigo);
    const { choices, pack } = options(d);
    const preview = previewTileKit(d, pack, undefined, dest);
    const compare = compareKitGlue(preview, pack, choices, d, now);
    expect(compare.map((c) => [c.other.store, c.deliveredTiles, c.minimum, c.difference])).toEqual([
      ['castorama', 59714, 66112, 3500],
      ['leroymerlin', 59714, 66213, 3399],
      ['bricomarche', 59714, 72708, -3096],
    ]);
    expect(compareKitGlue(preview, pack, choices, d, now + 31 * 86400000)).toEqual([]);
    expect(compareKitGlue(preview, pack, options(bath()).choices, d, now)).toEqual([]);
    const changed = { ...d, priceOverrides: { 'supply-adhesive': 63.98 } };
    const edited = options(changed);
    expect(compareKitGlue(preview, pack, edited.choices, changed, now).map((c) => c.other.store)).toEqual([
      'leroymerlin',
      'bricomarche',
    ]);
    expect(
      compareKitGlue(preview, pack, choices, { ...d, ownedItemIds: ['supply-adhesive'] }, now).length
    ).toBe(2);
    const unknown = previewTileKit(d, pack, undefined, { ...dest, postcode: '30-020' });
    expect(unknown?.total).toBeUndefined();
    expect(compareKitGlue(unknown, pack, choices, d, now)).toEqual([]);
  });
  it('offers two verified orders if the combined courier fee has never been observed', () => {
    const d = bath();
    const { pack } = options(d, 0.2);
    const two = previewTileKit(d, pack, 0.2, dest)!;
    expect(two.total).toBe(95378);
    expect(two.fee).toMatchObject({
      orders: 2,
      grosze: 13399,
      tileKit: { kg: 5, split: true, separate: { tiles: 11900, glue: 1499 } },
    });
    expect(two.fee.comparedCheckout).toBeUndefined();
    expect(two.fee.tileKit!.saving).toBeUndefined();
    expect(kitNote(two.fee.tileKit!)).toContain('14,99');
    const chosen = reduceEditor(createEditorState(d), {
      type: 'chooseSupply',
      family: 'adhesive',
      plan: { shop: pack.store, kgPerM2: 0.2 },
    });
    const saved = parseDesign(serializeDesign(currentDesign(chosen)))!;
    const basket = buildOrders([saved], dest, [], [], now);
    expect(shop(basket).delivery).toEqual(two.fee);
    const list = shoppingText(basket, dest);
    expect(list).toContain('2 osobne zamówienia');
    expect(list).toContain('Wspólna wysyłka do potwierdzenia.');
    expect(list.match(/953,78/g)).toHaveLength(1);
    expect(list).not.toContain(dest.postcode);
    const unknown = previewTileKit(d, options(d, 60).pack, 60, dest)!;
    expect(unknown.total).toBeUndefined();
    expect(unknown.fee.grosze).toBeUndefined();
  });
  it('requires verified rows and the exact sum, avoids seller, collection, date and zone mismatches', () => {
    const r = TILE_ADHESIVE.find((x) => money(x.totalPLN) === 103178)!;
    const lines = observed(r);
    const glue = lines.find((l) => l.catalogBag)!,
      tile = lines.find((l) => l.tileCharge)!;
    const q = (items: typeof lines, amount = 91278) =>
      groupDelivery('merkurymarket', amount, false, dest, items, now);
    for (const change of [
      { sku: '59115' },
      { catalogBag: false },
      { quantity: 1 },
      { quantity: 2.5 },
      { quantity: 181 },
      { amount: 12797 },
      { unit: 'm²' },
    ]) {
      expect(q([tile, { ...glue, ...change }]).tileKit).toBeUndefined();
    }
    for (const change of [
      { sku: '69448' },
      { quantity: 4 },
      { unit: 'szt.' },
      { tileCharge: undefined },
      { amount: 78479 },
    ]) {
      expect(q([glue, { ...tile, ...change }]).tileKit).toBeUndefined();
    }
    expect(q([tile, glue, glue], 104076).tileKit).toBeUndefined();
    expect(q([tile, glue, { ...glue, sku: 'other' }], 104076).tileKit).toBeUndefined();
    expect(q(lines, 91279).tileKit).toBeUndefined();
    for (const override of [
      { postcode: '30-020' },
      { postcode: '00-xxx' },
      { postcode: '' },
      { pickup: true },
    ]) {
      expect(
        groupDelivery('merkurymarket', 91278, false, { ...dest, ...override }, lines, now).tileKit
      ).toBeUndefined();
    }
    for (const day of ['2027-01-01', '2027-02-02']) {
      expect(
        groupDelivery('merkurymarket', 91278, false, dest, lines, Date.parse(day)).tileKit
      ).toBeUndefined();
    }
    expect(groupDelivery('merkurymarket', 91278, true, dest, lines, now).tileKit).toBeUndefined();
    expect(groupDelivery('merkurymarket', 91278, false, dest, lines, now, 'Seller').tileKit).toBeUndefined();
    expect(groupDelivery('castorama', 91278, false, dest, lines, now).tileKit).toBeUndefined();
    const better = kitDelivery({ reason: 'unknown' }, lines, 91278, now, () => ({
      grosze: 5000,
      reason: 'courier',
    }));
    expect(better).toMatchObject({
      orders: 2,
      grosze: 10000,
      comparedCheckout: 11900,
      tileKit: { split: true },
    });
  });
  it('never promotes an owned, manually priced, incomplete or stale kit', () => {
    const d = bath();
    const { pack } = options(d);
    const first = pack.choices[0].offer;
    const manual = { ...d, priceOverrides: { [first.id]: first.value } };
    expect(previewTileKit(manual, options(manual).pack, undefined, dest)).toBeUndefined();
    expect(previewTileKit({ ...d, ownedItemIds: [first.id] }, pack, undefined, dest)).toBeUndefined();
    expect(previewTileKit({ ...d, ownedItemIds: [first.goodId] }, pack, undefined, dest)).toBeUndefined();
    expect(previewTileKit(d, { ...pack, cost: pack.cost + 1 }, undefined, dest)).toBeUndefined();
    expect(
      previewTileKit(d, pack, undefined, { ...dest, now: Date.parse('2027-02-02') })?.total
    ).toBeUndefined();
    expect(previewTileKit(d, pack, undefined)?.total).toBeUndefined();
  });
});
