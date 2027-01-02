import { describe, it, expect } from 'vitest';
import { HANDLES } from '@/data/designer-handles';
import { HANDLE_BASKETS } from '@/data/designer-handle-delivery';
import { createRoomDesign } from './factory';
import { kitchenRows, installRow } from './kitchen-rows';
import { cabinetModules } from './kitchen-modules';
import { handleChoices } from './handle-products';
import { compareHandles, priorHandleOrders } from './handle-comparison';
import { buildOrders, shoppingText } from './room-orders';
import { parseDesign, serializeDesign } from './serialize';
import { storeCondition } from './cartons';
import { groupDelivery } from './designer-delivery';
import { checkedCheckout } from './cabinet-delivery';
const now = Date.parse('2027-01-02T04:05:00Z');
const warsaw = { postcode: '00-002', now };
const krakow = { postcode: '30-001', now };
const settings = { ...warsaw, pickup: false, shareTools: false };
const base = createRoomDesign({ roomType: 'kuchnia', withStarterLayout: true });
const parts = ['238042', '238043', '238043'].map((sku) => ({
  url: cabinetModules.find((c) => c.sku === sku)!.sourceUrl,
}));
const room: typeof base = { ...base, ...installRow(base, { ...kitchenRows(base)[0], parts })! };
const current = (d = room, loc = warsaw) => priorHandleOrders(d, loc);
const compare = (d = room, n = 9, loc = warsaw) =>
  compareHandles(handleChoices(d, '', n), loc, current(d, loc));
const card = (sku: string, d = room, n = 9, loc = warsaw) => compare(d, n, loc).find((c) => c.c.sku === sku)!;
const saved = (d: typeof room) => parseDesign(serializeDesign(d))!;
const price = (a: number) => Math.round(a * 100);
const handle = (sku: string, n: number) => ({
  sku,
  unit: 'szt.',
  quantity: n,
  amount: price(HANDLES.find((c) => c.sku === sku)!.value) * n,
});
describe('Handle quantities and freight for one room', () => {
  it('checks each public basket including split lines without relying on unit weight or one-piece rates', () => {
    expect(HANDLE_BASKETS.length).toBeGreaterThanOrEqual(95);
    for (const quote of HANDLE_BASKETS) {
      const rows = quote.products
        .flatMap((p) =>
          Array.from({ length: p.quantity }, () => ({
            sku: p.sku,
            unit: 'szt.',
            quantity: 1,
            amount: price(p.unitPLN),
          }))
        )
        .reverse();
      const subtotal = rows.reduce((s, p) => s + p.amount, 0);
      expect(checkedCheckout(rows, subtotal, now, [quote])).toMatchObject({
        checkoutMode: quote.mode,
        grosze: price(quote.value),
        checkoutAt: quote.fetchedAt,
      });
      expect(subtotal + price(quote.value)).toBe(price(quote.totalPLN));
      const best = groupDelivery('merkurymarket', subtotal, false, warsaw, rows, now);
      expect(best.grosze).toBeLessThanOrEqual(price(quote.value));
      expect(checkedCheckout(rows.slice(1), subtotal, now, [quote])).toBeUndefined();
      expect(
        checkedCheckout(
          [
            { ...rows[0], amount: rows[0].amount + 1 },
            { ...rows[1], amount: rows[1].amount - 1 },
            ...rows.slice(2),
          ],
          subtotal,
          now,
          [quote]
        )
      ).toBeUndefined();
    }
  });
  it('requires a valid destination, quote date, amount, unit and exact quantity for a national rate', () => {
    const h = handle('78328', 9);
    const ship = (l = h, t = now, zip = warsaw.postcode, missing = false) =>
      groupDelivery('merkurymarket', l.amount, missing, { postcode: zip }, [l], t);
    expect(ship()).toMatchObject({ reason: 'courier', grosze: 1499, checkoutAt: '2027-01-02' });
    for (const l of [
      { ...h, unit: 'opak.' },
      { ...h, amount: h.amount + 1 },
      { ...h, quantity: 8.5 },
      handle('78328', 13),
    ])
      expect(ship(l).grosze).toBeUndefined();
    for (const date of [now - 86400000, now + 30 * 86400000, NaN])
      expect(ship(h, date).grosze).toBeUndefined();
    expect(ship(h, now, '00-').grosze).toBeUndefined();
    expect(ship(h, now, '30-001', true).grosze).toBeUndefined();
    expect(
      groupDelivery('merkurymarket', h.amount, false, { ...warsaw, pickup: true }, [h], now)
    ).toMatchObject({ reason: 'pickup', grosze: 0 });
    expect(groupDelivery('castorama', h.amount, false, warsaw, [h], now).grosze).toBeUndefined();
  });
  it('prices a joint Valorous checkout and two separate orders, and changes their ranking with the postcode', () => {
    expect(
      compareHandles(handleChoices(room, '', 9), warsaw).filter((c) => c.quote?.change != null)
    ).toHaveLength(8);
    const offers = compare();
    const a = offers.find((c) => c.c.sku === '78328')!,
      b = offers.find((c) => c.c.sku === '215332')!;
    expect(a.total).toBe(b.total);
    expect(a.quote).toMatchObject({
      baseline: 86600,
      delivered: 89291,
      change: 2691,
      shipping: { grosze: 9900, checkoutMode: 'bulky' },
    });
    expect(b.quote).toMatchObject({
      baseline: 86600,
      delivered: 90790,
      change: 4190,
      shipping: { grosze: 11399, handleFee: 1499, orders: 2 },
    });
    expect(offers.indexOf(a)).toBeLessThan(offers.indexOf(b));
    expect(card('215332', room, 9, krakow).quote).toMatchObject({
      baseline: 81200,
      delivered: 83891,
      change: 2691,
      shipping: { reason: 'area', grosze: 4500 },
    });
    const unstored = { ...room, goods: [b.good] };
    const aggregate = buildOrders([saved(unstored)], settings, [], [], now);
    expect(aggregate.orders.find((o) => o.store === 'merkurymarket')?.delivery).toEqual(b.quote?.shipping);
    expect(shoppingText(aggregate, settings)).toContain('wysyłka uchwytów i gałek 14,99 zł');
    expect(room.goods ?? []).toHaveLength(0);
  });
  it('recomputes pending quantities for two handle styles and for repeated additions after reload', () => {
    const first = handle('78328', 6),
      second = handle('215332', 3);
    const h = groupDelivery('merkurymarket', 2691, false, warsaw, [first, second], now);
    expect(h).toMatchObject({ grosze: 1499, checkoutMode: 'courier' });
    expect(
      groupDelivery('merkurymarket', 2691, false, warsaw, [handle('78328', 3), handle('215332', 6)], now)
        .grosze
    ).toBeUndefined();
    const nine = card('78328');
    const before = saved({ ...room, goods: [nine.good] });
    const more = card('78328', before, 3);
    expect(more.quote).toMatchObject({ baseline: 89291, delivered: 91687, change: 2396 });
    const order = current(saved({ ...before, goods: [more.good] })).get('merkurymarket')!;
    expect(order.subtotal + order.delivery.grosze!).toBe(more.quote!.delivered);
    expect(order.lines.find((l) => l.sku === '78328')?.quantity).toBe(12);
    const marked = buildOrders(
      [before],
      settings,
      [],
      [
        current(before)
          .get('merkurymarket')!
          .lines.find((l) => l.sku === '78328')!.key,
      ],
      now
    );
    expect(marked.orders.find((o) => o.store === 'merkurymarket')).toMatchObject({
      subtotal: 76700,
      delivery: { grosze: 9900 },
    });
  });
  it('handles a verified mixed kitchen including N-140 and compares to dispatching the sink separately', () => {
    const group = [handle('78328', 9), { sku: '31495', unit: 'szt.', quantity: 1, amount: 12900 }];
    expect(groupDelivery('merkurymarket', 15591, false, warsaw, group, now)).toMatchObject({
      grosze: 2499,
      checkoutAt: '2027-01-02',
    });
    const carts = current().get('merkurymarket')!.lines;
    const d = groupDelivery('merkurymarket', 92291, false, warsaw, [...group, ...carts], now);
    expect(d).toMatchObject({ grosze: 12399, orders: 2, comparedCheckout: 12900 });
  });
  it('uses Castorama mounting distance instead of handle length and preserves Brico price per piece and EAN', () => {
    expect(HANDLES.filter((c) => c.store === 'castorama').length).toBeGreaterThanOrEqual(87);
    expect(HANDLES.filter((c) => c.store === 'bricomarche').length).toBeGreaterThanOrEqual(16);
    const cast = handleChoices(room, 'Dukkah czarny', 9, 192, 'castorama').find(
      (v) => v.c.sku === '5059340482002'
    )!;
    expect(cast).toMatchObject({
      spare: 1,
      add: 5,
      total: 34490,
      c: { unit: 'opak.', pieces: 2, frontMm: [16, 20] },
    });
    expect(storeCondition(cast.c.sourceUrl)).toContain('16–20 mm');
    expect(handleChoices(room, '5059340482002', 9, 257)).toHaveLength(0);
    const b = handleChoices(room, '5908211484761', 9, undefined, 'bricomarche')[0];
    expect(b).toMatchObject({ total: 9711, spare: 0, add: 9 });
    expect(handleChoices(room, '5908211484761', 9, 128)).toHaveLength(0);
    const src = saved({ ...room, goods: [cast.good, b.good] });
    for (const o of [cast, b]) {
      const order = current(src).get(o.c.store)!;
      const prior = current().get(o.c.store)?.subtotal ?? 0;
      expect(order.subtotal).toBe(prior + o.total);
      const line = order.lines.find((l) => l.sku === o.c.sku)!;
      expect(line.amount).toBe(o.total);
      expect(order.delivery.grosze).toBeUndefined();
      expect(line.image).toBe(o.c.image);
      expect(compareHandles([o], warsaw, current(src))[0].quote?.change).toBeUndefined();
    }
  });
});
