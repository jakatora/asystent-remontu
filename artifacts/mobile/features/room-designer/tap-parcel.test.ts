import { describe, it, expect } from 'vitest';
import { bathTap, bathTapId, bathTapPurchase } from './bath-tap-products';
import { createPlacedItem, createRoomDesign } from './factory';
import { groupDelivery } from './designer-delivery';
import { standardParcel, sharedTapCourier } from './tap-parcel';
import { buildOrders, shoppingText } from './room-orders';
import { previewTapOrder } from './tap-order-preview';
import { fitBathTap } from './bath-tap-fit';
import { priceModels } from './fixture-delivery';
import { storeCondition } from './cartons';
import { parseDesign, serializeDesign } from './serialize';

const now = Date.parse('2027-01-02T09:00:00+01:00');
const dest = { postcode: '00-002', now };
const settings = { postcode: dest.postcode, pickup: false, shareTools: false };
const basin = bathTap('store:merkurymarket:3790')!;
const bathtub = bathTap('store:merkurymarket:3791')!;
const line = (sku: string, quantity = 1) => ({ sku, quantity, unit: 'szt.' });
const pair = [line(basin.sku), line(bathtub.sku)];
const vanity = {
  ...createPlacedItem('washbasin', 1.25, 1.4),
  id: 'sink',
  widthM: 0.8,
  depthM: 0.46,
  heightM: 0.85,
};
const room = {
  ...createRoomDesign({ roomType: 'lazienka', withStarterLayout: false }),
  items: [vanity],
  goods: [bathTapPurchase(bathtub)],
};
const choice = { key: bathTapId(basin), mount: 'deck', offset: 0 } as const;
const box = (mm: [number, number, number], grams: number, quantity = 1) => ({
  carton: { mm, grams },
  quantity,
});
describe('A single standard parcel of bathroom mixers', () => {
  it('requires a demonstrable fit within 19 kg and 1400 × 600 × 600 mm, not just a small volume', () => {
    expect(standardParcel([box([300, 600, 1400], 9500, 2)])).toEqual({ pieces: 2, grams: 19000 });
    expect(standardParcel([box([300, 600, 1400], 9501, 2)])).toBeUndefined();
    expect(standardParcel([box([301, 600, 1400], 1500, 2)])).toBeUndefined();
    expect(standardParcel([box([200, 250, 600], 1500, 7)])).toEqual({ pieces: 7, grams: 10500 });
    expect(standardParcel([box([201, 250, 600], 1500, 7)])).toBeUndefined();
    expect(standardParcel([box([200, 200, 1200], 4000), box([200, 500, 500], 1000)])).toEqual({
      pieces: 2,
      grams: 5000,
    });
    for (const bad of [
      box([0, 5, 5], 100),
      box([1, 601, 601], 100),
      box([1, 5, 1401], 100),
      box([1, 2, 3], 0),
      box([1, 2, 3], 1, 0),
      box([1, 2, 3], 42, 1.5),
      box([1, 2, 3], NaN),
      box([1, 2, 3], 1, 1e15),
    ])
      expect(standardParcel([bad])).toBeUndefined();
    expect(standardParcel([])).toBeUndefined();
  });
  it('prices a proven shipment once and leaves uncertain mixed shipments unquoted', () => {
    const expected = {
      reason: 'courier',
      grosze: 1499,
      combined: { pieces: 2, grams: 990 },
      courierSaving: 1499,
    };
    expect(sharedTapCourier(pair, 13398, now)).toEqual(expected);
    expect(sharedTapCourier([...pair].reverse(), 13398, now)).toEqual(expected);
    expect(sharedTapCourier(pair, 750000, now)?.grosze).toBe(1499);
    const costly = bathTap('store:merkurymarket:137412')!;
    const two = [line(costly.sku, 2)];
    expect(sharedTapCourier(two, Math.round(costly.value! * 200), now)).toMatchObject({
      grosze: 0,
      courierSaving: 2998,
      combined: { pieces: 2, grams: 18000 },
    });
    expect(sharedTapCourier(two, 650000, now)?.grosze).toBe(1499);
    expect(sharedTapCourier(two, 650001, now)?.grosze).toBe(1499);
    expect(sharedTapCourier([pair[0]], 4899, now)).toBeUndefined();
    expect(sharedTapCourier(pair, 0, now)).toBeUndefined();
    expect(sharedTapCourier([pair[0], line('155673')], 13889, now)).toBeUndefined();
    expect(sharedTapCourier([pair[0], line('207230')], 12300, now)).toBeUndefined();
    expect(sharedTapCourier([pair[0], { ...pair[1], unit: 'opak.' }], 12300, now)).toBeUndefined();
    expect(sharedTapCourier(pair, 13398, now + 30 * 86400000)).toBeUndefined();
    expect(groupDelivery('merkurymarket', 13398, false, dest, pair, now)).toEqual(expected);
    expect(groupDelivery('merkurymarket', 13398, true, dest, pair, now).grosze).toBeUndefined();
    expect(groupDelivery('merkurymarket', 13398, false, { postcode: '30-020' }, pair, now).reason).toBe(
      'choose'
    );
    expect(groupDelivery('merkurymarket', 13398, false, { postcode: '30-001' }, pair, now)).toEqual(expected);
    expect(groupDelivery('merkurymarket', 200001, false, { postcode: '30-001' }, pair, now).grosze).toBe(0);
    expect(groupDelivery('merkurymarket', 13398, false, { ...dest, pickup: true }, pair, now)).toEqual({
      reason: 'pickup',
      grosze: 0,
    });
    expect(groupDelivery('merkurymarket', 13398, false, dest, pair, now, 'partner').grosze).toBeUndefined();
    expect(groupDelivery('castorama', 13398, false, dest, pair, now).grosze).toBeUndefined();
  });
  it('keeps the room preview in step with the saved basket and the list copied for the shop', () => {
    const before = serializeDesign(room);
    const quote = previewTapOrder(room, vanity.id, choice, undefined, dest);
    expect(quote).toMatchObject({
      subtotal: 13398,
      shipping: 1499,
      total: 14897,
      carton: { pieces: 2, grams: 990 },
      saving: 1499,
    });
    expect(serializeDesign(room)).toBe(before);
    expect(previewTapOrder(room, vanity.id, choice, 49, dest)?.total).toBe(14898);
    expect(previewTapOrder(room, vanity.id, choice, NaN, dest)).toBeUndefined();
    expect(previewTapOrder({ ...room, goods: [] }, vanity.id, choice, undefined, dest)).toBeUndefined();
    const saved = parseDesign(serializeDesign({ ...room, ...fitBathTap(room, vanity.id, choice) }))!;
    const basket = buildOrders([saved], settings, [], [], now);
    const order = basket.orders.find((o) => o.store === 'merkurymarket')!;
    expect(order.subtotal + order.delivery.grosze!).toBe(quote?.total);
    expect(order.label).toContain('1 paczka');
    expect(shoppingText(basket, settings)).toContain('2 szt. · 0,99 kg · 14,99 zł');
    expect(shoppingText(basket, settings)).toContain('O 14,99 zł mniej niż przy osobnej wysyłce');
    const withOneDone = buildOrders([saved], settings, [], [order.lines[0].key], now).orders.find(
      (o) => o.store === 'merkurymarket'
    )!;
    expect(withOneDone.delivery.combined).toBeUndefined();
    expect(withOneDone.delivery.courierSaving).toBeUndefined();
    expect(withOneDone.delivery.grosze).toBe(1499);
    expect(withOneDone.label).not.toContain('1 paczka');
  });
  it('does not double a line moved from the shopping list or merge a different vendor', () => {
    const listed = { ...room, goods: [bathTapPurchase(basin)] };
    expect(previewTapOrder(listed, vanity.id, choice, undefined, dest)).toBeUndefined();
    expect(
      previewTapOrder(
        { ...listed, goods: [{ ...bathTapPurchase(basin), quantity: 2 }] },
        vanity.id,
        choice,
        undefined,
        dest
      )?.total
    ).toBe(11297);
    const second = { ...room, id: 'second', name: 'Drugie piętro', goods: [bathTapPurchase(basin)] };
    const orders = buildOrders([room, second], settings, [], [], now).orders;
    expect(orders.find((o) => o.store === 'merkurymarket')?.delivery.combined).toEqual({
      pieces: 2,
      grams: 990,
    });
    expect(
      previewTapOrder({ ...room, ownedItemIds: [choice.key] }, vanity.id, choice, undefined, dest)
    ).toBeUndefined();
    expect(
      previewTapOrder(
        { ...room, goods: [bathTapPurchase(bathTap('store:leroymerlin:82767549')!)] },
        vanity.id,
        choice,
        undefined,
        dest
      )
    ).toBeUndefined();
    const unquoted = { ...room, goods: [bathTapPurchase(bathTap('store:merkurymarket:207230')!)] };
    expect(previewTapOrder(unquoted, vanity.id, choice, undefined, dest)?.total).toBeUndefined();
  });
  it('quotes the cheaper Hapi models with the same delivery as the checkout', () => {
    const prices = priceModels(room, [bathtub, basin], dest, 'sku');
    expect(prices.sorted[0]).toBe(basin);
    expect(prices.quotes.get(basin.sourceUrl)?.deliveredTotal).toBe(63.98);
    expect(storeCondition(basin.sourceUrl, now)).toBe('Realizacja · do 5 dni roboczych');
  });
});
