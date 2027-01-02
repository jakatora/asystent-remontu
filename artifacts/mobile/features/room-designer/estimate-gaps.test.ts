import { describe, it, expect } from 'vitest';
import type { RoomDesign, DesignerRoomType, RoomGood } from '@/types/room-designer';
import { createRoomDesign } from './factory';
import { ROOM_TYPE_META } from './catalog';
import { getFinishProduct, quantityForFinish } from './finish-catalog';
import { storeFor } from './store-finishes';
import { fillEstimate, gapProducts, gapSurface, parseGapPrice, type GapChoice } from './estimate-gaps';
import { estimateRoomCost } from './room-cost';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { shoppingLinesFromCost } from './cost-export';
import { buildOrders } from './room-orders';
import { sortFinishDelivery } from './finish-delivery';
import { finishAreas } from './surface-measure';
import { isWithdrawn } from './withdrawn-products';

const room = (roomType: DesignerRoomType = 'lazienka') =>
  createRoomDesign({ roomType, withStarterLayout: true });
const surface = (d: RoomDesign, id: string) =>
  gapSurface(d, estimateRoomCost(d).lines.find((l) => l.id === id)!)!;
const floor = 'legacy-podloga-tiles',
  walls = 'legacy-sciany-tiles',
  paint = 'legacy-sciany-paint',
  panels = 'legacy-podloga-oak-panels';
const white = 'finish:store:leroymerlin:82648374';
const sage = 'finish:store:leroymerlin:85061932';
const bathBlack = 'tile:store:castorama:5063022738295';
const deck = 'finish:store:bricomarche:panel-podlogowy-dab-lugano-ac5-8mm';
const two = [
  { lineId: floor, materialId: bathBlack },
  { lineId: paint, materialId: sage },
];
const destination = { postcode: '30-001', now: Date.parse('2027-01-02T09:00:00Z') };

describe('Uzupełnianie wyceny', () => {
  it.each(Object.keys(ROOM_TYPE_META) as DesignerRoomType[])(
    'rozlicza obie powierzchnie i zapisuje wybór dla typu %s',
    (type) => {
      const d = room(type);
      const old = serializeDesign(d);
      const start = estimateRoomCost(d);
      expect(start.missingCount).toBe(2);
      const choices = start.lines
        .filter((l) => l.missing)
        .map((line) => {
          const s = gapSurface(d, line)!;
          expect(s.area).toBeGreaterThan(0);
          const p = gapProducts(
            d,
            s,
            '',
            undefined,
            s.side === 'floor' ? (d.floorFinish === 'tiles' ? 'tiles' : 'oak-panels') : undefined
          )[0];
          expect(p.product.sourceUrl).toMatch(/^https:/);
          expect(p.qty.packages).toBe(Math.ceil(p.qty.packDemand - 1e-9));
          return { lineId: line.id, materialId: p.product.id };
        });
      const result = fillEstimate(d, choices)!;
      expect(serializeDesign(d)).toBe(old);
      expect(result.cost.missingCount).toBe(0);
      expect(result.changes).toHaveLength(2);
      expect(fillEstimate(d, [...choices].reverse())?.cost.totalPLN).toBe(result.cost.totalPLN);
      const restored = parseDesign(serializeDesign(result.design))!;
      expect(estimateRoomCost(restored).totalPLN).toBe(result.cost.totalPLN);
      const goods = shoppingLinesFromCost(restored);
      const cart = buildOrders(
        [restored],
        { postcode: '30-001', shareTools: false, pickup: false },
        [],
        [],
        destination.now
      );
      expect(cart.missing).toBe(0);
      for (const { product, line } of result.changes) {
        expect(product?.id).toBe(line.editableKey);
        expect(goods.filter((g) => g.notes.includes(product!.sourceUrl))).toHaveLength(1);
        expect(cart.lines.find((l) => l.url === product!.sourceUrl)).toMatchObject({
          quantity: line.quantity,
          amount: Math.round(line.totalPLN * 100),
        });
      }
    }
  );
  it('zachowuje koszty zmian pochodnych i oddziela robociznę od koszyka', () => {
    const base = { ...room('pokoj'), includeLabor: true };
    const picks = [
      { lineId: panels, materialId: deck },
      { lineId: paint, materialId: white },
    ];
    const result = fillEstimate(base, picks)!;
    const goods = result.changes.reduce((a, c) => a + c.line.totalPLN, 0);
    const extra = result.related.reduce((a, c) => a + c.delta, 0);
    expect(result.related.some((c) => c.delta > 0)).toBe(true);
    expect(estimateRoomCost(base).totalPLN + extra + goods).toBeCloseTo(result.cost.totalPLN, 2);
    expect(result.cost.laborTotalPLN).toBeGreaterThan(0);
    expect(shoppingLinesFromCost(result.design).reduce((a, c) => a + c.estimatedPrice, 0)).toBeCloseTo(
      result.cost.materialsTotalPLN,
      2
    );
  });
  it('filtruje polską frazę i sprzedawcę, sortuje po opakowaniach, brak wysyłki nie jest zerem', () => {
    const d = room();
    const s = surface(d, floor);
    const all = gapProducts(d, s, 'czarna płytka');
    expect(all.some((o) => o.product.id === bathBlack)).toBe(true);
    expect(all.length).toBeGreaterThan(10);
    expect(
      all.every(
        (o, i) =>
          o.product.floorFinish === 'tiles' &&
          !isWithdrawn(o.product.sourceUrl) &&
          o.product.packagePricePLN &&
          (!i || all[i - 1].additionalPLN <= o.additionalPLN)
      )
    ).toBe(true);
    const store = gapProducts(d, s, 'czarna płytka', 'merkurymarket');
    expect(store.every((o) => storeFor(o.product.sourceUrl) === 'merkurymarket')).toBe(true);
    const delivered = sortFinishDelivery(store, destination);
    expect(delivered.complete).toBeGreaterThan(0);
    const best = delivered.listing[0];
    const fee = delivered.fees.get(best.product.id)!;
    expect(fee.total).toBe(Math.round(best.qty.totalPLN! * 100) + fee.delivery.grosze!);
    const noFee = sortFinishDelivery(store, { ...destination, postcode: 'bad' });
    expect(noFee.complete).toBe(0);
    expect(noFee.fees.get(best.product.id)!.total).toBeUndefined();
    expect(gapProducts(d, s, 'xyzzy321brak')).toHaveLength(0);
  });
  it('nie podpowiada zwykłych farb i paneli do łazienki', () => {
    const d = room();
    const rows = gapProducts(d, surface(d, paint), '');
    expect(rows.every((o) => o.product.dryOnly === false)).toBe(true);
    expect(rows.some((o) => o.product.id === sage)).toBe(true);
    for (const materialId of [white, 'magnat-grey-2-5l', deck, bathBlack, 'missing'])
      expect(fillEstimate(d, [{ lineId: paint, materialId }])).toBeUndefined();
    expect(fillEstimate(d, [{ lineId: floor, materialId: deck }])).toBeUndefined();
    expect(gapProducts(d, surface(d, floor), '', undefined, 'oak-panels')).toHaveLength(0);
  });
  it('odrzuca nieaktualne decyzje i przywraca oba produkty jednym cofnięciem', () => {
    const d = room(),
      before = createEditorState(d);
    const action = { type: 'fillEstimate' as const, base: d, choices: two };
    const applied = reduceEditor(before, action);
    expect(currentDesign(applied)).toMatchObject({ floorMaterialId: bathBlack, wallMaterialId: sage });
    expect(reduceEditor(applied, action)).toBe(applied);
    expect(reduceEditor(before, { ...action, choices: [] })).toBe(before);
    expect(reduceEditor(before, { ...action, choices: [two[0], two[0]] })).toBe(before);
    const undone = reduceEditor(applied, { type: 'undo' });
    // Undo and redo intentionally bump the persistence timestamp.
    expect(currentDesign(undone)).toEqual({ ...d, updatedAt: expect.any(String) });
    expect(currentDesign(reduceEditor(undone, { type: 'redo' }))).toEqual({
      ...currentDesign(applied),
      updatedAt: expect.any(String),
    });
  });
  it('nie nadpisuje pozycji z ceną, własnego produktu ani zakupionego towaru', () => {
    const d = room();
    const known = estimateRoomCost(d).lines.find((l) => l.totalPLN > 0)!;
    const product = getFinishProduct(bathBlack)!;
    const goods: RoomGood[] = [
      {
        id: 'store:castorama:5063022738295',
        name: product.namePl,
        unit: 'opak.',
        quantity: 2,
        url: product.sourceUrl,
        kind: 'material',
      },
    ];
    expect(fillEstimate(d, [{ lineId: known.id, pricePLN: 0 }])).toBeUndefined();
    expect(fillEstimate({ ...d, goods }, two)).toBeUndefined();
    expect(fillEstimate({ ...d, ownedItemIds: [bathBlack] }, two)).toBeUndefined();
    expect(fillEstimate({ ...d, floorMaterialId: 'sku-removed' }, two)).toBeUndefined();
    const retired = {
      ...goods[0],
      url: 'https://www.merkurymarket.pl/produkt/zlew-danton-750x420-bateria,31497.html',
    };
    const byHand = { lineId: retired.id, pricePLN: 35 };
    expect(fillEstimate({ ...d, goods: [retired] }, [byHand])).toBeUndefined();
    const valid = fillEstimate({ ...d, goods }, [byHand]);
    expect(valid?.changes[0].line.totalPLN).toBe(70);
  });
  it('nakłada farbę i płytki na różne fragmenty ściany, łączy opakowania podłogi i ścian', () => {
    const d: RoomDesign = { ...room(), wallFinish: 'tiles', wallTileHeightM: 1.2 };
    const tile = gapProducts(d, surface(d, walls), 'czarna płytka').find(
      (o) =>
        o.product.appliesTo === 'both' && o.product.floorFinish === 'tiles' && o.product.look !== 'mozaika'
    )!.product;
    const a = { lineId: floor, materialId: tile.id },
      b = { lineId: walls, materialId: tile.id };
    const first = fillEstimate(d, [a])!;
    const shared = gapProducts(first.design, surface(first.design, walls), '').find(
      (o) => o.product.id === tile.id
    )!;
    expect(shared.shared).toBe(true);
    expect(shared.additionalPLN).toBeCloseTo(shared.qty.totalPLN! - first.changes[0].line.totalPLN);
    for (const choices of [
      [a, b, two[1]],
      [two[1], b, a],
    ]) {
      const preview = fillEstimate(d, choices)!;
      expect(preview.changes).toHaveLength(2);
      expect(preview.cost.missingCount).toBe(0);
      const restored = parseDesign(serializeDesign(preview.design))!;
      expect(restored.wallTileZones?.north).toMatchObject({ paintId: sage, bottomM: 0, topM: 1.2 });
      const lines = estimateRoomCost(restored).lines.filter((l) => l.url === tile.sourceUrl);
      expect(lines).toHaveLength(1);
      expect(lines[0].quantity).toBe(shared.qty.packages);
      expect(restored.wallMaterialId).toBe(tile.id);
    }
  });
  it('zachowuje ścianę akcentową, nie ujednolica różnych kolorów bez decyzji', () => {
    const accent: RoomDesign = {
      ...room('pokoj'),
      wallOverrides: { north: { finish: 'paint', color: '#123456' } },
    };
    expect(surface(accent, paint).blocked).toMatch(/różne kolory/);
    const choice = { lineId: paint, materialId: white };
    expect(fillEstimate(accent, [choice])).toBeUndefined();
    const own = fillEstimate(accent, [{ lineId: paint, pricePLN: 20 }])!;
    expect(own.design.wallOverrides).toEqual(accent.wallOverrides);
    const d = { ...accent, wallMaterialOverrides: { north: 'magnat-grey-2-5l' } };
    const applied = fillEstimate(d, [choice])!;
    expect(applied.design.wallMaterialOverrides).toEqual(d.wallMaterialOverrides);
    expect(applied.design.wallMaterialId).toBe(white);
    expect(applied.design.wallOverrides).toEqual(accent.wallOverrides);
  });
  it('uwzględnia już wycenione puszki na sufit oraz własną cenę', () => {
    const d = { ...room('pokoj'), ceilingPaintId: white, priceOverrides: { [white]: 55 } };
    const s = surface(d, paint);
    const row = gapProducts(d, s, '').find((p) => p.product.id === white)!;
    expect(row).toMatchObject({ manual: true, shared: true });
    const group = finishAreas(d).find((g) => g.product?.id === white)!;
    expect(row.qty.packages).toBe(quantityForFinish(row.product, s.area + group.ceiling!).packages);
    const plan = fillEstimate(d, [{ lineId: paint, materialId: white }])!;
    expect(plan.changes[0].line.totalPLN).toBe(row.qty.packages * 55);
    expect(plan.cost.lines.filter((l) => l.editableKey === white)).toHaveLength(1);
  });
  it('stosuje ręczną stawkę do widocznego obmiaru, zachowuje zero także w koszyku', () => {
    const d = room('pokoj');
    const choices = [
      { lineId: panels, pricePLN: parseGapPrice(' 12,34 ')! },
      { lineId: paint, pricePLN: 0 },
    ];
    const plan = fillEstimate(d, choices)!;
    expect(plan.changes[0].line).toMatchObject({ quantity: 13.38, totalPLN: 165.11 });
    expect(plan.changes[1].line.note).toMatch(/ręcznie/);
    expect(plan.design.floorMaterialId).toBeUndefined();
    const restored = parseDesign(serializeDesign(plan.design))!;
    expect(restored.priceOverrides?.[paint]).toBe(0);
    const cart = buildOrders([restored], { postcode: '', pickup: true, shareTools: false });
    expect(cart.missing).toBe(0);
    expect(cart.lines.find((l) => l.parts[0].lineId === panels)?.amount).toBe(16511);
    expect(cart.lines.find((l) => l.parts[0].lineId === paint)?.amount).toBe(0);
  });
  it('kieruje do własnej ceny, gdy brakuje właściwego wykończenia lub potwierdzenia do łazienki', () => {
    for (const wallFinish of ['slats', 'brick', 'panels', 'architectural-concrete'] as const) {
      const base = { ...room(), wallFinish };
      const lineId = 'legacy-sciany-' + wallFinish;
      const s = surface(base, lineId);
      expect(s.blocked).toMatch(/własną stawkę/);
      expect(gapProducts(base, s, '')).toEqual([]);
      expect(fillEstimate(base, [{ lineId, pricePLN: 25 }])?.cost.missingCount).toBe(1);
    }
  });
  it('odrzuca puste pola, kwoty ujemne, zbyt duże, literówki i ułamki grosza', () => {
    for (const text of ['', ' ', 'NaN', '0,000', '-0,1', '1e3', '1.2,3', '3,', '100000000', '12 34'])
      expect(parseGapPrice(text)).toBeUndefined();
    expect(parseGapPrice('0')).toBe(0);
    expect(parseGapPrice('4.5')).toBe(4.5);
    for (const pricePLN of [-1, NaN, Infinity, 1e8, 1.001]) {
      const pick: GapChoice = { lineId: floor, pricePLN };
      expect(fillEstimate(room(), [pick])).toBeUndefined();
    }
  });
});
