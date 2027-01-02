import { describe, it, expect } from 'vitest';
import { RETAIL_TAP_OFFERS } from '@/data/designer-tap-offers';
import { bathTap, bathTapId, bathTapPurchase, type BathTap } from './bath-tap-products';
import { tapOffers, tapReference } from './reviewed-bath-taps';
import { kitchenTap } from './tap-products';
import { createRoomDesign, createPlacedItem } from './factory';
import { groupDelivery } from './designer-delivery';
import { priceModels, quoteModel } from './fixture-delivery';
import { needsStockCheck, homeDeliveryFrom, sellerFor, storeCondition } from './cartons';
import { buildOrders } from './room-orders';
import { observedPrice } from './local-shop';
import { serializeDesign, parseDesign } from './serialize';
import { fitBathTap } from './bath-tap-fit';
const now = Date.parse('2027-01-02T09:00:00+01:00');
const dest = { postcode: '00-002', now };
const city = { ...dest, postcode: '30-001' };
const settings = { postcode: dest.postcode, pickup: false, shareTools: false };
const room = createRoomDesign({ roomType: 'lazienka', withStarterLayout: false });
const one = bathTap('store:merkurymarket:67963')!;
const direct = bathTap('store:leroymerlin:82767549')!;
const other = bathTap('store:leroymerlin:87897457')!;
const parcel = { sku: one.sku, unit: 'szt.', quantity: 1 };
const checkout = (item: BathTap, quantity = 1) =>
  buildOrders(
    [{ ...room, goods: [{ ...bathTapPurchase(item), quantity }] }],
    settings,
    [],
    [],
    now
  ).orders.find((o) => o.lines.some((l) => l.url === item.sourceUrl))!;
describe('Bathroom mixer prices and single-product delivery', () => {
  it('uses the same reviewed SKU, price, unit, stock and shipment in selection and checkout', () => {
    expect(tapOffers.size).toBe(RETAIL_TAP_OFFERS.length);
    expect(tapOffers.size).toBeGreaterThanOrEqual(290);
    expect(RETAIL_TAP_OFFERS.filter((r) => r.value != null).length).toBeGreaterThanOrEqual(288);
    for (const r of RETAIL_TAP_OFFERS) {
      if (kitchenTap(bathTapId(r))) continue;
      const t = bathTap(bathTapId(r))!;
      expect(t.sourceUrl).toBe(r.sourceUrl);
      expect(t.value).toBe(r.value);
      expect(t.fetchedAt).toBe(r.fetchedAt);
      expect(needsStockCheck(t.sourceUrl)).toBe(['verify', 'package'].includes(r.state));
      if (r.value != null)
        expect(observedPrice(r.sourceUrl)).toMatchObject({
          value: r.value,
          unit: 'szt.',
          fetchedAt: r.fetchedAt,
        });
      const order = checkout(t);
      if (r.state === 'verify' || r.state === 'package') {
        expect(order.delivery.reason).toBe('stock');
        expect(quoteModel(t, r.value ?? 100, city).shipping).toBeUndefined();
      } else if (r.state === 'regional') {
        expect(quoteModel(t, r.value, dest).shipping).toBeUndefined();
        expect(quoteModel(t, r.value, city).shipping).toBe(45);
      } else if (r.store === 'merkurymarket') {
        const q = quoteModel(t, r.value, dest);
        expect(q.shipping).toBe(r.singlePLN);
        expect(order.delivery.grosze).toBe(Math.round(r.singlePLN * 100));
        expect(order.subtotal + order.delivery.grosze!).toBe(Math.round(q.deliveredTotal! * 100));
        if (r.leadDays) expect(storeCondition(t.sourceUrl, now)).toContain('do ' + r.leadDays + ' dni');
        else expect(storeCondition(t.sourceUrl, now)).not.toContain('dni');
      } else {
        expect(homeDeliveryFrom(r.sourceUrl, sellerFor(r.sourceUrl), now)?.value).toBe(r.fromPLN);
        expect(order.delivery.grosze).toBeUndefined();
      }
    }
  });
  it('compares one mixer with national courier and regional transport without adding them', () => {
    expect(quoteModel(one, 129, dest)).toMatchObject({ shipping: 14.99, deliveredTotal: 143.99 });
    expect(quoteModel(one, 129, city).shipping).toBe(14.99);
    expect(quoteModel(one, 2000.01, city).shipping).toBe(0);
    expect(quoteModel(one, 129, { ...dest, postcode: '30-020' }).shipping).toBeUndefined();
    expect(quoteModel(one, 129, { ...dest, postcode: '30-020', area: 'Kraków' }).shipping).toBe(14.99);
    expect(quoteModel(one, 129, { ...dest, postcode: '00000' }).shipping).toBeUndefined();
    expect(quoteModel(one, 129, dest, true).shipping).toBeUndefined();
    expect(quoteModel(bathTap('store:merkurymarket:80644')!, 450, dest).shipping).toBeUndefined();
    expect(checkout(one, 2).delivery.grosze).toBe(1499);
    expect(checkout(one, 10).delivery.grosze).toBeUndefined();
    const fee = (lines: (typeof parcel)[], missing = false) =>
      groupDelivery(one.store, 12900, missing, dest, lines, now).grosze;
    expect(fee([parcel], true)).toBeUndefined();
    expect(fee([parcel, { ...parcel, sku: 'not-a-mixer' }])).toBeUndefined();
    expect(fee([{ ...parcel, unit: 'opak.' }])).toBeUndefined();
    expect(groupDelivery(one.store, 12900, false, { ...dest, pickup: true }, [parcel], now).grosze).toBe(0);
  });
  it('distinguishes a new shelf price, missing transport table and a bulky-only home shipment', () => {
    const updated = bathTap('store:merkurymarket:155673')!;
    expect(tapOffers.get(updated.sourceUrl)).toMatchObject({
      value: 127.9,
      priorValue: 89,
      priorAt: '2026-12-31',
      fetchedAt: '2027-01-02',
    });
    expect(quoteModel(updated, updated.value!, dest).deliveredTotal).toBe(142.89);
    const empty = bathTap('store:merkurymarket:60440')!;
    expect(needsStockCheck(empty.sourceUrl)).toBe(true);
    expect(storeCondition(empty.sourceUrl, now)).toContain('koszt dostawy');
    expect(quoteModel(empty, empty.value!, city).shipping).toBeUndefined();
    const bulky = bathTap('store:merkurymarket:172636')!;
    expect(checkout(bulky).delivery).toMatchObject({ reason: 'bulky', grosze: 9900 });
    expect(quoteModel(bulky, bulky.value!, city).shipping).toBe(45);
    expect(checkout(bulky, 2).delivery.grosze).toBeUndefined();
    expect(storeCondition(bathTap('store:merkurymarket:101759')!.sourceUrl, now)).not.toContain('dni');
  });
  it('keeps seller baskets separate and treats both starting fees as information', () => {
    const basket = buildOrders(
      [{ ...room, goods: [direct, other].map(bathTapPurchase) }],
      settings,
      [],
      [],
      now
    );
    expect(
      basket.orders
        .filter((o) => o.store === 'leroymerlin')
        .map((o) => o.seller)
        .sort()
    ).toEqual(['Hydrotermo', undefined]);
    expect(sellerFor(other.sourceUrl)).toBe('Hydrotermo');
    expect(tapReference(other.sourceUrl, now)?.referencePLN).toBe(491.66);
    const pack = bathTap('store:merkurymarket:131161')!;
    expect(tapReference(pack.sourceUrl, now)).toMatchObject({ pieces: 12, referencePLN: 2998.8 });
    for (const card of [pack, other]) {
      expect(tapReference(card.sourceUrl, now + 30 * 86400000)).toBeUndefined();
      expect(observedPrice(card.sourceUrl)).toBeUndefined();
      expect(checkout(card).missing).toBe(1);
    }
    expect(homeDeliveryFrom(other.sourceUrl, undefined, now)).toBeUndefined();
    expect(homeDeliveryFrom(direct.sourceUrl, 'Hydrotermo', now)).toBeUndefined();
    expect(storeCondition(other.sourceUrl, now)).toContain('17,99 zł');
    expect(quoteModel(direct, 329, dest).deliveredTotal).toBeUndefined();
    expect(basket.final).toBeUndefined();
  });
  it('requires current tariffs and suppresses future or stale promises', () => {
    for (const at of [Date.parse('2027-01-01T22:59:59Z'), Date.parse('2027-01-31T23:00:00Z'), NaN]) {
      expect(quoteModel(one, 129, { ...dest, now: at }).shipping).toBeUndefined();
      expect(storeCondition(one.sourceUrl, at)).not.toContain('dni');
      expect(storeCondition(direct.sourceUrl, at)).not.toContain('Wysyłka');
    }
  });
  it('retains the comparison after fitting, saving, reopening and marking the SKU as owned', () => {
    const vanity = {
      ...createPlacedItem('washbasin', 1.25, 1.4),
      id: 'sink',
      widthM: 0.8,
      depthM: 0.46,
      heightM: 0.85,
    };
    const key = bathTapId(one);
    const fitted = fitBathTap(
      { ...room, items: [vanity] },
      vanity.id,
      { key, mount: 'deck', offset: 0 },
      110.01
    );
    expect(fitted).toBeDefined();
    const saved = parseDesign(serializeDesign({ ...room, ...fitted }))!;
    const cheap = bathTap('store:leroymerlin:85612439')!;
    const cards = [{ ...cheap, value: 39 }, one];
    expect(priceModels(saved, cards, undefined, 'sku').sorted[0]).toBe(cards[0]);
    const q = priceModels(saved, cards, dest, 'sku');
    expect(q.sorted[0]).toBe(one);
    expect(q.quotes.get(one.sourceUrl)).toMatchObject({
      price: 110.01,
      shipping: 14.99,
      deliveredTotal: 125,
    });
    const order = buildOrders([saved], settings, [], [], now).orders.find(
      (o) => o.store === 'merkurymarket'
    )!;
    expect(order.subtotal + order.delivery.grosze!).toBe(12500);
    expect(priceModels({ ...saved, ownedItemIds: [key] }, cards, dest, 'sku').complete).toBe(0);
    const detached = { ...saved, ...fitBathTap(saved, vanity.id) };
    expect(detached.items[0].bathTap).toBeUndefined();
    expect(priceModels(detached, cards, dest, 'sku').quotes.get(one.sourceUrl)?.deliveredTotal).toBe(125);
    expect(priceModels(detached, cards, dest).quotes.get(one.sourceUrl)?.deliveredTotal).toBe(143.99);
  });
});
