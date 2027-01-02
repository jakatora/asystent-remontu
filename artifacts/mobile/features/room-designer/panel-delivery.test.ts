import { describe, it, expect } from 'vitest';
import { PANEL_BASKETS } from '@/data/designer-panel-delivery';
import { SLAT_CARDS } from '@/data/designer-slat-panels';
import { createRoomDesign } from './factory';
import { homeDeliveryFrom } from './cartons';
import { previewFinishes } from './compare-finishes';
import { groupDelivery, localZone } from './designer-delivery';
import { getFinishProduct } from './finish-catalog';
import { quoteFinishShipment, sortFinishDelivery, compareSampleOrders } from './finish-delivery';
import { marketPanel, panelCondition } from './panel-availability';
import { buildOrders, shoppingText } from './room-orders';
import { quoteSelection } from './surface-measure';
import { wallOptionForQuery } from './estimate-gaps';

const now = Date.parse('2027-01-02T10:00:00Z');
const dest = { postcode: '00-002', now, shareTools: false, pickup: false };
const expired = Date.parse('2027-02-01T10:00:00Z');
const krakow = { ...dest, postcode: '30-001' };
const mm = (code: string) => getFinishProduct('finish:store:merkurymarket:' + code)!;
const simple = mm('170305'),
  linerio = mm('106004'),
  black = mm('150634');
const room = (heightM = 2.7) =>
  createRoomDesign({ roomType: 'pokoj', withStarterLayout: true, lengthM: 3.8, widthM: 3.2, heightM });
const parcel = (sku: string, quantity: number) => ({
  sku,
  quantity,
  unit: 'szt.',
  amount: Math.round(marketPanel(sku)!.value * 100) * quantity,
});
describe('Wysyłka lameli', () => {
  it('the price on a card cannot turn a different quantity, unit, seller or postcode into a checkout', () => {
    const p = parcel('170305', 33);
    const one = (patch: Partial<typeof p>, postcode = dest.postcode, seller?: string) =>
      groupDelivery(
        'merkurymarket',
        patch.amount ?? p.amount,
        false,
        { postcode },
        [{ ...p, ...patch }],
        now,
        seller
      );
    expect(one({})).toMatchObject({ grosze: 9999, panelQuantity: 33, checkoutMode: 'panel' });
    expect(one({ unit: 'm²' }).grosze).toBeUndefined();
    expect(one({ amount: p.amount + 1 }).grosze).toBeUndefined();
    expect(one({ quantity: 32 }).grosze).toBeUndefined();
    expect(one(parcel('170305', 34)).grosze).toBeUndefined();
    expect(one(parcel('170305', 100)).grosze).toBeUndefined();
    expect(one({}, '30-020')).toEqual({ reason: 'choose' });
    expect(one({}, '99-999').grosze).toBeUndefined();
    expect(one({}, dest.postcode, 'inny').grosze).toBeUndefined();
    expect(one({}, krakow.postcode)).toMatchObject({ reason: 'area', grosze: 0 });
    expect(localZone('22-401')).toBe('Zamość');
    expect(one({}, '22-401')).toMatchObject({ grosze: 9999 });
    expect(one(parcel('170305', 181), krakow.postcode)).toEqual({ reason: 'stock' });
    expect(groupDelivery('merkurymarket', p.amount * 6, false, krakow, Array(6).fill(p), now)).toEqual({
      reason: 'stock',
    });
    expect(groupDelivery('merkurymarket', p.amount, false, { ...dest, pickup: true }, [p], now)).toEqual({
      reason: 'pickup',
      grosze: 0,
    });
    expect(groupDelivery('merkurymarket', p.amount, false, krakow, [p], expired).grosze).toBeUndefined();
    expect(
      groupDelivery(
        'merkurymarket',
        p.amount + 100,
        false,
        dest,
        [p, { sku: 'other', unit: 'szt.', quantity: 1, amount: 100 }],
        now
      ).grosze
    ).toBeUndefined();
  });
  it('ranks complete orders with transport, keeps starting rates out and expires them', () => {
    const leroy = getFinishProduct('finish:store:leroymerlin:91044206')!;
    const rows = quoteSelection(room(), 'wall', 'north', [leroy, linerio, black, simple], false);
    const { listing, fees, complete } = sortFinishDelivery(rows, dest);
    expect(listing.map((r) => r.product.id)).toEqual([black, simple, linerio, leroy].map((p) => p.id));
    expect(complete).toBe(3);
    expect(listing.map((r) => fees.get(r.product.id)?.total)).toEqual([224899, 240834, 321735, undefined]);
    expect(fees.get(leroy.id)?.from?.value).toBe(99);
    expect(quoteFinishShipment(leroy, 33, 2771.67, { ...dest, now: expired }).from).toBeUndefined();
    expect(quoteFinishShipment(simple, 121, 8463.95, dest)).toMatchObject({
      total: 846395,
      delivery: { grosze: 0, checkoutAt: '2027-01-02' },
    });
    expect(quoteFinishShipment(linerio, 1, 89.95, dest)).toMatchObject({
      total: 18895,
      delivery: { checkoutMode: 'bulky' },
    });
    expect(quoteFinishShipment(black, 17, 1869.15, krakow)).toMatchObject({
      total: 190914,
      delivery: { grosze: 3999 },
    });
    expect(quoteFinishShipment(simple, 33, 2308.35, krakow)).toMatchObject({
      total: 230835,
      delivery: { grosze: 0, area: 'Kraków' },
    });
    expect(quoteFinishShipment(simple, 33, 2308.35, { ...dest, now: expired }).total).toBeUndefined();
  });
  it('lead times and availability belong to the correct store and product', () => {
    expect(wallOptionForQuery('Modern Line Slim')).toBe('slats');
    expect(panelCondition(simple.sourceUrl, now)).toContain('do 5 dni roboczych');
    expect(panelCondition(linerio.sourceUrl, now)).toContain('Na zamówienie · do 10 dni');
    expect(panelCondition(black.sourceUrl, expired)).toContain('Potwierdź');
    expect(panelCondition('https://example.org/', now)).toBeUndefined();
    const lm = SLAT_CARDS.filter((c) => c.store === 'leroymerlin');
    expect(lm.length).toBeGreaterThanOrEqual(17);
    for (const c of lm) {
      expect([99, 229]).toContain(homeDeliveryFrom(c.sourceUrl, undefined, now)?.value);
      expect(homeDeliveryFrom(c.sourceUrl, 'inny', now)).toBeUndefined();
    }
    expect(new Set(PANEL_BASKETS.flatMap((e) => e.products.map((p) => p.sku))).size).toBe(29);
  });
  it('a cheaper split requires two complete checkouts, respects the shared local truck and keeps unknown goods out', () => {
    const a = previewFinishes(room(), 'wall', 'north', [simple])[0];
    const b = previewFinishes(room(), 'wall', 'east', [black])[0];
    const d = [a.preview, b.preview];
    const order = (zip: string, marked: string[] = []) =>
      buildOrders(d, { ...dest, postcode: zip }, [], marked, now);
    const cart = order(dest.postcode);
    const panels = cart.orders.find((o) => o.store === 'merkurymarket')!;
    expect(panels.delivery).toMatchObject({
      orders: 2,
      grosze: 13998,
      panelOrders: expect.arrayContaining([
        { sku: '170305', quantity: 33, grosze: 9999 },
        { sku: '150634', quantity: 17, grosze: 3999 },
      ]),
    });
    const summary = shoppingText(cart, dest);
    expect(summary).toContain('2 osobne zamówienia');
    expect(summary).toContain('kod 5600781 (17 szt.)');
    expect(cart.final).toBeUndefined();
    const owned = panels.lines.find((l) => l.url === black.sourceUrl)!;
    expect(
      order(dest.postcode, [owned.key]).orders.find((o) => o.store === 'merkurymarket')?.delivery.grosze
    ).toBe(9999);
    expect(order(krakow.postcode).orders.find((o) => o.store === 'merkurymarket')?.delivery).toMatchObject({
      reason: 'area',
      grosze: 0,
    });
    expect(compareSampleOrders([a, b], dest).every((o) => o.extra == null)).toBe(true);
  });
  it('pools 32 and 28 pieces before comparing a single 60-piece quote to two confirmed orders', () => {
    const a = previewFinishes(room(2.6), 'wall', 'north', [simple])[0];
    const b = previewFinishes(room(), 'wall', 'east', [simple])[0];
    const cart = buildOrders([a.preview, b.preview], dest, [], [], now);
    const order = cart.orders.find((o) => o.store === 'merkurymarket')!;
    expect(order.lines).toHaveLength(1);
    expect(order.delivery).toMatchObject({
      orders: 2,
      panelQuantity: 60,
      grosze: 19998,
      comparedCheckout: 24900,
    });
    expect(shoppingText(cart, dest)).toContain('49,02');
    expect(order.label.match(/kod 5600817/g)).toHaveLength(1);
    expect(order.label.match(/dostawa 99,99/g)).toHaveLength(2);
    expect(quoteFinishShipment(simple, 60, 4197, dest)).toMatchObject({
      total: 439698,
      delivery: { orders: 2, grosze: 19998 },
    });
    expect(quoteFinishShipment(linerio, 60, 5397, dest)).toMatchObject({
      total: 564600,
      delivery: { grosze: 24900 },
    });
    expect(quoteFinishShipment(simple, 60, 4197, krakow)).toMatchObject({
      total: 419700,
      delivery: { grosze: 0, reason: 'area' },
    });
  });
});
