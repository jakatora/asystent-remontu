import { describe, expect, it } from 'vitest';
import type { RoomDesign } from '@/types/room-designer';
import { createRoomDesign } from './factory';
import { getFinishProduct } from './finish-catalog';
import { createEditorState, currentDesign, editorCanUndo, reduceEditor } from './reducer';
import { currentPattern, comparePatterns, patternSearch, type RoomPattern } from './room-pattern';
import { searchPatternPairs, type PairRequest, type PairResult } from './pattern-pairs';
import { parseDesign, serializeDesign } from './serialize';

const bath = createRoomDesign({
  roomType: 'lazienka',
  heightM: 2.6,
  widthM: 2.2,
  lengthM: 2.6,
  withStarterLayout: true,
});
const now = Date.parse('2027-01-02T14:00:00Z');
const national = { postcode: '00-002', now };
const city = { postcode: '30-001', now };
const expired = { ...national, now: Date.parse('2027-02-02T14:00:00Z') };
const dual = { floor: 'czarna płytka', wall: 'biała płytka' };
const local = { floor: 'Toronto Super Black', wall: 'Marton Gris' };
const select = (query: PairRequest, room = bath, destination?: typeof national) =>
  [...searchPatternPairs(room, query, destination)].filter((r): r is PairResult => !!r);
const reopen = (row: RoomPattern) => {
  const base = row.action.base;
  const before = createEditorState(base);
  const changed = reduceEditor(before, row.action);
  expect(changed).not.toBe(before);
  const undo = reduceEditor(changed, { type: 'undo' });
  expect(editorCanUndo(undo)).toBe(false);
  expect(currentDesign(undo)).toEqual({ ...base, updatedAt: expect.any(String) });
  const room = parseDesign(serializeDesign(currentDesign(reduceEditor(undo, { type: 'redo' }))))!;
  const actual = currentPattern(room, row.address)!;
  expect([
    actual.fixed?.product.id,
    actual.product.id,
    actual.pack.cost,
    actual.subtotal,
    actual.total,
  ]).toEqual([row.fixed!.product.id, row.product.id, row.pack.cost, row.subtotal, row.total]);
  return room;
};

describe('Najtańsze pary różnych płytek z klejem w czterech sklepach', () => {
  it('Rozróżnia produkty, taryfę DPD, brakujące ceny i zamówienie z dostawą', () => {
    const [cast, lm, mk, br] = select(dual, bath, national);
    expect([cast, lm, mk, br].map((r) => [r.store, r.count, r.priced, r.mismatch])).toEqual([
      ['castorama', 2079, 1976, false],
      ['leroymerlin', 8164, 8164, false],
      ['merkurymarket', 2711, 2711, false],
      ['bricomarche', 100, 0, false],
    ]);
    expect(cast.estimated).toBe(871);
    expect(cast.goods?.subtotal).toBe(103187);
    expect(cast.projected?.fee?.cast?.rate?.highTotal).toBe(121087);
    expect(cast.confirmed).toBeUndefined();
    expect(lm.goods?.subtotal).toBe(165334);
    expect(lm.confirmed).toBeUndefined();
    expect(br.goods).toBeUndefined();
    expect(br.example?.subtotal).toBeUndefined();
    expect(mk.delivered).toBeGreaterThan(1);
    expect(mk.confirmed?.total).toBe(199925);
    expect(mk.confirmed?.subtotal).toBe(188025);
    expect(mk.confirmed?.fee?.grosze).toBe(11900);
    expect(mk.confirmed?.fixed?.charge?.amount).toBe(47814);
    for (const row of [cast.projected!, lm.goods!, mk.confirmed!, br.example!]) reopen(row);
  });

  it('Aktualizuje listę dla kodu, bez kodu i po wygaśnięciu odczytów', () => {
    const query = { floor: '69448', wall: '18208' };
    const [home] = select(query, bath, city);
    expect(home.confirmed?.total).toBe(192525);
    expect(home.confirmed?.fee?.reason).toBe('area');
    for (const dest of [undefined, expired, { ...national, postcode: '99-999' }]) {
      const [row] = select(query, bath, dest);
      expect(row.goods?.subtotal).toBe(188025);
      expect(row.delivered).toBe(0);
      expect(row.confirmed).toBeUndefined();
    }
    const [larger] = select(query, { ...bath, lengthM: 4.7 }, national);
    expect(larger.count).toBe(1);
    expect(larger.confirmed).toBeUndefined();
    const [noRate] = select({ floor: '5063022738295', wall: '5902627437120' }, bath, expired);
    expect(noRate.projected).toBeUndefined();
  });

  it('Nie przenosi ceny z podłogi na ściany. Uwzględnia dokładnie podaną parę i cofa całość', () => {
    const prices = { 'brico-toronto-60': 55.5, 'brico-marton-gris': 60.5 };
    const [partial] = select({ ...local, prices: { 'brico-marton-gris': 60.5 } }, bath, national);
    expect(partial.priced).toBe(0);
    expect(partial.example?.tiles).toBe(102850);
    const [row] = select({ ...local, prices }, bath, national);
    expect(row.goods?.subtotal).toBe(169582);
    expect(row.confirmed).toBeUndefined();
    const room = reopen(row.goods!);
    expect(room.priceOverrides).toMatchObject(prices);
    expect(select(local, room, national)[0].goods?.subtotal).toBe(169582);
    expect(select({ ...local, prices: { 'brico-marton-gris': 0 } })).toHaveLength(0);
    expect(select({ ...local, prices: { 'brico-marton-gris': 12.123 } })).toHaveLength(0);
    expect(bath.priceOverrides?.['brico-marton-gris']).toBeUndefined();
  });

  it('Pomija wybrany model po obu stronach wyłącznie w bieżącym wyszukiwaniu', () => {
    const exact = { floor: '5063022738295', wall: '5902627437120' };
    const [set] = select(exact, bath, national);
    const id = set.goods!.fixed!.product.id;
    const skipped = new Set([id]);
    expect(select({ ...exact, skipped }, bath, national)).toHaveLength(0);
    expect(select({ floor: '5902683179576', wall: exact.floor, skipped }, bath, national)).toHaveLength(0);
    const [a] = select(dual, bath, national);
    const [b] = select({ ...dual, skipped: new Set([a.goods!.product.id]) }, bath, national);
    expect(b.count).toBeLessThan(a.count);
    expect(b.goods!.subtotal).toBeGreaterThan(a.goods!.subtotal!);
    expect(b.mismatch).toBe(false);
    expect(select(exact, bath, national)[0].goods?.subtotal).toBe(103200);
  });

  it('Nie miesza sklepów, stron zastosowania ani jednakowych wzorów', () => {
    const code = '5063022738295';
    for (const wall of [code, '96989539', 'coś zupełnie nieznanego'])
      expect(select({ floor: code, wall })).toHaveLength(0);
    expect(select({ floor: '5902627437120', wall: code })).toHaveLength(0);
    const [only] = select({ floor: '82800797', wall: '96989539' });
    expect(only.goods?.fixed?.product.appliesTo).toBe('floor');
    expect(select(local, { ...bath, roomType: 'kuchnia' })).toHaveLength(0);
    expect(select(local, { ...bath, supplyPlans: { adhesive: { owned: true } } })).toHaveLength(0);
    const id = 'tile:store:castorama:' + code;
    const manual = { ...bath, priceOverrides: { [id]: 42 } };
    const [changed] = select({ floor: code, wall: '5902627437120' }, manual, national);
    expect(changed.goods?.fixed?.cost).toBe(16800);
    expect(changed.projected).toBeUndefined();
    expect(select({ floor: code, wall: '5902627437120', prices: { [id]: 1 } })).toHaveLength(0);
  });

  it('Porównuje każdą parę z koszykiem po wyborze podłogi, z pasem płytek i własnym zużyciem kleju', () => {
    const custom: RoomDesign = {
      ...bath,
      wallTileZones: { north: { bottomM: 0.7, topM: 1.55, startM: 0.2, endM: 1.8 } },
      supplyPlans: { adhesive: { kgPerM2: 3.26 } },
    };
    for (const [sku, store, wall] of [
      ['5063022738295', 'castorama', 'biała'],
      ['86273195', 'leroymerlin', 'biała'],
      ['69448', 'merkurymarket', 'biała'],
      ['5901750709920', 'bricomarche', 'Marton'],
    ]) {
      const [fast] = select({ floor: sku, wall }, custom, city);
      expect(fast.mismatch).toBe(false);
      const id = (fast.goods ?? fast.example)!.fixed!.product.id;
      expect(getFinishProduct(id)).toBeDefined();
      const brute = [...patternSearch(custom, wall, city, { materialId: id })].filter(
        (r): r is RoomPattern => !!r
      );
      const ranked = comparePatterns(brute);
      expect([fast.store, fast.count, fast.priced, fast.delivered, fast.estimated]).toEqual([
        store,
        brute.length,
        ranked.priced,
        ranked.complete,
        ranked.projected.length,
      ]);
      expect(fast.goods?.subtotal).toBe(ranked.cheapest?.subtotal);
      expect(fast.confirmed?.total).toBe(ranked.lowest);
      expect(fast.projected?.fee?.cast?.rate?.highTotal).toBe(
        ranked.projected[0]?.fee?.cast?.rate?.highTotal
      );
      const stored = reopen((fast.goods ?? fast.example)!);
      expect(stored.supplyPlans?.adhesive?.kgPerM2).toBe(3.26);
      expect(stored.wallTileZones?.north?.bottomM).toBe(0.7);
    }
  });
});
