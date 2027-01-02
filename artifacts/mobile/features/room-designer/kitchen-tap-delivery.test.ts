import { describe, expect, it } from 'vitest';
import { KITCHEN_TAPS } from '@/data/designer-taps';
import { RETAIL_TAP_OFFERS } from '@/data/designer-tap-offers';
import { createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { tapOffers, tapReference } from './reviewed-bath-taps';
import { kitchenTap, searchTaps, tapCards, tapPurchase, tapFinish } from './tap-products';
import { sinkKey } from './sink-products';
import { sinkRowOptions } from './sink-bases';
import { fitSink } from './sink-layout';
import { sellerFor, homeDeliveryFrom } from './cartons';
import { parseTapPrice, selectKitchenTaps, tapPrice } from './kitchen-tap-selection';
import { buildOrders } from './room-orders';
import { quoteModel } from './fixture-delivery';
import { bathTap, bathTapPurchase } from './bath-tap-products';
import { observedPrice } from './local-shop';
import { previewKitchenTapOrder } from './tap-order-preview';

const now = Date.parse('2027-01-02T09:00:00+01:00');
const dest = { postcode: '00-002', now };
const city = { postcode: '30-001', now };
const settings = { postcode: dest.postcode, pickup: false, shareTools: false };
const room = createRoomDesign({ roomType: 'kuchnia', withStarterLayout: true });
const base = sinkRowOptions(room).find((b) => b.key.startsWith('set-238042'))!;
const spec = { shopKey: 'store:leroymerlin:95484807', side: 'right' as const, topDepthCm: 60.5 };
const rexa = kitchenTap('store:merkurymarket:144554')!;
const kongo = kitchenTap('store:merkurymarket:131764')!;
const partner = kitchenTap('store:leroymerlin:45544121')!;
const kitchen = createRoomDesign({ roomType: 'kuchnia', withStarterLayout: false });
const restore = (d: typeof room) => parseDesign(serializeDesign(d))!;
const fit = (tapKey: string, tapPrice?: number) =>
  reduceEditor(createEditorState(room), {
    type: 'fitSink',
    id: base.item.id,
    spec: { ...spec, tapKey },
    create: base.create,
    tapPrice,
  });
describe('Kitchen mixer catalogue and destination-aware shopping', () => {
  it('keeps every base SKU, sale unit, photo, date and price consistent with the estimate', () => {
    expect(tapCards.size).toBe(KITCHEN_TAPS.length);
    for (const card of KITCHEN_TAPS) {
      const actual = kitchenTap(sinkKey(card))!;
      expect(actual.sourceUrl).toBe(card.sourceUrl);
      expect(actual.image).toBe(card.image);
      expect(actual.heightMm).toBe(card.heightMm);
      expect(actual.fetchedAt >= card.fetchedAt).toBe(true);
      const review = tapOffers.get(card.sourceUrl);
      expect(actual.value).toBe(review ? review.value : card.value);
      if (actual.value != null)
        expect(observedPrice(card.sourceUrl)).toMatchObject({
          unit: 'szt.',
          value: actual.value,
          fetchedAt: actual.fetchedAt,
        });
    }
    const rows = RETAIL_TAP_OFFERS.filter((r) => kitchenTap(sinkKey(r)));
    expect(rows.length).toBeGreaterThanOrEqual(399);
    for (const r of rows) {
      const card = kitchenTap(sinkKey(r))!;
      expect(bathTap(sinkKey(r))).toBeUndefined();
      expect(card.sourceUrl).toBe(r.sourceUrl);
      if (card.article) expect(searchTaps(card.article)).toContain(card);
      const order = buildOrders(
        [{ ...kitchen, goods: [tapPurchase(card)] }],
        settings,
        [],
        [],
        now
      ).orders.find((o) => o.lines.some((l) => l.url === card.sourceUrl))!;
      const quote = quoteModel(card, card.value ?? 100, dest);
      if (r.store === 'merkurymarket' && r.state === 'cart') {
        expect(quote.shipping).toBe(r.singlePLN);
        expect(order.delivery.grosze).toBe(Math.round(r.singlePLN * 100));
        expect(order.subtotal + order.delivery.grosze!).toBe(Math.round(quote.deliveredTotal! * 100));
      } else {
        expect(quote.deliveredTotal).toBeUndefined();
        expect(order.delivery.grosze).toBeUndefined();
      }
    }
  });
  it('finds store codes, shows actual price changes and only sorts complete estimates together', () => {
    expect(searchTaps('1200866')).toEqual([rexa]);
    expect(searchTaps('czarne baterie do zlewu')).toContain(rexa);
    expect(tapOffers.get(rexa.sourceUrl)).toMatchObject({
      value: 119,
      priorValue: 159.9,
      priorAt: '2027-01-01',
    });
    expect(quoteModel(rexa, 119, dest)).toMatchObject({ shipping: 14.99, deliveredTotal: 133.99 });
    expect(quoteModel(rexa, 119, { ...dest, now: now + 31 * 86400000 }).shipping).toBeUndefined();
    const selection = selectKitchenTaps(kitchen, { query: '', destination: dest });
    expect(selection.complete).toBeGreaterThan(150);
    const totals = selection.sorted.map((t) => selection.quotes.get(t.sourceUrl)?.deliveredTotal);
    expect(totals.slice(selection.complete).every((n) => n == null)).toBe(true);
    expect(
      totals.slice(0, selection.complete).every((n, i) => n != null && (!i || n >= totals[i - 1]!))
    ).toBe(true);
    const measured = selectKitchenTaps(kitchen, {
      query: '',
      maxMm: 180,
      fits: (t) => t.heightMm! <= 160,
      destination: dest,
    });
    expect(measured.sorted).toContain(kongo);
    expect(measured.sorted).not.toContain(rexa);
    expect(measured.sorted.every((t) => t.heightMm! <= 160)).toBe(true);
    expect(selectKitchenTaps(kitchen, { query: '', maxMm: 0 }).sorted).toEqual([]);
  });
  it('distinguishes a regional-only tariff from a pickup point, and blocks unavailable lines', () => {
    const local = kitchenTap('store:merkurymarket:166907')!;
    expect(tapOffers.get(local.sourceUrl)).toMatchObject({ state: 'regional', priorValue: 299, value: 229 });
    expect(quoteModel(local, 229, dest).deliveredTotal).toBeUndefined();
    expect(quoteModel(local, 229, city).deliveredTotal).toBe(274);
    const unavailable = [...tapCards.values()].filter(
      (t) => t.store === 'merkurymarket' && tapOffers.get(t.sourceUrl)?.state === 'verify'
    );
    expect(unavailable.length).toBeGreaterThan(0);
    for (const card of unavailable) expect(quoteModel(card, card.value!, city).shipping).toBeUndefined();
  });
  it('separates sellers, reference amounts, shop prices and provisional rates', () => {
    const lm = kitchenTap('store:leroymerlin:89189540')!;
    const branded = kitchenTap('store:leroymerlin:79436701')!;
    const c = kitchenTap('store:castorama:5059340159850')!;
    expect(c.value).toBe(39.98);
    expect(tapFinish(partner)).toBe('#292C33');
    expect(partner.value).toBeUndefined();
    expect(tapReference(partner.sourceUrl, now)).toMatchObject({ seller: 'Invena', referencePLN: 74.62 });
    expect(tapReference(partner.sourceUrl, now + 31 * 86400000)).toBeUndefined();
    expect(branded.value).toBe(89);
    expect(sellerFor(branded.sourceUrl)).toBe('Kuchinox');
    expect(homeDeliveryFrom(branded.sourceUrl, 'Kuchinox', now)?.value).toBe(0);
    expect(homeDeliveryFrom(lm.sourceUrl, undefined, now)?.value).toBe(8.99);
    const orders = buildOrders(
      [{ ...kitchen, goods: [lm, branded, partner].map((t) => tapPurchase(t)) }],
      settings,
      [],
      [],
      now
    ).orders.filter((o) => o.store === 'leroymerlin');
    expect(orders).toHaveLength(3);
    expect(orders.find((o) => o.seller === 'Invena')).toMatchObject({ missing: 1, subtotal: 0 });
    expect(orders.find((o) => o.seller === 'Kuchinox')).toMatchObject({ subtotal: 8900 });
    expect(orders.every((o) => o.delivery.grosze == null)).toBe(true);
  });
  it('previews the complete kitchen order and checks it against the saved design', () => {
    const choice = { ...spec, tapKey: sinkKey(kongo) };
    const before = serializeDesign(base.room!);
    expect(quoteModel(kongo, 209, city).deliveredTotal).toBe(223.99);
    const p = previewKitchenTapOrder(base.room!, base.item.id, choice, undefined, city)!;
    expect(p).toMatchObject({ subtotal: 97600, shipping: 4500, total: 102100 });
    expect(p.lines).toHaveLength(3);
    expect(p.lines.every((line) => line.store === 'merkurymarket' && !line.done)).toBe(true);
    expect(p.lines.reduce((sum, line) => sum + line.amount!, 0)).toBe(p.subtotal);
    expect(previewKitchenTapOrder(base.room!, base.item.id, choice, undefined, dest)).toMatchObject({
      shipping: 11399,
      mixerFee: 1499,
      comparedCheckout: 11900,
      total: 108999,
    });
    expect(previewKitchenTapOrder(base.room!, base.item.id, choice, 199.99, city)?.total).toBe(101199);
    expect(serializeDesign(base.room!)).toBe(before);
    const saved = restore(currentDesign(fit(sinkKey(kongo))));
    const order = buildOrders([saved], { ...settings, postcode: city.postcode }, [], [], now).orders.find(
      (o) => o.store === kongo.store
    )!;
    expect(order.subtotal + order.delivery.grosze!).toBe(p.total);
    expect(order.lines.filter((l) => l.sku === kongo.sku)).toHaveLength(1);
  });
  it('keeps a personal shelf price through reload, undo and reassignment without changing the catalog', () => {
    const brico = searchTaps('5902230802957')[0];
    const id = sinkKey(brico);
    expect(brico.value).toBeUndefined();
    expect(parseTapPrice(' ')).toBeUndefined();
    expect(parseTapPrice('84,50')).toBe(84.5);
    for (const bad of ['0', '00,00', '1999.999', '-1', '1e2', '1000000', 'x'])
      expect(parseTapPrice(bad)).toBeNaN();
    for (const amount of [0, -1, 1.123, Infinity, NaN, 1000000])
      expect(fitSink(base.room!, base.item.id, { ...spec, tapKey: id }, amount)).toBeUndefined();
    expect(fitSink(base.room!, base.item.id, spec, 1)).toBeUndefined();
    const state = fit(id, 84.5);
    const saved = restore(currentDesign(state));
    expect(tapPrice(saved, brico)).toBe(84.5);
    expect(tapPrice(room, brico)).toBeUndefined();
    expect(buildOrders([saved], settings, [], [], now).lines.find((l) => l.sku === brico.sku)).toMatchObject({
      quantity: 1,
      amount: 8450,
    });
    expect(currentDesign(reduceEditor(state, { type: 'undo' })).priceOverrides?.[id]).toBeUndefined();
    const item = saved.items.find((i) => i.fittedSink)!;
    const swapped = { ...saved, ...fitSink(saved, item.id, { ...spec, tapKey: sinkKey(kongo) }) };
    expect(tapPrice(swapped, kongo)).toBe(209);
    expect(buildOrders([swapped], settings, [], [], now).lines.some((l) => l.sku === brico.sku)).toBe(false);
  });
  it('combines a bathroom and kitchen mixer only with verified single-carton measurements', () => {
    const bath = {
      ...createRoomDesign({ roomType: 'lazienka', withStarterLayout: false }),
      goods: [bathTapPurchase(bathTap('store:merkurymarket:3790')!)],
    };
    const izyda = kitchenTap('store:merkurymarket:10388')!;
    const delivery = (t: typeof izyda) =>
      buildOrders([bath, { ...kitchen, goods: [tapPurchase(t)] }], settings, [], [], now).orders.find(
        (o) => o.store === 'merkurymarket'
      )!.delivery;
    expect(delivery(izyda)).toMatchObject({ grosze: 1499, combined: { pieces: 2 }, courierSaving: 1499 });
    expect(delivery(rexa).grosze).toBeUndefined();
  });
});
