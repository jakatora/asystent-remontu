import { describe, expect, it } from 'vitest';
import { TILE_RATES, TILE_BASKETS } from '@/data/designer-tile-delivery';
import { groupDelivery } from './designer-delivery';
import { createRoomDesign } from './factory';
import { FINISH_CATALOG, getFinishProduct, quantityForFinish } from './finish-catalog';
import { quoteFinishShipment, sortFinishDelivery } from './finish-delivery';
import { asShopGood } from './local-shop';
import { parseProductLink } from './product-link';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { estimateRoomCost } from './room-cost';
import { buildOrders, shoppingText } from './room-orders';
import { parseDesign, serializeDesign } from './serialize';
import { quoteSelection } from './surface-measure';
import {
  billedArea,
  finishTileCharge,
  tileCharge,
  tileCondition,
  tileRate,
  tileShippingNote,
} from './tile-delivery';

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
const line = (sku: string, quantity: number) => {
  const c = tileRate(sku)!;
  const charge = tileCharge(c.sourceUrl, c.pack, c.value, quantity)!;
  return { sku, quantity, unit: 'opak.', tileCharge: charge, amount: charge.amount };
};

describe('Confirmed courier quotes for ceramic tiles sold by area', () => {
  it('replays each exact receipt in either order with a current catalogue card and whole cartons', () => {
    const cards = new Map(FINISH_CATALOG.map((p) => [p.sourceUrl, p]));
    expect(TILE_RATES.length).toBeGreaterThanOrEqual(34);
    expect(TILE_BASKETS.filter((r) => r.products.length > 1).length).toBeGreaterThanOrEqual(39);
    const receipts = new Set<string>();
    for (const c of TILE_RATES) {
      expect(tileRate(c.sku)).toBe(c);
      expect(finishTileCharge(cards.get(c.sourceUrl)!, 1)?.amount).toBe(money(c.value));
      expect(tileCondition(c.sourceUrl, now)).toContain('do ' + c.leadDays + ' dni');
      expect(tileCondition(c.sourceUrl, now + 31 * 86400000)).toBeUndefined();
      expect(tileCharge(c.sourceUrl, c.pack, c.value, c.maxOrder + 1)).toBeUndefined();
      expect(
        TILE_BASKETS.some(
          (b) => b.products.length === 1 && b.products[0].sku === c.sku && b.products[0].quantity === 1
        )
      ).toBe(true);
    }
    for (const r of TILE_BASKETS) {
      const parts = r.products
        .map((p) => {
          const item = line(p.sku, p.quantity);
          expect(item.amount).toBe(money(p.subtotalPLN));
          return item;
        })
        .reverse();
      const id = parts
        .map((p) => p.sku + 'x' + p.quantity)
        .sort()
        .join('+');
      expect(receipts.has(id)).toBe(false);
      receipts.add(id);
      const subtotal = parts.reduce((sum, p) => sum + p.amount, 0);
      expect(subtotal + money(r.value)).toBe(money(r.totalPLN));
      const d = groupDelivery(r.store, subtotal, false, dest, parts, now);
      expect(d.checkoutAt).toBe(r.fetchedAt);
      expect(d.tile?.packs).toBe(parts.reduce((sum, p) => sum + p.quantity, 0));
      if (d.tile?.split) {
        expect(parts).toHaveLength(1);
        const { first, second, firstFee, secondFee } = d.tile.split;
        expect(first + second).toBe(parts[0].quantity);
        expect(firstFee + secondFee).toBe(d.grosze);
        expect(d.grosze!).toBeLessThan(money(r.value));
      } else expect(d.grosze).toBe(money(r.value));
    }
  });

  it('rounds the price once per purchased area, including saved selections and shopping-only products', () => {
    const q = quantityForFinish(vertigo, 5.72);
    expect(q).toMatchObject({ packages: 5, unitPricePLN: 95.63, totalPLN: 478.14 });
    expect(billedArea(q.tileCharge!).replace(/\u00a0/g, ' ')).toBe('6,65 m² × 71,90 zł/m²');
    expect(quoteFinishShipment(vertigo, 5, q.totalPLN, dest)).toMatchObject({
      total: 59714,
      delivery: { grosze: 11900 },
    });
    expect(quoteFinishShipment(vertigo, 5, q.totalPLN, city).total).toBe(52314);
    const good = { ...asShopGood(parseProductLink(vertigo.sourceUrl)!), quantity: 5 };
    for (const [design, key] of [
      [bath(vertigo), vertigo.id],
      [{ ...room, goods: [good] }, good.id],
    ] as const) {
      const loaded = parseDesign(serializeDesign(design))!;
      const c = estimateRoomCost(loaded).lines.find((l) => l.url === vertigo.sourceUrl)!;
      expect(c.totalPLN).toBe(478.14);
      const order = shop(buildOrders([loaded], dest, [], [], now));
      expect(order.subtotal).toBe(47814);
      expect(order.lines[0].price).toBeUndefined();
      expect(order.delivery.grosze).toBe(11900);
      for (const value of [95.63, 100]) {
        const edited = { ...loaded, priceOverrides: { [key]: value } };
        const manual = shop(buildOrders([edited], dest, [], [], now));
        expect(manual.subtotal).toBe(5 * money(value));
        expect(manual.delivery.grosze).toBeUndefined();
      }
    }
  });

  it('requires an exact basket and never applies a courier fee to ineligible purchases', () => {
    const p = line('151995', 5);
    for (const invalid of [
      { ...p, unit: 'szt.' },
      { ...p, tileCharge: undefined },
      { ...p, amount: 78481 },
      { ...p, sku: '108329' },
      { ...p, quantity: 4 },
    ]) {
      expect(
        groupDelivery('merkurymarket', invalid.amount, false, dest, [invalid], now).grosze
      ).toBeUndefined();
    }
    expect(groupDelivery('merkurymarket', p.amount + 1, false, dest, [p], now).grosze).toBeUndefined();
    expect(groupDelivery('merkurymarket', p.amount * 2, false, dest, [p, p], now).grosze).toBeUndefined();
    expect(groupDelivery('merkurymarket', p.amount, true, dest, [p], now).grosze).toBeUndefined();
    expect(
      groupDelivery('merkurymarket', p.amount, false, { ...dest, pickup: true }, [p], now)
    ).toMatchObject({ reason: 'pickup', grosze: 0 });
    expect(groupDelivery('merkurymarket', p.amount, false, city, [{ ...p, quantity: 181 }], now).reason).toBe(
      'stock'
    );
    expect(quoteFinishShipment(floor, 46, 7220.16, dest).total).toBeUndefined();
    expect(quoteFinishShipment({ ...floor, tileArticle: 'wrong' }, 5, 784.8, dest).total).toBeUndefined();
    expect(quoteFinishShipment(floor, 5, 784.8, city).total).toBe(82980);
    for (const to of [
      { ...dest, postcode: '30-020' },
      { ...dest, postcode: '' },
      { ...dest, now: now - 86400000 },
      { ...dest, now: now + 31 * 86400000 },
    ])
      expect(quoteFinishShipment(floor, 5, 784.8, to).total).toBeUndefined();
    const manual = { ...room, priceOverrides: { [floor.id]: 156.96 } };
    expect(sortFinishDelivery(quoteSelection(manual, 'floor', 'all', [floor], true), dest).complete).toBe(0);
  });

  it('compares a split and an optional extra box without increasing the order', () => {
    const shipment = quoteFinishShipment(floor, 41, 6435.36, dest);
    expect(shipment).toMatchObject({
      total: 667336,
      delivery: {
        grosze: 23800,
        orders: 2,
        comparedCheckout: 24900,
        tile: { packs: 41, spare: { packs: 42, total: 659232, saving: 8104 } },
      },
    });
    expect(tileShippingNote(shipment.delivery.tile!)).toContain('81,04');
    expect(quoteFinishShipment(floor, 42, 6592.32, dest).delivery.grosze).toBe(0);
    expect(quoteFinishShipment(floor, 41, 6435.36, city)).toMatchObject({
      total: 643536,
      delivery: { grosze: 0, reason: 'area' },
    });
    const design = { ...bath(), lengthM: 9, widthM: 5.9 };
    const cart = buildOrders([design], dest, [], [], now);
    expect(shop(cart).lines[0].quantity).toBe(41);
    expect(shoppingText(cart, dest)).toContain('42 opak.');
  });

  it('recalculates the joint delivery when the checked wall boxes are removed', () => {
    const d = parseDesign(serializeDesign(bath(floor, wall)))!;
    const basket = buildOrders([d], dest, [], [], now);
    const order = shop(basket);
    expect(order.lines.map((l) => [l.quantity, l.amount])).toEqual([
      [5, 78480],
      [17, 220075],
    ]);
    expect(order.subtotal + order.delivery.grosze!).toBe(310455);
    const text = shoppingText(basket, dest);
    expect(text).toContain('przelew tradycyjny');
    expect(text).not.toContain(dest.postcode);
    expect(text.match(/3104,55/g)).toHaveLength(1);
    const one = shop(buildOrders([d], dest, [], [order.lines[1].key], now));
    expect(one.subtotal + one.delivery.grosze!).toBe(90380);
    expect(shop(buildOrders([d], city, [], [], now)).delivery.grosze).toBe(0);
  });

  it('pools demand before rounding without calling a rounding difference a saved box', () => {
    const together = (d: ReturnType<typeof bath>) =>
      shop(buildOrders([d, { ...d, id: 'second' }], dest, [], [], now));
    expect(together(bath(vertigo)).lines[0]).toMatchObject({
      quantity: 10,
      separate: 10,
      amount: 95627,
      saving: 0,
    });
    const result = together(bath(wall));
    expect(result.lines[0]).toMatchObject({ quantity: 9, separate: 10, amount: 116510, saving: 12946 });
    expect(result.delivery.grosze).toBe(11900);
  });
});
