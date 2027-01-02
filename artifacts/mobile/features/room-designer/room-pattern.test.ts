import { describe, expect, it } from 'vitest';
import type { RoomDesign } from '@/types/room-designer';
import { createRoomDesign } from './factory';
import { getFinishProduct } from './finish-catalog';
import { createEditorState, currentDesign, reduceEditor, editorCanUndo } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { buildOrders } from './room-orders';
import { patternShop, patternStore } from './tile-kit-selection';
import { homeDeliveryFrom } from './cartons';
import { packOffers, supplySets } from './supply-range';
import { supplementalHits, asShopGood } from './local-shop';
import { filterDepartment, localDepartment, searchLocalGoods } from './shop-browser';
import {
  budgetSummary,
  patternBudget,
  comparePatterns,
  patternSearch,
  previewPattern,
  currentPattern,
  enteredCartonPrice,
  type RoomPattern,
} from './room-pattern';

const bath = createRoomDesign({
  roomType: 'lazienka',
  heightM: 2.6,
  widthM: 2.2,
  lengthM: 2.6,
  withStarterLayout: true,
});
const now = Date.parse('2027-01-02T13:36:07Z');
const address = { postcode: '00-002', now };
const city = { ...address, postcode: '30-001' };
const all = (q: string, where = address) =>
  [...patternSearch(bath, q, where)].filter((row): row is RoomPattern => !!row);
const black = all('czarna płytka');
const blackList = comparePatterns(black);
const cast = getFinishProduct('tile:store:castorama:5063022738295')!;
const lm = getFinishProduct('tile:store:leroymerlin:86273195')!;
const br = getFinishProduct('brico-toronto-60')!;
const market = getFinishProduct('tile:store:merkurymarket:12590')!;
const save = (room: RoomDesign, row: RoomPattern) => {
  const editor = createEditorState(room);
  const changed = reduceEditor(editor, row.action);
  expect(changed).not.toBe(editor);
  const back = reduceEditor(changed, { type: 'undo' });
  expect(editorCanUndo(back)).toBe(false);
  expect(currentDesign(back)).toEqual({ ...room, updatedAt: expect.any(String) });
  const redone = currentDesign(reduceEditor(back, { type: 'redo' }));
  return parseDesign(serializeDesign(redone))!;
};

describe('Jeden wzór z klejem w czterech sklepach', () => {
  it('Liczy wspólne paczki i oddziela najtańsze produkty od pełnych wycen', () => {
    expect(black).toHaveLength(61);
    expect(blackList).toMatchObject({ priced: 56, complete: 24, lowest: 259994 });
    expect(blackList.listing[0]).toMatchObject({ store: 'merkurymarket', subtotal: 248094, packages: 20 });
    expect(blackList.cheapest).toBe(blackList.contender);
    expect(blackList.contender).toMatchObject({
      store: 'castorama',
      tiles: 136170,
      pack: { cost: 31990 },
      subtotal: 168160,
      packages: 17,
      estimated: true,
    });
    expect(blackList.lowest! - blackList.contender!.subtotal!).toBe(91834);
    expect(blackList.listing.slice(24).every((p) => p.total == null)).toBe(true);
    expect(blackList.listing.slice(56).every((p) => p.subtotal == null)).toBe(true);
    expect(comparePatterns(black, 'bricomarche').cheapest).toBeUndefined();
    expect(comparePatterns(black, 'leroymerlin').lowest).toBeUndefined();
    expect(comparePatterns(black, 'leroymerlin').cheapest).toMatchObject({
      subtotal: 272378,
      packages: 21,
      pack: { cost: 32495 },
    });
  });

  it('Szuka polskiej nazwy, rozmiaru, kodu sklepu i kodu kreskowego', () => {
    expect(all('czarna plytka')).toHaveLength(black.length);
    for (const [code, p] of [
      ['12590', market],
      ['5063022738295', cast],
      ['86273195', lm],
    ] as const)
      expect(all(code).map((a) => a.product.id)).toEqual([p.id]);
    expect(all('Blush Black 59,7 × 59,7').some((a) => a.product.id === lm.id)).toBe(true);
    expect(all('5900000000000')).toEqual([]);
  });

  it('Przenosi kwotę płytek i kleju do zakupów, wyklucza fugę z porównania i nie duplikuje worków', () => {
    for (const product of [cast, lm, market, br]) {
      const row = previewPattern(bath, product, address)!;
      const restored = save(bath, row);
      expect(restored).toMatchObject({
        floorMaterialId: product.id,
        wallMaterialId: product.id,
        supplyPlans: { adhesive: { shop: row.store } },
      });
      expect(restored.items).toEqual(bath.items);
      const again = currentPattern(restored, address)!;
      expect([again.subtotal, again.total, again.pack.cost, again.tiles]).toEqual([
        row.subtotal,
        row.total,
        row.pack.cost,
        row.tiles,
      ]);
      const cart = buildOrders([restored], { ...address, pickup: false, shareTools: false }, [], [], now);
      const shop = cart.orders.find((o) => o.store === row.store)!;
      const tile = shop.lines.find((l) => l.url === product.sourceUrl)!;
      expect(tile.quantity).toBe(row.packages);
      expect(tile.amount).toBe(row.tiles);
      const glue = shop.lines.filter((l) =>
        l.parts.some((part) => part.lineId.startsWith('supply-adhesive'))
      );
      expect(glue.reduce((c, line) => c + line.amount!, 0)).toBe(row.pack.cost);
      expect(glue).toHaveLength(row.pack.choices.length);
      if (row.store === 'castorama') expect(shop.subtotal).toBeGreaterThan(row.subtotal!);
    }
  });

  it('Porównuje dostawę zależnie od adresu i odrzuca przeterminowane stawki', () => {
    expect(previewPattern(bath, market, city)?.total).toBe(248094);
    for (const a of [undefined, { ...city, postcode: '30-020' }, { ...city, now: Date.parse('2027-02-02') }])
      expect(previewPattern(bath, market, a)?.total).toBeUndefined();
    expect(previewPattern(bath, market, { ...address, postcode: '30-020', area: 'Kraków' })?.total).toBe(
      248094
    );
    for (const p of [cast, lm, br]) expect(previewPattern(bath, p, city)?.total).toBeUndefined();
  });

  it('Zapisuje własną cenę tylko na wyraźny wybór, bez zmiany cen katalogowych i dostawy', () => {
    expect(enteredCartonPrice(' 55,50 ')).toBe(55.5);
    expect(enteredCartonPrice('55.5')).toBe(55.5);
    for (const text of ['', '0', '-1', 'NaN', '0.001', '99,', '30 zł', '1e2', '1234567'])
      expect(enteredCartonPrice(text)).toBeUndefined();
    for (const price of [0, -5, Infinity, NaN, 1.235, 1000000])
      expect(previewPattern(bath, br, address, price)).toBeUndefined();
    expect(previewPattern(bath, cast, address, 25)).toBeUndefined();
    const row = previewPattern(bath, br, address, 55.5)!;
    expect(row).toMatchObject({ manual: 55.5, packages: 21, tiles: 116550, subtotal: 155532 });
    expect(row.total).toBeUndefined();
    expect(bath.priceOverrides?.[br.id]).toBeUndefined();
    const restored = save(bath, row);
    expect(restored.priceOverrides?.[br.id]).toBe(55.5);
    expect(currentPattern(restored, address)?.subtotal).toBe(155532);
    expect(previewPattern(restored, br, address, 88)).toBeUndefined();
    expect(previewPattern(bath, br, address)?.subtotal).toBeUndefined();
  });

  it('Nie przekracza budżetu przy podziale na opakowania i nie obiecuje darmowego przewozu', () => {
    const quote = previewPattern(bath, br, address)!;
    expect(patternBudget(quote, 200000)).toEqual({ kind: 'carton', value: 7667 });
    expect(7667 * 21 + quote.pack.cost).toBeLessThanOrEqual(200000);
    expect(7668 * 21 + quote.pack.cost).toBeGreaterThan(200000);
    expect(patternBudget(quote, 100)?.kind).toBe('insufficient');
    expect(patternBudget(quote, 0)).toBeUndefined();
    const castRow = blackList.contender!;
    expect(patternBudget(castRow, 200000)).toEqual({ kind: 'freight', value: 31840 });
    expect(patternBudget(castRow, 168160)).toEqual({ kind: 'freight', value: 0 });
    expect(patternBudget(castRow, 160000)).toEqual({ kind: 'products', value: 8160 });
    expect(patternBudget(blackList.listing[0], 260000)).toEqual({ kind: 'delivered', value: 6 });
    expect(patternBudget(blackList.listing[0], 200000)).toEqual({ kind: 'over', value: 59994 });
    const counts = budgetSummary(black, 260000);
    expect(counts.confirmed).toEqual([blackList.listing[0]]);
    expect(counts.confirmed.length + counts.verify.length + counts.over).toBe(61);
    const limited = budgetSummary(blackList.listing, 200000);
    expect(limited.confirmed).toHaveLength(0);
    expect(limited.verify).toHaveLength(7);
    expect(limited.verify[0]).toBe(castRow);
    expect(limited.verify.every((row) => row.total == null && (row.subtotal ?? 0) <= 200000)).toBe(true);
    const unpriced = limited.verify.filter((row) => row.subtotal == null);
    expect(unpriced).toHaveLength(5);
    expect(unpriced.filter((r) => r.store === 'bricomarche')).toHaveLength(4);
    expect(limited.over).toBe(54);
  });

  it('Wyklucza pojedyncze sztuki, partnerów, ceny ręczne kleju i przeterminowany wybór', () => {
    for (const id of [
      'tile:store:castorama:3663602238423',
      'tile:store:leroymerlin:91904459',
      'tile:store:merkurymarket:12586',
      'missing',
    ])
      expect(patternStore(getFinishProduct(id))).toBeUndefined();
    const bag = packOffers.find((o) => o.sku === '45634631')!;
    const other = { ...bath, widthM: 3.1 };
    const editor = createEditorState(other);
    expect(reduceEditor(editor, blackList.listing[0].action)).toBe(editor);
    for (const room of [
      { ...bath, roomType: 'kuchnia' as const },
      { ...bath, supplyPlans: { adhesive: { owned: true } } },
      { ...bath, ownedItemIds: [bag.id] },
      { ...bath, priceOverrides: { [bag.goodId]: 77 } },
      {
        ...bath,
        goods: [
          {
            name: 'Klej',
            id: bag.goodId,
            url: bag.sourceUrl,
            quantity: 1,
            unit: 'szt.',
            kind: 'material' as const,
          },
        ],
      },
    ])
      expect(patternShop(room, cast.id)).toBeUndefined();
  });

  it('Rozpoznaje szary Atlas Plus z Leroy Merlin i nie dodaje stawek od do koszyka', () => {
    const bags = packOffers.filter((p) => p.store === 'leroymerlin' && p.family === 'adhesive');
    expect(bags.map((p) => [p.sku, p.size, p.value])).toEqual([
      ['45634631', 25, 64.99],
      ['45884286', 5, 40.99],
      ['45884272', 20, 64.99],
    ]);
    const matches = supplementalHits('klej do płytek Atlas Plus', 'leroymerlin');
    for (const p of bags) {
      const result = matches.find((x) => x.sku === p.sku)!;
      expect(asShopGood(result)).toMatchObject({ price: p.value, image: p.image, url: p.sourceUrl });
      expect(homeDeliveryFrom(p.sourceUrl, undefined, now)?.value).toBe(p.size === 5 ? 8.99 : 14.99);
      expect(homeDeliveryFrom(p.sourceUrl, undefined, Date.parse('2027-02-03'))).toBeUndefined();
    }
    expect(supplementalHits('czarna płytka').some((h) => bags.some((b) => b.sku === h.sku))).toBe(false);
    const kg = previewPattern(bath, lm, address)!.kg;
    expect(supplySets(bath, 'adhesive', kg).choices.find((a) => a.store === 'leroymerlin')?.cost).toBe(32495);
  });

  it('Łączy nazwy kleju i zaprawy w katalogu, w dziale i w wyszukiwarce', () => {
    const urls = packOffers
      .filter((p) => p.family === 'adhesive' && p.store === 'leroymerlin')
      .map((p) => p.sourceUrl);
    const store = 'leroymerlin';
    const department = localDepartment(store, 'lazienka');
    for (const q of [
      'klej do płytek Atlas Plus',
      'klej do gresu',
      'zaprawa klejowa Atlas Plus',
      'płytki',
      'gres',
    ]) {
      const expected = ['płytki', 'gres'].includes(q) ? [] : urls;
      const fromDept = filterDepartment(department, undefined, q, '', false, false).items.map((e) => e.good);
      for (const list of [fromDept, searchLocalGoods(q, store), supplementalHits(q, store)]) {
        const found = new Set(list.map((r) => r.url));
        expect(
          urls.filter((u) => found.has(u)),
          q
        ).toEqual(expected);
      }
    }
  }, 20000);

  it('Przelicza wzory także poza początkowym wyszukiwaniem', () => {
    const other = all('', city);
    expect(other).toHaveLength(740);
    expect(comparePatterns(other)).toMatchObject({ priced: 651, complete: 305, lowest: 159307 });
    expect(comparePatterns(other).cheapest?.subtotal).toBe(149044);
  }, 20000);
});
