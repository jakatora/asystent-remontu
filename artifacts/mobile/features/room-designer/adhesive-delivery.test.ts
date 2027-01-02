import { describe, expect, it } from 'vitest';
import { ADHESIVE_BASKETS } from '@/data/designer-adhesive-delivery';
import { groupDelivery } from './designer-delivery';
import { compareBaskets } from './basket-comparison';
import { createRoomDesign } from './factory';
import { packOffers } from './supply-range';
import { buildOrders } from './room-orders';

const now = Date.parse('2027-01-02T10:00:00Z');
const settings = { postcode: '00-002', pickup: false, shareTools: false };
const small = { sku: '59115', amount: 3499, quantity: 1, unit: 'worek' };
const big = { sku: '59114', amount: 6399, quantity: 1, unit: 'worek' };
const quote = (items: (typeof small)[], postcode = settings.postcode) =>
  groupDelivery(
    'merkurymarket',
    items.reduce((sum, p) => sum + p.amount, 0),
    false,
    { postcode },
    items,
    now
  );

describe('Merkury Market Atlas Plus adhesive orders', () => {
  it('uses only the verified complete combination and recomputes VAT inclusive order totals', () => {
    expect(ADHESIVE_BASKETS.length).toBeGreaterThanOrEqual(18);
    for (const c of ADHESIVE_BASKETS) {
      const rows = c.products.map((p) => {
        const offer = packOffers.find((o) => o.store === c.store && o.sku === p.sku)!;
        expect(offer.value).toBe(p.unitPLN);
        return {
          sku: p.sku,
          unit: offer.unit,
          quantity: p.quantity,
          amount: Math.round(offer.value * 100) * p.quantity,
        };
      });
      const cost = quote(rows.reverse());
      expect(cost).toMatchObject({
        reason: 'courier',
        checkoutAt: c.fetchedAt,
        grosze: Math.round(c.value * 100),
      });
      expect(rows.reduce((sum, l) => sum + l.amount, cost.grosze!)).toBe(Math.round(c.totalPLN * 100));
    }
  });
  it('keeps the cheaper of the national quote and the local tariff without guessing a weight band', () => {
    expect(quote([small]).grosze).toBe(1499);
    expect(quote([small], '30-001').grosze).toBe(1499);
    expect(quote([small, small, { ...small, unit: 'szt.' }]).grosze).toBe(1499);
    expect(quote([{ ...small, quantity: 4, amount: 13996 }]).grosze).toBe(11900);
    expect(quote([big, small], '30-001')).toMatchObject({ grosze: 4500, reason: 'area' });
    expect(quote([big, small])).toMatchObject({ grosze: 11900, checkoutMode: 'courier' });
    expect(quote([big, small, small]).grosze).toBeUndefined();
  });
  it('rejects unknown destinations, altered lines, other sellers, expiry and incomplete baskets', () => {
    for (const patch of [{ amount: 3500 }, { quantity: 0 }, { unit: 'kg' }, { sku: '59116' }])
      expect(quote([{ ...small, ...patch }]).grosze).toBeUndefined();
    expect(quote([small], '123').grosze).toBeUndefined();
    expect(groupDelivery('merkurymarket', 3499, true, settings, [small], now).grosze).toBeUndefined();
    expect(
      groupDelivery('merkurymarket', 3499, false, settings, [small], now, 'other').grosze
    ).toBeUndefined();
    expect(
      groupDelivery('merkurymarket', 3499, false, settings, [small], Date.parse('2027-01-01')).grosze
    ).toBeUndefined();
    expect(
      groupDelivery('merkurymarket', 3499, false, settings, [small], Date.parse('2027-02-02')).grosze
    ).toBeUndefined();
    expect(groupDelivery('merkurymarket', 3499, false, { ...settings, pickup: true }, [small], now)).toEqual({
      reason: 'pickup',
      grosze: 0,
    });
  });
  it('prices the same remaining bags nationally and regionally after other purchases were marked', () => {
    const d = {
      ...createRoomDesign({ roomType: 'lazienka', heightM: 2.6, widthM: 2.2, lengthM: 2.6 }),
      items: [],
      openings: [],
    };
    const cart = buildOrders([d], settings, [], [], now);
    const checked = cart.lines
      .filter((l) => !l.parts.some((p) => p.lineId.startsWith('supply-adhesive')))
      .map((l) => l.key);
    const history = { items: [], checked, prices: {} };
    const a = compareBaskets(d, settings, now, history);
    expect(a.delivered?.cart.final).toBe(21798);
    expect(a.known).toBe(1);
    expect(a.delivered?.cart.orders.find((o) => o.pending)?.label).toContain('Wycena koszyka z 02.01.2027');
    expect(compareBaskets(d, { ...settings, postcode: '30-001' }, now, history).delivered?.cart.final).toBe(
      14398
    );
  });
  it('only suggests smaller bags when they cover the measured demand and lower this exact order with shipping', () => {
    const room = (kgPerM2: number) => ({
      ...createRoomDesign({ roomType: 'lazienka', heightM: 2.6, widthM: 2.2, lengthM: 2.6 }),
      items: [],
      openings: [],
      supplyPlans: { adhesive: { shop: 'merkurymarket' as const, kgPerM2 } },
    });
    const d = room(1.5);
    const quote = compareBaskets(d, settings, now).base;
    expect(quote.bags).toMatchObject({
      quantity: 2,
      amount: 6998,
      delivery: 1499,
      total: 8497,
      saving: 9802,
    });
    expect(quote.bags!.kg).toBeGreaterThan(9);
    expect(quote.cart.orders.find((o) => o.store === 'merkurymarket')!.subtotal).toBe(6399);
    expect(compareBaskets(room(2), settings, now).base.bags).toMatchObject({ quantity: 3, total: 11996 });
    expect(compareBaskets(room(2), { ...settings, postcode: '30-001' }, now).base.bags).toBeUndefined();
    expect(compareBaskets(room(2.5), settings, now).base.bags).toBeUndefined();
    expect(compareBaskets(d, { ...settings, pickup: true }, now).base.bags).toBeUndefined();
    expect(compareBaskets(d, settings, Date.parse('2027-02-01')).base.bags).toBeUndefined();
    expect(
      compareBaskets({ ...d, priceOverrides: { 'supply-adhesive:merkurymarket:59115': 12 } }, settings, now)
        .base.bags
    ).toBeUndefined();
    const bought = quote.cart.lines.find((l) => l.sku === '59114')!.key;
    expect(
      compareBaskets(d, settings, now, { items: [], prices: {}, checked: [bought] }).base.bags
    ).toBeUndefined();
  });
});
