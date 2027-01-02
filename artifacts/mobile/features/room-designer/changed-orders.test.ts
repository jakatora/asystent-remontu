import { describe, expect, it } from 'vitest';
import { appliances, otherAppliance } from './appliance-catalog';
import { appliancePlaceholder } from './appliance-products';
import { compareBaskets } from './basket-comparison';
import { basketBudget, spendingLimit } from './basket-budget';
import { changedOrders, singleApplianceChange } from './changed-orders';
import { createRoomDesign } from './factory';
import { quoteModel } from './fixture-delivery';
import { buildOrders, type RoomOrders, type ShopOrder } from './room-orders';
import { candidateForCard } from './store-furniture';
import { searchLocalGoods } from './shop-browser';
import type { RoomDesign } from '@/types/room-designer';

const now = Date.parse('2027-01-02T18:00:00Z');
const destination = { postcode: '30-001', now, pickup: false, shareTools: false };
const bySku = (sku: string) => appliances.find((c) => c.sku === sku)!;
const lm = bySku('76593303'),
  cast = otherAppliance(lm)!;
const bath = createRoomDesign({
  roomType: 'lazienka',
  heightM: 2.6,
  widthM: 2.2,
  lengthM: 2.6,
  withStarterLayout: true,
});
const washer = bath.items.find((i) => i.kind === 'washer')!;
const useModel = (sku: string): RoomDesign => ({
  ...bath,
  items: bath.items.map((i) => (i === washer ? { ...i, model: candidateForCard(bySku(sku)).model } : i)),
});
const original = useModel(lm.sku),
  replacement = useModel(cast.sku);
const list = (sku: string) => searchLocalGoods(sku).find((g) => g.url === bySku(sku).sourceUrl)!;
const cart = (room: RoomDesign, other: RoomDesign[] = []) =>
  buildOrders([room, ...other], destination, [], [], now);
const ready = cart(original),
  after = cart(replacement);
const change = changedOrders(ready, destination, now)!;
const order = (c: RoomOrders, sku: string) => c.orders.find((o) => o.lines.some((l) => l.sku === sku))!;

describe('porównanie kosztów przy niepełnej wycenie', () => {
  it('znajduje ofertę z wysyłką mimo tańszego towaru i niewycenionych pozycji w innych sklepach', () => {
    const result = compareBaskets(original, destination, now);
    expect(result.base.cart.missing).toBe(2);
    expect(result.products.key).toBe('');
    expect(result.delivered).toBeUndefined();
    expect(result.known).toBe(0);
    expect(result.partial?.key).toBe('|agd:' + cast.sku);
    expect(result.partial?.cart.final).toBeUndefined();
    expect(result.partial?.cart.shipping).toBe(0);
    const c = result.partial!.deliveryChange!;
    expect(c.before).toMatchObject({ pending: ['Leroy Merlin'], products: 101900, shipping: 0 });
    expect(c.after).toMatchObject({ pending: [], products: 102900, shipping: 0 });
    expect(c.unchanged).toBe(3);
    expect(c.difference).toBe(-1000);
    expect(c.example).toEqual({ amount: 9900, date: '2027-01-02', difference: 8900 });
    expect(c.example!.difference).toBe(c.before.products + 9900 - c.after.products);
    const reversed = compareBaskets(replacement, destination, now);
    expect(reversed.products.deliveryChange).toMatchObject({
      difference: 1000,
      example: { difference: -8900 },
    });
    expect(result.base.cart.total).toBe(ready.total);
    expect(result.partial?.cart.total).toBe(after.total);
  });
  it('porównuje na karcie 1 sztukę. Odrzuca ręczne kwoty, inne miejsce, brak strefy i sprzęt już kupiony', () => {
    const old = quoteModel(lm, lm.value, destination);
    const next = quoteModel(cast, cast.value, destination);
    expect(singleApplianceChange(lm, old, next)?.example?.difference).toBe(8900);
    expect(singleApplianceChange(cast, next, old)?.example?.difference).toBe(-8900);
    for (const c of [
      { ...old, owned: true },
      { ...old, ownPrice: true },
      { ...old, destination: undefined },
      { ...old, destination: { ...destination, postcode: '00-002' } },
    ])
      expect(singleApplianceChange(lm, c, next)).toBeUndefined();
    expect(singleApplianceChange(lm, old, { ...next, shipping: undefined })).toBeUndefined();
    expect(singleApplianceChange(lm, old, { ...next, ownPrice: true })).toBeUndefined();
  });
  it('nawet gdy sklep jest ten sam, wycenia całą zmienioną paczkę. Nie przenosi promocji na dwa urządzenia', () => {
    const second = { ...bath, id: 'room2', goods: [list('8690842651458')] };
    const a = cart(original, [second]),
      b = cart(replacement, [second]);
    const c = changedOrders(a, destination, now)!(b)!;
    expect(c.before.shipping).toBe(0);
    expect(c.before.products).toBe(101900 + 147400);
    expect(c.after.products).toBe(102900 + 147400);
    expect(c.after.pending).toEqual(['Castorama · ELEKTROHOME']);
    expect(c.example).toBeUndefined();
    expect(order(b, cast.sku).delivery.freeSingleOnly).toBe(true);
    const other = { ...bath, id: 'room3', goods: [list('93554189')] };
    const a2 = cart(original, [other]),
      b2 = cart(replacement, [other]);
    const grouped = changedOrders(a2, destination, now)!(b2)!;
    expect(grouped.example).toBeUndefined();
    expect(grouped.before.from).toBeUndefined();
  });
  it('nie zakłada darmowej dostawy na podstawie stawki od zera ani jednej sztuki przy większej liczbie', () => {
    const cooker = { ...bath, goods: [list('71502881')] },
      twin = { ...bath, goods: [list('3838782650338')] };
    const diff = changedOrders(cart(cooker), destination, now)!(cart(twin))!;
    expect(diff.difference).toBe(25200);
    expect(diff.before.pending).toHaveLength(1);
    expect(diff.example).toBeUndefined();
    const a = cart({ ...bath, goods: [{ ...list(lm.sku), quantity: 2 }] }),
      b = cart({ ...bath, goods: [{ ...list(cast.sku), quantity: 2 }] });
    expect(changedOrders(a, destination, now)!(b)?.example).toBeUndefined();
  });
  it('odejmuje opłaty w obie strony i wykrywa próg co do grosza', () => {
    const vary = (base: RoomOrders, sku: string, fee: number): RoomOrders => ({
      ...base,
      shipping: fee,
      unknown: base.unknown - 1,
      orders: base.orders.map((o) =>
        o !== order(base, sku) ? o : { ...o, delivery: { reason: 'courier', grosze: fee } }
      ),
    });
    for (const fee of [999, 1000, 1001]) {
      const before = vary(ready, lm.sku, fee);
      const exact = changedOrders(before, destination, now)!(after)!;
      expect(exact.difference).toBe(fee - 1000);
      expect(exact.before.pending).toEqual([]);
      expect(exact.example).toBeUndefined();
    }
    expect(change(vary(after, cast.sku, 1510))?.difference).toBe(-2510);
  });
  it('nie zgłasza oszczędności przy niedostępności, niespójnej kwocie lub braku adresu', () => {
    const replace = (patch: Partial<ShopOrder>) => ({
      ...after,
      orders: after.orders.map((o) => (o === order(after, cast.sku) ? { ...o, ...patch } : o)),
    });
    for (const candidate of [
      replace({ verifySeller: true }),
      replace({ missing: 1 }),
      replace({ delivery: { reason: 'stationary' } }),
      replace({ withdrawn: true }),
      replace({ delivery: { reason: 'stock' } }),
      { ...after, total: after.total + 1 },
    ])
      expect(change(candidate)).toBeUndefined();
    expect(change(ready)).toBeUndefined();
    expect(changedOrders(ready, { ...destination, pickup: true }, now)).toBeUndefined();
    expect(changedOrders(ready, { ...destination, postcode: '30-020' }, now)).toBeUndefined();
    expect(compareBaskets(original, { ...destination, pickup: true }, now).partial).toBeUndefined();
    expect(compareBaskets(original, destination, now + 30 * 86400000).partial?.key ?? '').not.toContain(
      'agd:'
    );
  });
  it('w pełnej wycenie nadal rozstrzyga koszt wszystkich zakupów z wysyłką', () => {
    const checked = ready.lines.filter((l) => l.sku !== lm.sku).map((l) => l.key);
    const result = compareBaskets(original, destination, now, { items: [], prices: {}, checked });
    expect(result.delivered?.cart.final).toBe(102900);
    expect(result.partial).toBeUndefined();
    expect(result.delivered?.deliveryChange?.difference).toBe(-1000);
    const marked = [...checked, ...ready.lines.filter((l) => l.sku === lm.sku).map((l) => l.key)];
    const done = compareBaskets(original, destination, now, { items: [], prices: {}, checked: marked });
    expect(done.partial).toBeUndefined();
    expect(done.count).toBe(1);
  });
});
describe('limit na zamówienie w groszach', () => {
  it('obsługuje polskie kwoty, nie skraca wadliwego wpisu', () => {
    for (const [k, v] of [
      ['1', 100],
      ['0,01', 1],
      ['2 900,05', 290005],
      ['3\u00a0000.1', 300010],
      ['99 999 999,99', 9999999999],
    ] as const)
      expect(spendingLimit(k)).toBe(v);
    for (const input of [
      '',
      undefined,
      '0',
      '-1',
      '1e3',
      '1.200,50',
      '01,234',
      '2 50',
      '2.',
      '100000000',
      '100 000 000,00',
      '300 zł',
    ])
      expect(spendingLimit(input)).toBeUndefined();
  });
  it('traktuje brak kosztów dostawy i brak ceny jako niewiadome, nigdy jak zero', () => {
    expect(basketBudget(ready, 250000, 'delivery')).toMatchObject({
      left: 3709,
      status: 'partial',
      missing: 2,
      unknown: 3,
    });
    expect(basketBudget(after, 250000, 'delivery')).toMatchObject({
      left: 2709,
      status: 'partial',
      missing: 2,
      unknown: 2,
    });
    expect(basketBudget(ready, ready.total, 'products')).toMatchObject({ left: 0, status: 'partial' });
    expect(basketBudget(ready, ready.total - 1, 'delivery')).toMatchObject({
      left: -1,
      status: 'over',
      complete: false,
    });
    expect(basketBudget({ ...ready, shipping: 4500 }, ready.total + 4000, 'delivery')).toMatchObject({
      left: -500,
      status: 'over',
    });
    expect(basketBudget({ ...ready, shipping: 4500 }, ready.total + 4000, 'products')).toMatchObject({
      left: 4000,
      status: 'partial',
    });
    expect(basketBudget({ ...ready, remaining: 0 }, 250000, 'products')).toBeUndefined();
  });
  it('rozróżnia pełną sumę, sam towar, błędny adres i niedobór jednego grosza', () => {
    const only = buildOrders(
      [replacement],
      destination,
      [],
      after.lines.filter((l) => l.sku !== cast.sku).map((l) => l.key),
      now
    );
    expect(basketBudget(only, 102900, 'delivery')).toMatchObject({ status: 'fits', left: 0 });
    expect(basketBudget(only, 102899, 'delivery')).toMatchObject({ status: 'over', left: -1 });
    expect(basketBudget(only, 102901, 'destination')).toMatchObject({
      status: 'partial',
      needsAddress: true,
    });
    expect(basketBudget(only, 105000, 'products')).toMatchObject({ status: 'fits', left: 2100 });
    expect(basketBudget(only, 0, 'products')).toBeUndefined();
    expect(
      basketBudget(
        { ...only, orders: only.orders.map((o) => ({ ...o, withdrawn: true })) },
        150000,
        'delivery'
      )
    ).toBeUndefined();
  });
});
describe('domyślne miejsce dla wybranego AGD', () => {
  it('nie tworzy niechcianej drugiej pralki, chroni zakupy, edycje i istniejące modele', () => {
    const prefill = (d: RoomDesign) => appliancePlaceholder(d, 'washer', lm.sourceUrl);
    expect(prefill(bath)).toBe(washer.id);
    expect(prefill(original)).toBeUndefined();
    expect(prefill({ ...bath, ownedItemIds: [washer.id] })).toBeUndefined();
    expect(prefill({ ...bath, priceOverrides: { [washer.id]: 10 } })).toBeUndefined();
    expect(prefill({ ...bath, items: [...bath.items, { ...washer, id: 'extra' }] })).toBeUndefined();
    expect(prefill({ ...bath, items: [{ ...washer, widthM: 0.56 }] })).toBeUndefined();
    expect(prefill({ ...bath, items: [{ ...washer, x: 0.2 }] })).toBeUndefined();
    expect(prefill({ ...bath, items: [{ ...washer, name: 'Inna' }] })).toBeUndefined();
    expect(appliancePlaceholder(bath, 'washer', bySku('71502881').sourceUrl)).toBeUndefined();
    const kitchen = createRoomDesign({
      roomType: 'kuchnia',
      heightM: 2.6,
      widthM: 3,
      lengthM: 3.6,
      withStarterLayout: true,
    });
    expect(appliancePlaceholder(kitchen, 'fridge', bySku('61824492').sourceUrl)).toBe(
      kitchen.items.find((i) => i.kind === 'fridge')!.id
    );
  });
});
