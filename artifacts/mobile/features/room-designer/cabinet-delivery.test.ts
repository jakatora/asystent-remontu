import { describe, expect, it } from 'vitest';
import { cabinetBaskets, cabinetOffers, marketCabinet } from './reviewed-cabinets';
import { deliveryLabel, nationalCabinets, preferShipping } from './cabinet-delivery';
import { kitchenDelivery, priceCabinets } from './kitchen-delivery';
import { cabinetModules, modulesFor } from './kitchen-modules';
import { searchLocalGoods } from './shop-browser';
import { groupDelivery } from './designer-delivery';

const now = Date.parse('2027-01-02T09:00:00Z');
const warsaw = { now, postcode: '00-002' };
const cracow = { now, postcode: '30-001' };
const unit = (sku: string) => {
  const card = cabinetModules.find((c) => c.sku === sku)!;
  return { card, price: card.value, owned: false };
};
const row = ['238042', '238043', '238043'].map(unit);
const lines = row.map((u) => ({
  sku: u.card.sku,
  unit: 'szt.',
  quantity: 1,
  amount: Math.round(u.price! * 100),
}));

describe('Cabinet transport for kitchen plans and real baskets', () => {
  it('matches each reviewed card by URL, price, date and code and never assumes a fee on pickup-only listings', () => {
    const models = cabinetModules.filter((c) => c.store === 'merkurymarket');
    expect(models).toHaveLength(535);
    expect(cabinetOffers.size).toBe(models.length);
    for (const c of models) {
      const x = marketCabinet(c.sku)!;
      expect(x.sourceUrl).toBe(c.sourceUrl);
      expect(x.value).toBe(c.value);
      expect(x.fetchedAt).toBe(c.fetchedAt);
      expect(x.article).toMatch(/^\d+$/);
      const quote = kitchenDelivery([unit(c.sku)], warsaw);
      if (!x.singlePLN && !x.bulkyPLN) {
        expect(quote).toBeUndefined();
        expect(kitchenDelivery([unit(c.sku)], cracow)).toBeUndefined();
      } else
        expect(quote?.delivery).toBe(
          Math.round(Math.min(x.singlePLN ?? Infinity, x.bulkyPLN ?? Infinity) * 100)
        );
    }
    expect(modulesFor('lower', '7327940')).toEqual([row[0].card]);
    expect(searchLocalGoods('7327940').find((g) => g.id === 'store:merkurymarket:238042')?.price).toBe(229);
  });
  it('ranks quoted cabinets by delivered price, reuses the saved postcode and excludes owned items', () => {
    const a = unit('238042'),
      b = unit('238043');
    const unknown = cabinetModules.find((c) => c.store === 'leroymerlin')!;
    const cards = [unknown, b.card, a.card];
    expect(priceCabinets(cards).sorted).toBe(cards);
    expect(priceCabinets(cards, warsaw).sorted).toEqual([a.card, b.card, unknown]);
    expect(kitchenDelivery([a, { ...b, owned: true }], warsaw)).toMatchObject({
      total: 24399,
      delivery: 1499,
    });
    expect(kitchenDelivery([a, b, b], cracow)).toMatchObject({ total: 81200, delivery: 4500 });
    expect(kitchenDelivery([a, b, b], warsaw)).toMatchObject({ total: 86600, delivery: 9900, orders: 1 });
    expect(kitchenDelivery([{ ...a, price: 100 }, b, b], warsaw)).toMatchObject({
      subtotal: 63800,
      delivery: 21299,
      orders: 3,
    });
    expect(kitchenDelivery([{ ...a, owned: true }], warsaw)).toBeUndefined();
    expect(kitchenDelivery([a, { ...b, price: undefined }], warsaw)).toBeUndefined();
    expect(kitchenDelivery([a, { ...b, card: unknown }], warsaw)).toBeUndefined();
  });
  it('uses the cheapest checked national option on every matching multiset irrespective of aggregation', () => {
    expect(cabinetBaskets).toHaveLength(14);
    expect(new Set(cabinetBaskets.map((b) => JSON.stringify(b.products))).size).toBe(10);
    for (const entry of cabinetBaskets) {
      const group = entry.products
        .map((p) => ({
          sku: p.sku,
          unit: 'szt.',
          quantity: p.quantity,
          amount: p.quantity * Math.round(p.unitPLN * 100),
        }))
        .reverse();
      const subtotal = group.reduce((sum, p) => sum + p.amount, 0);
      const cheapest = Math.min(
        ...cabinetBaskets
          .filter((o) => JSON.stringify(o.products) === JSON.stringify(entry.products))
          .map((o) => o.value)
      );
      const offer = nationalCabinets(group, subtotal, now);
      if (group[0].sku === '156121') {
        expect(offer).toMatchObject({ grosze: 4497, orders: 3, comparedCheckout: cheapest * 100 });
        const three = Array.from({ length: 3 }, () => unit('156121'));
        expect(kitchenDelivery(three, warsaw)).toMatchObject({ total: 91197, jointTotal: 96600 });
        expect(kitchenDelivery(three, cracow)).toMatchObject({ total: 91197, jointTotal: 91200 });
      } else
        expect(offer).toMatchObject({
          grosze: cheapest * 100,
          checkoutAt: entry.fetchedAt,
        });
      expect(subtotal + entry.value * 100).toBe(entry.totalPLN * 100);
    }
  });
  it('rejects substitutions, compensating price changes, missing amounts, expiry, partial codes and mismatched units', () => {
    const [a, b, c] = lines;
    for (const edited of [
      [{ ...a, amount: a.amount - 1 }, { ...b, amount: b.amount + 1 }, c],
      [{ ...a, amount: undefined }, b, c],
      [a, b, b, c],
      [a, b, { ...c, quantity: 2 }],
      [a, b, { ...c, sku: '123' }],
      [a, b, { ...c, unit: 'kpl.' }],
    ])
      expect(nationalCabinets(edited, 76700, now)?.checkoutAt).toBeUndefined();
    expect(nationalCabinets(lines, 76701, now)?.checkoutAt).toBeUndefined();
    for (const time of [NaN, now - 86400000, now + 30 * 86400000])
      expect(kitchenDelivery(row, { ...warsaw, now: time })).toBeUndefined();
    expect(kitchenDelivery(row, { ...warsaw, postcode: '00-0' })).toBeUndefined();
    expect(groupDelivery('merkurymarket', 76700, true, warsaw, lines, now).grosze).toBeUndefined();
    expect(groupDelivery('merkurymarket', 76700, false, { ...warsaw, pickup: true }, lines, now)).toEqual({
      reason: 'pickup',
      grosze: 0,
    });
  });
  it('checks both splits before recommending a separate mixer or a single kitchen checkout', () => {
    const mixer = { sku: '131764', quantity: 1, unit: 'szt.', amount: 20900 };
    const pico = { sku: '226113', quantity: 1, unit: 'szt.', amount: 29800 };
    const compact = { sku: '31495', quantity: 1, unit: 'szt.', amount: 12900 };
    const separate = groupDelivery('merkurymarket', 127400, false, warsaw, [mixer, ...lines, pico], now);
    expect(separate).toMatchObject({ orders: 2, mixerFee: 1499, grosze: 14399 });
    expect(separate.split).toBeUndefined();
    const joint = groupDelivery('merkurymarket', 110500, false, warsaw, [compact, ...lines, mixer], now);
    expect(joint).toMatchObject({ checkoutAt: '2027-01-02', grosze: 12900 });
    expect(joint.orders).toBeUndefined();
  });
  it('explains a saving only against a checked one-order alternative and prefers fewer orders on a tie', () => {
    const checked = { reason: 'courier' as const, grosze: 12900, checkoutAt: '2027-01-02' };
    const multiple = { reason: 'courier' as const, grosze: 12399, orders: 2 };
    expect(preferShipping(multiple, checked).comparedCheckout).toBe(12900);
    expect(preferShipping({ ...multiple, grosze: 12900 }, checked)).toBe(checked);
    expect(deliveryLabel(multiple)).toBe('2 osobne zamówienia (szacunek)');
    expect(deliveryLabel({ ...multiple, orders: 12 })).toContain('12 osobnych zamówień');
    expect(deliveryLabel(checked)).toBe('Wycena koszyka z 02.01.2027');
  });
});
