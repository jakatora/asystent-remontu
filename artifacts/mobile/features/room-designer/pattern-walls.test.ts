import { describe, expect, it } from 'vitest';
import type { RoomDesign } from '@/types/room-designer';
import { createRoomDesign } from './factory';
import { getFinishProduct } from './finish-catalog';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { buildOrders } from './room-orders';
import { TILE_KIT_RATES, TILE_ADHESIVE } from '@/data/designer-tile-adhesive';
import { TILE_RATES } from '@/data/designer-tile-delivery';
import { tileRate, tileCharge, hasSingleTileBasket } from './tile-delivery';
import { patternShop, patternStore, selectedPatternFloor } from './tile-kit-selection';
import {
  patternBudget,
  budgetSummary,
  comparePatterns,
  patternDifference,
  patternSearch,
  previewPattern,
  currentPattern,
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

const floor = getFinishProduct('tile:store:castorama:5063022738295')!;
const wall = getFinishProduct('tile:store:castorama:5902627437120')!;
const blush = getFinishProduct('tile:store:leroymerlin:86273195')!;
const white = getFinishProduct('tile:store:leroymerlin:96989539')!;
const br = getFinishProduct('brico-toronto-60')!;
const gris = getFinishProduct('brico-marton-gris')!;
const wood = getFinishProduct('tile:store:merkurymarket:155950')!;
const vertigo = getFinishProduct('tile:store:merkurymarket:69448')!;
const carmen = getFinishProduct('tile:store:merkurymarket:12586')!;
const pick = (id: string, q = '', pricePLN?: number) =>
  [...patternSearch(bath, q, address, { materialId: id, pricePLN })].filter((r): r is RoomPattern => !!r);
function applied(row: RoomPattern, base: RoomDesign = bath) {
  const start = createEditorState(base);
  const state = reduceEditor(start, row.action);
  expect(state).not.toBe(start);
  const undo = reduceEditor(state, { type: 'undo' });
  expect(currentDesign(undo)).toEqual({ ...base, updatedAt: expect.any(String) });
  const room = currentDesign(reduceEditor(undo, { type: 'redo' }));
  const reopened = parseDesign(serializeDesign(room))!;
  expect(reopened.floorMaterialId).toBe(row.fixed?.product.id ?? row.product.id);
  expect(reopened.wallMaterialId).toBe(row.product.id);
  expect(reopened.items).toEqual(base.items);
  expect(reopened.supplyPlans?.adhesive?.shop).toBe(row.store);
  const recalculated = currentPattern(reopened, address)!;
  expect([
    recalculated.subtotal,
    recalculated.total,
    recalculated.packages,
    recalculated.fixed?.cost,
    recalculated.fixed?.packages,
  ]).toEqual([row.subtotal, row.total, row.packages, row.fixed?.cost, row.fixed?.packages]);
  return reopened;
}
describe('Dobór oddzielnej glazury do konkretnej podłogi', () => {
  it('Przelicza zapas i klej dla obu formatów, razem z różnicą wobec jednego wzoru', () => {
    for (const [a, b, sku, n] of [
      [floor, wall, '5902627437120', 428],
      [blush, white, '96989539', 511],
    ] as const) {
      expect(patternStore(b)).toBeUndefined();
      expect(patternStore(b, 'wall')).toBe(patternStore(a));
      const data = pick(a.id);
      expect(data).toHaveLength(n);
      expect(new Set(data.map((row) => row.product.id)).size).toBe(n);
      expect(
        data.every(
          (row) => row.product !== a && row.fixed?.product === a && row.store === patternStore(b, 'wall')
        )
      ).toBe(true);
      const row = comparePatterns(data).cheapest!;
      expect(row.product).toBe(b);
      expect(pick(a.id, sku).map((x) => x.product)).toEqual([b]);
      expect(pick(a.id, a.tileEan ?? '5063022738295')).toHaveLength(0);
      const ref = previewPattern(bath, a, address)!;
      const expected =
        a === floor
          ? [4, 32040, 16, 47968, 23192, 103200, -64960]
          : [5, 57115, 22, 75724, 32495, 165334, -107044];
      const difference = patternDifference(ref, row)!;
      expect(difference.delivery).toBe(false);
      expect([
        row.fixed!.packages,
        row.fixed!.cost,
        row.packages,
        row.tiles,
        row.pack.cost,
        row.subtotal,
        difference.delta,
      ]).toEqual(expected);
      expect(row.total).toBeUndefined();
      const saved = applied(row);
      const shop = buildOrders(
        [saved],
        { postcode: '00-002', shareTools: false, pickup: false },
        [],
        [],
        now
      ).orders.find((o) => o.store === row.store)!;
      const included = shop.lines.filter((l) =>
        [a.sourceUrl, b.sourceUrl, ...row.pack.choices.map((o) => o.offer.sourceUrl)].includes(l.url!)
      );
      expect(included.length).toBe(row.pack.choices.length + 2);
      expect(included.reduce((t, l) => t + l.amount!, 0)).toBe(row.subtotal);
    }
  }, 20000);

  it('Zachowuje ułożenie i kolor wybranej podłogi, także przy modelu tylko na podłogę', () => {
    for (const [product, panel, n] of [
      [wood, carmen, 485],
      [getFinishProduct('leroy-toronto-60')!, white, 512],
    ] as const) {
      const room: RoomDesign = {
        ...bath,
        floorMaterialId: product.id,
        floorFinish: 'tiles',
        floorTileOffset: '1/2',
        floorColor: '#918263',
      };
      const selected = selectedPatternFloor(room)!;
      expect(selected.product).toBe(product);
      expect(selected.store).toBe(patternStore(panel, 'wall'));
      expect(selectedPatternFloor({ ...room, floorFinish: 'oak-panels' })).toBeUndefined();
      expect(pick(product.id)).toHaveLength(n);
      const option = previewPattern(room, panel, address, undefined, { materialId: product.id })!;
      const chosen = applied(option, room);
      expect(chosen.floorColor).toBe(room.floorColor);
      expect(chosen.floorTileOffset).toBe(room.floorTileOffset);
      if (product.appliesTo === 'floor') {
        expect(previewPattern(room, product, address)).toBeUndefined();
        expect(previewPattern(room, product, address, undefined, { materialId: blush.id })).toBeUndefined();
      }
    }
  }, 20000);

  it('Nie łączy sklepów, dwóch identycznych kodów ani zapisów z różnych chwil', () => {
    for (const f of [wall, blush, floor]) {
      const chosen = f === floor ? floor : wall;
      expect(previewPattern(bath, chosen, address, undefined, { materialId: f.id })).toBeUndefined();
    }
    expect(
      previewPattern(bath, wall, address, undefined, { materialId: floor.id, pricePLN: 1 })
    ).toBeUndefined();
    expect(pick(floor.id, 'Blush')).toHaveLength(0);
    expect(patternShop(bath, wall.id, undefined, { materialId: 'missing' })).toBeUndefined();
    const row = pick(floor.id, 'Tallia')[0]!;
    const changed = createEditorState({ ...bath, widthM: 3 });
    expect(reduceEditor(changed, row.action)).toBe(changed);
    expect(patternDifference(previewPattern(bath, blush, address)!, row)).toBeUndefined();
    expect(patternDifference(previewPattern(bath, floor, city)!, row)).toBeUndefined();
  });

  it('Porównuje kwoty z dostawą tylko gdy obie wyceny są kompletne i aktualne', () => {
    const same = previewPattern(bath, vertigo, address)!;
    const mixed = previewPattern(bath, carmen, address, undefined, { materialId: vertigo.id })!;
    expect(mixed).toMatchObject({
      total: 255815,
      subtotal: 243915,
      packages: 15,
      fixed: { cost: 47814, packages: 5 },
    });
    expect(patternDifference(same, mixed)).toEqual({ delta: -14421, delivery: true });
    const saved = applied(mixed);
    expect(currentPattern(saved, city)?.total).toBe(243915);
    const expired = { ...address, now: Date.parse('2027-02-04') };
    expect(currentPattern(saved, expired)?.total).toBeUndefined();
    expect(
      patternDifference(
        previewPattern(bath, vertigo, expired)!,
        previewPattern(bath, carmen, expired, undefined, { materialId: vertigo.id })!
      )
    ).toEqual({ delta: -14421, delivery: false });
  });

  it('Pozwala zapisać dwa wzory przed uzyskaniem lokalnych cen. Nie dzieli limitu na nierówne opakowania', () => {
    const noPrice = previewPattern(bath, gris, address, undefined, { materialId: br.id })!;
    expect(noPrice.fixed?.cost).toBeUndefined();
    expect(noPrice.packages).toBe(17);
    expect(noPrice.fixed?.packages).toBe(5);
    expect(noPrice.subtotal).toBeUndefined();
    expect(patternBudget(noPrice, 200000)).toEqual({ kind: 'both', value: 161018 });
    expect(patternBudget(noPrice, 39003)?.kind).toBe('insufficient');
    expect(budgetSummary([noPrice], 200000).verify).toHaveLength(1);
    applied(noPrice);
    const justWall = previewPattern(bath, gris, address, 60.5, { materialId: br.id })!;
    expect(patternBudget(justWall, 200000)).toEqual({ kind: 'floor', value: 11633 });
    expect(justWall.subtotal).toBeUndefined();
    expect(applied(justWall).priceOverrides?.[br.id]).toBeUndefined();
    const chosen = { materialId: br.id, pricePLN: 55.5 };
    const justFloor = previewPattern(bath, gris, address, undefined, chosen)!;
    expect(patternBudget(justFloor, 200000)).toEqual({ kind: 'carton', value: 7839 });
    const both = previewPattern(bath, gris, address, 60.5, chosen)!;
    expect(both).toMatchObject({ fixed: { cost: 27750, manual: 55.5 }, manual: 60.5, subtotal: 169582 });
    expect(both.total).toBeUndefined();
    const restored = applied(both);
    expect(restored.priceOverrides).toMatchObject({ [br.id]: 55.5, [gris.id]: 60.5 });
    expect(previewPattern(restored, gris, address, 60.51, chosen)).toBeUndefined();
    expect(previewPattern(restored, gris, address, undefined, chosen)).toBeUndefined();
    expect(previewPattern(restored, gris, address, undefined, { materialId: br.id })?.subtotal).toBe(169582);
    expect(pick(br.id)).toHaveLength(90);
  }, 20000);
  it('Każda karta zweryfikowana przy zakupie z klejem ma źródło bez przenoszenia stawki na samą płytkę', () => {
    expect(TILE_KIT_RATES.length).toBeGreaterThanOrEqual(43);
    for (const t of TILE_KIT_RATES) {
      expect(tileRate(t.sku)).toBe(t);
      expect(TILE_RATES.some((c) => c.sku === t.sku)).toBe(false);
      expect(hasSingleTileBasket(t.sku)).toBe(false);
      expect(TILE_ADHESIVE.some((b) => b.products.some((p) => p.sku === t.sku))).toBe(true);
      expect(tileCharge(t.sourceUrl, t.pack, t.value, t.maxOrder + 1)).toBeUndefined();
    }
    const row = previewPattern(bath, wood, address)!;
    expect(row).toMatchObject({
      packages: 19,
      tiles: 122812,
      subtotal: 154807,
      total: 166707,
      fee: { grosze: 11900 },
    });
    const saved = applied(row);
    expect(row.charge).toMatchObject({ area: 30.78, priceM2: 39.9, amount: 122812 });
    const homme = getFinishProduct('tile:store:merkurymarket:18208')!;
    const alternative = previewPattern(bath, homme, address, undefined, { materialId: wood.id })!;
    expect(alternative).toMatchObject({
      total: 177966,
      subtotal: 166066,
      fee: { grosze: 11900 },
      fixed: { charge: { area: 6.48, amount: 25855 } },
      charge: { area: 24.3, amount: 101817 },
    });
    expect(patternDifference(row, alternative)).toEqual({ delivery: true, delta: 11259 });
    applied(alternative);
    expect(currentPattern(saved, city)?.total).toBe(159307);
    expect(currentPattern({ ...saved, widthM: 4.5 }, address)?.total).toBeUndefined();
    expect(currentPattern(saved, { ...address, now: Date.parse('2027-02-04') })?.total).toBeUndefined();
  });
});
