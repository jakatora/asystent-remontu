import { describe, expect, it } from 'vitest';
import { FIXTURE_DELIVERY } from '@/data/designer-fixture-delivery';
import { marketCabinet } from './reviewed-cabinets';
import { roomFixtures, incompleteFixtures } from './all-fixtures';
import { createPlacedItem, createRoomDesign } from './factory';
import { groupDelivery, tariffChecked } from './designer-delivery';
import { priceModels, quoteModel } from './fixture-delivery';
import { buildOrders } from './room-orders';
import { candidateForCard, browseFixtures } from './store-furniture';
import { isWithdrawn, isWithdrawnCard } from './withdrawn-products';
import { needsCardStockCheck, needsStockCheck } from './cartons';

const now = Date.parse('2027-01-01T22:00:00Z');
const destination = { postcode: '00-002', now };
const city = { postcode: '30-001', now };
const room = createRoomDesign({ roomType: 'salon', withStarterLayout: false });
const list = [...roomFixtures, ...incompleteFixtures];
const bySku = new Map(list.filter((c) => c.store === 'merkurymarket').map((c) => [c.sku, c]));
// source: https://www.merkurymarket.pl/produkt/kanapa-dello-maya-01-bezowy,237287.html
const sofa = bySku.get('237287')!;
const table = bySku.get('238545')!;
const cabin = bySku.get('207703')!;
const one = { sku: sofa.sku, quantity: 1, unit: 'szt.' };
const other = list.find((c) => c.store === 'leroymerlin' && c.sku === '70027674')!;
const fee = (parcels: (typeof one)[], postcode = '00-002', area?: string) =>
  groupDelivery('merkurymarket', 323900, false, { postcode, area }, parcels, now);

describe('Comparing individual furnishings and shipping in the designer', () => {
  it('uses the same withdrawal and stock checks as a basket opened from the shop URL', () => {
    const all = browseFixtures('salon', '', undefined, undefined, true);
    const different = all.filter(
      (card) =>
        isWithdrawnCard(card) !== isWithdrawn(card.sourceUrl) ||
        needsCardStockCheck(card) !== needsStockCheck(card.sourceUrl)
    );
    expect(different).toEqual([]);
    const offer = all.find((c) => c.store === 'castorama' && c.sku === '5903855109148')!;
    expect(quoteModel(offer, offer.value!, destination).shipping).toBe(0);
    expect(quoteModel(offer, offer.value!, { ...destination, postcode: '30-020' }).shipping).toBeUndefined();
  });

  it('only adds tariffs for current products of the same store and sale unit', () => {
    expect(FIXTURE_DELIVERY.length).toBeGreaterThan(400);
    expect(new Set(FIXTURE_DELIVERY.map((p) => p.sku)).size).toBe(FIXTURE_DELIVERY.length);
    for (const p of FIXTURE_DELIVERY) {
      const current = marketCabinet(p.sku);
      expect(bySku.get(p.sku)).toMatchObject({
        sourceUrl: p.sourceUrl,
        store: p.store,
        currency: 'PLN',
        value: current?.value ?? p.value,
        fetchedAt: current?.fetchedAt ?? tariffChecked,
      });
      expect(p.fetchedAt).toBe(tariffChecked);
      expect(isWithdrawn(p.sourceUrl)).toBe(false);
      expect(bySku.get(p.sku)?.kitUnit).toBeUndefined();
      expect([99, 169, 119]).toContain(p.bulkyPLN ?? p.singlePLN);
      if (current) {
        expect(current.sourceUrl).toBe(p.sourceUrl);
        const updated = { ...destination, now: Date.parse(current.fetchedAt + 'T10:00:00+01:00') };
        expect(quoteModel(bySku.get(p.sku)!, current.value, updated).shipping).toBe(
          Math.min(current.bulkyPLN ?? Infinity, current.singlePLN ?? Infinity)
        );
        expect(quoteModel(bySku.get(p.sku)!, p.value, destination).shipping).toBeUndefined();
      } else
        expect(quoteModel(bySku.get(p.sku)!, p.value, destination).shipping).toBe(p.bulkyPLN ?? p.singlePLN);
    }
  });

  it('ranks complete totals before cheaper unquoted items and keeps the original list intact', () => {
    const cards = browseFixtures('salon', 'sofa', undefined, undefined, true);
    const before = [...cards];
    const { sorted, complete, quotes } = priceModels(room, cards, destination);
    expect(complete).toBeGreaterThan(1);
    expect(complete).toBeLessThan(cards.length);
    expect(cards).toEqual(before);
    const totals = sorted.map((c) => quotes.get(c.sourceUrl)?.deliveredTotal ?? Infinity);
    expect(totals).toEqual([...totals].sort((a, b) => a - b));
    expect(quotes.get(sofa.sourceUrl)).toMatchObject({ price: 3239, shipping: 169, deliveredTotal: 3408 });
    expect(quoteModel(other, other.value!, destination).deliveredTotal).toBeUndefined();
    expect(quoteModel(cabin, cabin.value!, destination)).toMatchObject({
      price: 1249,
      shipping: 99,
      deliveredTotal: 1348,
    });
  });

  it('applies local thresholds to the actual entered price and keeps an owned item out of comparisons', () => {
    const id = 'store:merkurymarket:' + sofa.sku;
    const good = {
      id,
      name: sofa.name,
      url: sofa.sourceUrl,
      quantity: 1,
      unit: 'szt.',
      kind: 'material' as const,
      price: 2020,
    };
    const edited = { ...room, goods: [good], priceOverrides: { [id]: 2000 } };
    const cards = [sofa, table, other];
    expect(priceModels(edited, cards, city).quotes.get(sofa.sourceUrl)).toMatchObject({
      ownPrice: true,
      shipping: 45,
      deliveredTotal: 2045,
    });
    expect(priceModels(edited, cards).quotes.get(sofa.sourceUrl)).toMatchObject({
      ownPrice: true,
      price: 2000,
    });
    expect(quoteModel(sofa, 2000.01, city)).toMatchObject({ shipping: 0, deliveredTotal: 2000.01 });
    const owned = priceModels({ ...edited, ownedItemIds: [id] }, cards, city);
    expect(owned.sorted.at(-1)).toEqual(sofa);
    expect(owned.quotes.get(sofa.sourceUrl)?.deliveredTotal).toBeUndefined();
    expect(owned.complete).toBe(1);
  });

  it('requires an unambiguous valid destination, a positive price and a fresh tariff', () => {
    for (const d of [
      undefined,
      { ...city, postcode: '30-020' },
      { ...city, postcode: '00-' },
      { ...city, now: Date.parse('2027-02-01') },
    ]) {
      expect(quoteModel(sofa, sofa.value!, d).deliveredTotal).toBeUndefined();
    }
    for (const value of [0, -5, NaN, Infinity])
      expect(quoteModel(sofa, value, destination).shipping).toBeUndefined();
    expect(quoteModel(sofa, 3239, { ...city, postcode: '30-020', area: 'małopolskie' }).shipping).toBe(99);
    expect(fee([one], '22-400', 'Zamość')).toMatchObject({ reason: 'area', grosze: 0 });
    expect(fee([one, { ...one, sku: '237969' }], '22-400', 'Zamość').reason).toBe('bulky');
  });

  it('does not apply the one-item courier rate to multiple items or to transport by the store', () => {
    const parcel = { ...one, sku: '186661' };
    expect(fee([parcel])).toEqual({ reason: 'courier', grosze: 11900 });
    expect(fee([parcel], '30-001')).toEqual({ reason: 'courier', grosze: 11900 });
    for (const items of [
      [one, parcel],
      [{ ...parcel, quantity: 2 }],
      [{ ...one, unit: 'opak.' }],
      [{ ...one, quantity: 0.5 }],
      [one, { ...one, sku: '999999999' }],
    ]) {
      expect(fee(items).grosze).toBeUndefined();
    }
  });

  it('recomputes shipping on pending units across rooms, never adding previews or claiming a partial total', () => {
    const model = (card: typeof sofa) => ({
      ...createPlacedItem(card.kind, 1.5, 2),
      model: candidateForCard(card).model,
    });
    const rooms = [
      { ...room, items: [model(sofa), model(table)] },
      { ...room, id: 'salon-2', items: [model(sofa)] },
    ];
    const cfg = { postcode: destination.postcode, shareTools: false, pickup: false };
    const order = (settings = cfg, done: string[] = []) => buildOrders(rooms, settings, [], done, now);
    const mk = (r: ReturnType<typeof order>) => r.orders.find((o) => o.store === 'merkurymarket')!;
    const basket = order();
    expect(basket.final).toBeUndefined();
    const sofas = mk(basket).lines.find((l) => l.sku === sofa.sku)!;
    expect(sofas.quantity).toBe(2);
    expect(mk(basket).delivery).toMatchObject({ reason: 'bulky', grosze: 43700 });
    expect(mk(order(cfg, [sofas.key])).delivery.grosze).toBe(9900);
    expect(mk(order({ ...cfg, postcode: city.postcode })).delivery.grosze).toBe(0);
    expect(mk(order({ ...cfg, pickup: true })).delivery).toMatchObject({ reason: 'pickup', grosze: 0 });
  });
});
