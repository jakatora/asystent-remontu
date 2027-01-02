import { describe, it, expect } from 'vitest';
import { CAST_AVAILABILITY, CAST_PRICE_CHECKS } from '@/data/designer-cast-availability';
import { CAST_WEIGHTS } from '@/data/designer-cast-weights';
import { reviewWeights, castCatalogue } from '../../scripts/cast-pack-review';
import { castByMass, estimateCastTiles, dragon, massLabel } from './cast-delivery';
import { groupDelivery } from './designer-delivery';
import { currentDesign, createEditorState, reduceEditor } from './reducer';
import { createRoomDesign } from './factory';
import {
  patternSearch,
  previewPattern,
  comparePatterns,
  budgetSummary,
  type RoomPattern,
} from './room-pattern';
import { getFinishProduct, FINISH_CATALOG } from './finish-catalog';
import { buildOrders, shoppingText } from './room-orders';
import { inStoreOnly, needsStockCheck, sellerFor } from './cartons';
import { tilePriceChange } from './tile-offers';
import { localDepartment } from './shop-browser';
import { previewFinishes } from './compare-finishes';
import { compareSampleOrders, quoteFinishShipment } from './finish-delivery';
import { isWithdrawn } from './withdrawn-products';

const now = Date.parse('2027-01-02T15:40:00Z');
const zip = { postcode: '00-002', now };
const settings = { ...zip, pickup: false, shareTools: false };
const base = createRoomDesign({
  roomType: 'lazienka',
  heightM: 2.6,
  widthM: 2.2,
  lengthM: 2.6,
  withStarterLayout: true,
});
const id = 'tile:store:castorama:5063022738295';
const floor = getFinishProduct(id)!;
const wall = getFinishProduct('tile:store:castorama:5902627437120')!;
const fixed = { materialId: id };
const pair = previewPattern(base, wall, zip, undefined, fixed)!;
const room = currentDesign(reduceEditor(createEditorState(base), pair.action));

describe('Masa zakupów w Castoramie', () => {
  it('Nie przedłuża cennika poza zakres. Na granicy nie zgaduje jednej opłaty', () => {
    for (const [kg, low, high] of [
      [31, 59, 59],
      [100, 59, 99],
      [150, 99, 99],
      [200, 99, 129],
      [300, 129, 149],
      [500, 149, 179],
      [700, 179, 179],
    ]) {
      expect(castByMass(kg * 1000, kg * 1000, 10000)).toMatchObject({
        minFee: low * 100,
        maxFee: high * 100,
        lowTotal: (low + 100) * 100,
        highTotal: (high + 100) * 100,
      });
    }
    for (const g of [0, 30000, 700001, 32000.6, NaN, Infinity, -40000])
      expect(castByMass(g, g, 100)).toBeUndefined();
    expect(castByMass(499989, 500013, 100)).toMatchObject({ minFee: 14900, maxFee: 17900 });
    expect(castByMass(500001, 500000, 100)).toBeUndefined();
    expect(castByMass(500001, 500001, Number.MAX_SAFE_INTEGER)).toBeUndefined();
    expect(massLabel({ grams: 623550, maxGrams: 623550 })).toBe('623,55 kg');
  });
  it('Wymaga pełnego składu, bieżącej taryfy, dokładnego adresu karty, ilości i jednostki', () => {
    const p = { sku: '5063022738295', url: floor.sourceUrl, quantity: 4, unit: 'opak.', amount: 32040 };
    const v = estimateCastTiles([p], 32040, now)!;
    expect(v).toMatchObject({ grams: 114000, rate: { lowTotal: 41940 } });
    expect(estimateCastTiles([p], 32041, now)).toBeUndefined();
    for (const change of [
      { sku: 'abc' },
      { url: wall.sourceUrl },
      { unit: 'szt.' },
      { quantity: 0.4 },
      { quantity: 0 },
      { conflict: true },
      { entered: true },
      { quantity: Infinity },
    ])
      expect(estimateCastTiles([p, { ...p, ...change }], 64080, now)).toBeUndefined();
    for (const at of [Date.parse('2027-01-01T22:59:59Z'), Date.parse('2027-01-31T23:00:00Z'), NaN])
      expect(estimateCastTiles([p], 32040, at)).toBeUndefined();
    expect(estimateCastTiles([p], 32040, Date.parse('2027-01-31T22:59:59Z'))).toBeDefined();
    expect(quoteFinishShipment(floor, 4, 320.4, zip).delivery.cast).toEqual(v);
    const sample = (priceOverrides?: Record<string, number>) =>
      compareSampleOrders(previewFinishes({ ...base, priceOverrides }, 'floor', 'all', [floor]), zip)[0]
        .shipment;
    expect(sample()?.delivery.cast).toEqual(v);
    expect(sample({ [floor.id]: 60 })?.delivery.cast).toBeUndefined();
    expect(quoteFinishShipment(floor, 4, 320.4, zip, true).delivery.cast).toBeUndefined();
    for (const option of [{ pickup: true }, { postcode: '' }, { postcode: '30-020' }, { postcode: '01-00x' }])
      expect(groupDelivery('castorama', 32040, false, { ...zip, ...option }, [p], now).cast).toBeUndefined();
    expect(groupDelivery('castorama', 32040, true, zip, [p], now).cast).toBeUndefined();
    expect(groupDelivery('castorama', 32040, false, zip, [p], now, 'Inny').cast).toBeUndefined();
    expect(groupDelivery('leroymerlin', 32040, false, zip, [p], now).cast).toBeUndefined();
  });
  it('Rozdziela najniższą potwierdzoną ofertę, szacunek i limit budżetu', () => {
    const rows = [...patternSearch(base, 'czarna płytka', zip)].filter((r): r is RoomPattern => !!r);
    const comparison = comparePatterns(rows);
    expect(comparison).toMatchObject({ lowest: 259994, complete: 24 });
    expect(comparison.projected).toHaveLength(11);
    const first = comparison.projected[0];
    expect(first).toMatchObject({
      subtotal: 168160,
      fee: { cast: { grams: 609500, rate: { minFee: 17900, highTotal: 186060 } } },
    });
    expect(first.total).toBeUndefined();
    expect(first.fee?.grosze).toBeUndefined();
    expect(comparison.projected.every((r) => r.total == null && r.store === 'castorama')).toBe(true);
    expect(budgetSummary(rows, 200000).confirmed).toEqual([]);
    expect(budgetSummary(rows, 200000).verify).toContain(first);
    expect(comparePatterns(rows, 'leroymerlin').projected).toHaveLength(0);
    expect(previewPattern(base, wall, undefined, undefined, fixed)?.fee).toBeUndefined();
    expect(pair.fee?.cast).toMatchObject({ grams: 490000, rate: { minFee: 14900, highTotal: 118100 } });
  });
  it('Dolicza fugę, folię i silikon dopiero w pełnej grupie. Wyłącza już kupione towary i rozdziela DRAGON', () => {
    const make = (done: string[]) => buildOrders([room], settings, [], done, now);
    const basket = make([]);
    const group = basket.orders.find((o) => o.store === 'castorama' && !o.seller)!;
    expect(group.subtotal).toBe(152786);
    expect(group.delivery.cast).toMatchObject({
      grams: 512336,
      maxGrams: 512420,
      rate: { minFee: 17900, highTotal: 170686 },
    });
    expect(group.delivery.grosze).toBeUndefined();
    expect(basket.final).toBeUndefined();
    expect(shoppingText(basket, settings)).toMatch(/Szacunek DPD/);
    expect(shoppingText(basket, settings)).not.toContain('00-002');
    const marked = group.lines
      .filter((l) => ['5900089151042', '5905400572674'].includes(l.sku!))
      .map((l) => l.key);
    expect(
      make(marked).orders.find((o) => o.store === 'castorama' && !o.seller)?.delivery.cast?.rate?.minFee
    ).toBe(14900);
    const primer = basket.orders.find((o) => o.seller === dragon.seller)!;
    expect(primer.lines.map((l) => l.sku)).toEqual([dragon.sku]);
    expect(primer.delivery.grosze).toBe(0);
    expect(sellerFor(dragon.sourceUrl)).toBe(dragon.seller);
    const one = primer.lines[0];
    for (const change of [{ quantity: 2 }, { url: floor.sourceUrl }, { amount: 6800 }, { entered: true }])
      expect(
        groupDelivery('castorama', 6999, false, zip, [{ ...one, ...change }], now, 'DRAGON').grosze
      ).toBeUndefined();
    expect(
      groupDelivery('castorama', 6999, false, { ...zip, pickup: true }, [one], now, 'DRAGON').reason
    ).toBe('marketplace');
    expect(
      groupDelivery('castorama', 6999, false, zip, [one], now + 30 * 86400000, 'DRAGON').grosze
    ).toBeUndefined();
    expect(
      buildOrders([room, { ...room, id: 'second' }], settings, [], [], now).orders.find(
        (o) => o.store === 'castorama' && !o.seller
      )?.delivery.cast?.rate
    ).toBeUndefined();
  });
  it('Sprawdza opakowania i odrzuca błędne masy, pomylone kody oraz cudze oferty', () => {
    const cards = castCatalogue();
    const example = {
      url: floor.sourceUrl,
      sku: '5063022738295',
      ready: true,
      unit: 'opak.',
      shop: 'Castorama Polska',
      kg: 28.5,
      count: 5,
      pack: 1.78,
      fetchedAt: '2027-01-02',
    };
    expect(reviewWeights([example], cards).result[0].grams).toBe(28500);
    for (const change of [{ kg: 2.85 }, { kg: 2850 }, { pack: 1.44 }, { count: 4 }])
      expect(reviewWeights([{ ...example, ...change }], cards).result).toHaveLength(0);
    for (const change of [
      { sku: 'wrong' },
      { shop: 'DRAGON' },
      { unit: 'szt.' },
      { kg: NaN },
      { ready: false },
      { fetchedAt: '2027-02-31' },
    ])
      expect(() => reviewWeights([{ ...example, ...change }], cards)).toThrow();
    expect(() => reviewWeights([example, example], cards)).toThrow();
    expect(CAST_WEIGHTS).toHaveLength(410);
    expect(new Set(CAST_WEIGHTS.map((c) => c.sku)).size).toBe(CAST_WEIGHTS.length);
    for (const c of CAST_WEIGHTS) {
      const current = cards.get(c.sourceUrl)!;
      expect(current, c.sku).toBeDefined();
      if (c.unit === 'worek') expect(current.bag).toBe(c.grams / 1000);
      else expect(current.pack).toBe(c.pack);
    }
  });
  it('Przenosi 29 zmian ceny do katalogu i nie oferuje starych ani niepotwierdzonych kart online', () => {
    const shop = new Map(localDepartment().map((c) => [c.good.url, c.good]));
    const find = (url: string) => FINISH_CATALOG.find((p) => p.sourceUrl === url);
    let cheaper = 0;
    for (const r of CAST_PRICE_CHECKS) {
      const p = find(r.sourceUrl)!;
      expect(p.packagePricePLN).toBe(r.value);
      expect(shop.get(r.sourceUrl)?.price).toBe(r.value);
      const ch = tilePriceChange(r.sourceUrl, r.unit, r.value, 7)!;
      expect(ch.total).toBe(ch.delta * 7);
      if (ch.delta < 0) cheaper++;
    }
    expect(CAST_PRICE_CHECKS).toHaveLength(29);
    expect(cheaper).toBe(4);
    for (const c of CAST_AVAILABILITY) {
      if (c.status === 'retired') {
        expect(isWithdrawn(c.sourceUrl)).toBe(true);
        expect(find(c.sourceUrl)).toBeUndefined();
        expect(getFinishProduct('tile:store:castorama:' + c.sku)?.packageM2).toBeGreaterThan(0);
        expect(shop.get(c.sourceUrl)).toBeUndefined();
      } else if (c.status === 'local') expect(inStoreOnly(c.sourceUrl)).toBe(true);
      else expect(needsStockCheck(c.sourceUrl)).toBe(true);
    }
  });
});
