import { describe, expect, it } from 'vitest';
import type { RoomDesign } from '@/types/room-designer';
import { cartonIssue, inStoreOnly, needsStockCheck } from './cartons';
import { createOpening, createRoomDesign } from './factory';
import { FINISH_CATALOG, getFinishProduct, resolveWallMaterial } from './finish-catalog';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { searchLocalGoods } from './shop-browser';
import { compareTileChange, finishAreas } from './surface-measure';
import { tileRate } from './tile-delivery';
import { tileSizeOf } from './tile-query';
import type { Destination } from './designer-delivery';
import { buildOrders } from './room-orders';
import { estimateRoomCost } from './room-cost';
import { matchingTileCarton, tileSubstitutes } from './tile-substitutes';
import { isWithdrawn } from './withdrawn-products';
import { compareFinishes } from './compare-finishes';

const alvaro = getFinishProduct('tile:store:castorama:5063022022509')!;
const hex = getFinishProduct('tile:store:castorama:5059340765150')!;
const black = getFinishProduct('brico-toronto-60')!;
const room = (product = alvaro): RoomDesign => ({
  ...createRoomDesign({ roomType: 'kuchnia', lengthM: 3.2, widthM: 2.2, withStarterLayout: false }),
  openings: [],
  floorMaterialId: product.id,
  floorFinish: 'tiles',
});

describe('Replacing a discontinued or unpriced tile', () => {
  it('quotes whole packs for the floor, then survives undo, redo and reload', () => {
    const r = room();
    const q = tileSubstitutes(r, alvaro, 'floor', 'all')!;
    expect(q.area).toBeCloseTo(7.04);
    expect(q.choices).toHaveLength(3);
    expect(q.similarTone).toBe(false);
    for (const choice of q.choices) {
      const p = choice.product;
      expect(choice.size).toBe('30x60');
      expect(p.namePl).not.toMatch(/glazura|ścienn/i);
      expect(choice.packages).toBe(Math.ceil((7.04 * (1 + p.wasteRatio)) / p.packageM2 - 1e-9));
      // In checked Merkury Market orders the cashier rounds after multiplying the entire area.
      const rate = tileRate(p.sourceUrl.match(/,(\d+)\.html$/)?.[1]);
      const amount = rate && rate.sourceUrl === p.sourceUrl
        ? Math.round(choice.packages * Math.round(p.packageM2 * 10000) * Math.round(rate.priceM2 * 100) / 10000) / 100
        : choice.packages * p.packagePricePLN!;
      expect(choice.extraCost).toBeCloseTo(amount, 2);
      const next = reduceEditor(createEditorState(r), { type: 'setFloorMaterial', materialId: p.id });
      const undo = reduceEditor(next, { type: 'undo' });
      expect(currentDesign(undo).floorMaterialId).toBe(alvaro.id);
      const saved = parseDesign(serializeDesign(currentDesign(reduceEditor(undo, { type: 'redo' }))))!;
      expect(saved.floorMaterialId).toBe(p.id);
      expect(finishAreas(saved).some((g) => g.product?.id === alvaro.id)).toBe(false);
    }
  });

  it('keeps the similar Toronto name without promising an exact EAN match or suggesting a wood print', () => {
    const r = room(black);
    const options = tileSubstitutes(r, black, 'floor', 'all')!.choices;
    expect(options.find((c) => c.similarName)?.product.id).toBe('leroy-toronto-60');
    expect(options.every((c) => c.product.surface === 'polysk' && c.product.look !== 'drewno')).toBe(true);
    expect(options.every((c) => c.product.sourceUrl !== black.sourceUrl)).toBe(true);
    // The user's price for a matte alternative must not disappear behind gloss matches.
    const matteId = 'tile:store:leroymerlin:82693423';
    const discounted = tileSubstitutes({ ...r, priceOverrides: { [matteId]: 3.24 } }, black, 'floor', 'all')!;
    expect(discounted.choices[0]).toMatchObject({ product: { id: matteId }, unitPrice: 3.24, manual: true });
    expect(discounted.choices.some((c) => c.similarName)).toBe(true);
  });

  it('does not silently swap a hexagon for a different size', () => {
    const r = room(hex);
    expect(tileSubstitutes(r, hex, 'floor', 'all')!.choices).toEqual([]);
    const largerPool = tileSubstitutes(r, hex, 'floor', 'all', true)!;
    expect(largerPool.choices).toHaveLength(3);
    for (const c of largerPool.choices) expect(c.size).not.toBe(largerPool.size);
  });

  it('keeps black bathroom tiles black and quotes the extra packs after merging the floor and wall band', () => {
    const r: RoomDesign = {
      ...room(),
      roomType: 'lazienka',
      wallFinish: 'tiles',
      wallMaterialId: black.id,
      floorMaterialId: 'solace-black-60',
      wallTileZones: { north: { bottomM: 0, topM: 0.1 } },
      priceOverrides: { 'solace-black-60': 12.34 },
    };
    const q = tileSubstitutes(r, black, 'wall', 'north')!;
    expect(q.usedElsewhere).toBe(true);
    expect(q.area).toBeCloseTo(0.32);
    expect(q.similarTone).toBe(true);
    for (const c of q.choices) {
      expect(c.product.dryOnly).not.toBe(true);
      expect(c.product.color).toBe(black.color);
    }
    const first = q.choices[0];
    expect(first).toMatchObject({
      shared: true,
      extraPackages: 0,
      extraCost: 0,
      manual: true,
      unitPrice: 12.34,
      packages: 6,
      total: 74.04,
    });
    const replaced = currentDesign(
      reduceEditor(createEditorState(r), {
        type: 'setWallMaterial',
        materialId: first.product.id,
        wall: 'north',
      })
    );
    expect(resolveWallMaterial(replaced, 'north')?.id).toBe(first.product.id);
    expect(resolveWallMaterial(replaced, 'east')?.id).toBe(black.id);
    expect(finishAreas(replaced).find((g) => g.product?.id === first.product.id)?.wall).toBeCloseTo(q.area);
  });

  it('subtracts the part of the window inside a tiled band and keeps matching manual goods separate', () => {
    const r: RoomDesign = {
      ...room(),
      wallFinish: 'tiles',
      wallMaterialId: alvaro.id,
      openings: [{ ...createOpening('window', 'north', 1), widthM: 1.2, heightM: 1, sillM: 0.9 }],
      wallTileZones: { north: { bottomM: 0.5, topM: 1.3 } },
    };
    const q = tileSubstitutes(r, alvaro, 'wall', 'north')!;
    expect(q.area).toBeCloseTo(3.2 * 0.8 - 1.2 * 0.4);
    expect(q.choices.length).toBeGreaterThan(0);
    const sku = q.choices[0].product.id.split(':').pop()!;
    const good = searchLocalGoods(sku).find((g) => g.url === q.choices[0].product.sourceUrl)!;
    expect(good).toBeTruthy();
    const kept = tileSubstitutes({ ...r, goods: [good] }, alvaro, 'wall', 'north')!;
    expect(kept.choices.some((c) => c.product.sourceUrl === good.url)).toBe(false);
  });

  it('never counts a withdrawn historical price as a saving in either direction', () => {
    const r = { ...room(), priceOverrides: { [alvaro.id]: 50 } };
    expect(compareTileChange(r, 'floor', 'all')).toBeUndefined();
    const other = tileSubstitutes(r, alvaro, 'floor', 'all')!.choices[0].product;
    const compare = compareTileChange({ ...r, floorMaterialId: other.id }, 'floor', 'all')!;
    expect(compare(alvaro)).toBeUndefined();
    const withSamples = { ...r, finishSamples: { floor: [alvaro.id, other.id] } };
    const choices = compareFinishes(withSamples, 'floor', 'all');
    expect(choices.map((c) => c.product.id)).toEqual([other.id]);
    expect(choices[0].delta).toBeUndefined();
    expect(withSamples.finishSamples.floor).toContain(alvaro.id);
  });

  it('finds a priced alternative in each supported use of every current unpriced tile, allowing other sizes only on request', () => {
    let checked = 0;
    for (const original of [
      alvaro,
      hex,
      ...FINISH_CATALOG.filter((p) => tileSizeOf(p) && p.packagePricePLN == null),
    ]) {
      for (const target of ['floor', 'wall'] as const) {
        if (original.appliesTo !== 'both' && original.appliesTo !== target) continue;
        const r: RoomDesign =
          target === 'floor'
            ? room(original)
            : { ...room(), wallFinish: 'tiles', wallMaterialId: original.id };
        const exact = tileSubstitutes(r, original, target, 'all')!;
        const group = exact.choices.length ? exact : tileSubstitutes(r, original, target, 'all', true)!;
        expect(group.choices.length, original.id).toBeGreaterThan(0);
        let last = 0;
        for (const c of group.choices) {
          const p = c.product;
          expect(c.size === exact.size).toBe(group === exact);
          expect(c.extraCost).toBeGreaterThanOrEqual(last);
          last = c.extraCost;
          expect(p.image).toBeTruthy();
          expect(p.look === 'mozaika').toBe(original.look === 'mozaika');
          expect(p.sourceUrl).not.toBe(original.sourceUrl);
          expect(p.priceKind).toBe('zweryfikowana');
          expect(p.packagePricePLN).toBeGreaterThan(0);
          expect(p.appliesTo === 'both' || p.appliesTo === target).toBe(true);
          expect(isWithdrawn(p.sourceUrl) || inStoreOnly(p.sourceUrl) || needsStockCheck(p.sourceUrl)).toBe(
            false
          );
          expect(cartonIssue(p.sourceUrl, r.roomType, target)).toBeFalsy();
        }
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(2);
  });
});

const city = { postcode: '30-001', now: Date.parse('2027-01-02T08:00:00Z') };
const mixed = { ...city, postcode: '30-020' };
const market = 'tile:store:merkurymarket:108329';
const withWalls = (id = 'solace-black-60'): RoomDesign => ({
  ...room(black),
  wallFinish: 'tiles',
  wallMaterialId: id,
  ownedItemIds: ['supply-adhesive', 'supply-grout', 'supply-primer', 'supply-silicone'],
});
const shipping = (r: RoomDesign, to: Destination = city) =>
  tileSubstitutes(r, black, 'floor', 'all', false, to)!.choices;

describe('The same carton and a delivered substitute', () => {
  const brico = (ean: string) =>
    FINISH_CATALOG.find((p) => p.tileEan === ean && p.sourceUrl.includes('bricomarche.pl/'))!;
  const cast = (ean: string) => getFinishProduct('tile:store:castorama:' + ean)!;
  it('shows only mosaic sheets for Floral Stone even without an exact colour and a local delivery tariff', () => {
    const gold = brico('5900199067233');
    const r: RoomDesign = { ...withWalls(gold.id), floorMaterialId: 'solace-black-60' };
    const exact = tileSubstitutes(r, gold, 'wall', 'all', false, city)!;
    expect(exact.choices).toHaveLength(0);
    const alternatives = tileSubstitutes(r, gold, 'wall', 'all', true, city)!;
    expect(alternatives.choices.length).toBeGreaterThan(0);
    expect(alternatives.similarTone).toBe(false);
    for (const c of alternatives.choices) {
      expect(c.product.look).toBe('mozaika');
      expect(c.order?.extra).toBeUndefined();
      expect(c.order?.cart.final).toBeUndefined();
    }
  });

  it('keeps the dated offer in its own store for all five confirmed pack matches', () => {
    for (const ean of ['5901750727344', '5901750723216', '5901771027775', '5901503226292', '5903943500512']) {
      const a = brico(ean);
      const b = cast(ean);
      expect(matchingTileCarton(a, b)).toBe(ean);
      expect(a.packagePricePLN).toBeUndefined();
      const wall = a.appliesTo === 'wall';
      const r: RoomDesign = wall ? { ...room(black), wallFinish: 'tiles', wallMaterialId: a.id } : room(a);
      for (const to of [undefined, city]) {
        const choices = tileSubstitutes(r, a, wall ? 'wall' : 'floor', 'all', false, to)!.choices;
        expect(choices.length).toBeLessThanOrEqual(3);
        const match = choices.find((c) => c.sameEan);
        expect(match).toMatchObject({
          sameEan: ean,
          similarName: false,
          product: { id: b.id },
          unitPrice: b.packagePricePLN,
        });
        expect(choices.every((c) => c.order?.extra == null)).toBe(true);
        expect(a.packagePricePLN).toBeUndefined();
      }
    }
  });

  it('rejects a matching code with a different format, pack, store or unit, and protects wet rooms', () => {
    const sigurd = '5901503230862';
    expect(matchingTileCarton(brico(sigurd), cast(sigurd))).toBeUndefined();
    const a = brico('5901750723216'),
      b = cast('5901750723216');
    for (const item of [
      a,
      { ...b, tileEan: undefined },
      { ...b, soldByPiece: true },
      { ...b, piecesPerPack: 1 },
      { ...b, piecesPerPack: undefined },
      { ...b, packageM2: 1.45 },
    ])
      expect(matchingTileCarton(a, item)).toBeUndefined();
    expect(b.dryOnly).toBe(true);
    const wet = tileSubstitutes({ ...room(a), roomType: 'lazienka' }, a, 'floor', 'all', false, city)!;
    expect(wet.choices.some((c) => c.product.id === b.id || c.sameEan)).toBe(false);
    expect(
      tileSubstitutes(room(black), black, 'floor', 'all')!.choices.find((c) => c.similarName)?.sameEan
    ).toBeUndefined();
    const edited = tileSubstitutes({ ...room(a), priceOverrides: { [b.id]: 123.45 } }, a, 'floor', 'all')!;
    expect(edited.choices.find((c) => c.sameEan)).toMatchObject({ manual: true, unitPrice: 123.45 });
  });

  it('checks more than the three cheapest packs and never ranks an incomplete room', () => {
    const partial = { ...room(black), finishSamples: { floor: ['leroy-toronto-60'] } };
    const saved = serializeDesign(partial);
    const before = tileSubstitutes(partial, black, 'floor', 'all')!.choices;
    expect(before.some((c) => c.product.id === market)).toBe(false);
    const delivered = shipping(partial);
    expect(delivered.some((c) => c.product.id === market)).toBe(true);
    for (const c of delivered) {
      expect(c.order?.shipment?.total).toBe(Math.round(c.total * 100) + 4500);
      expect(c.order?.cart.final).toBeUndefined();
      expect(c.order?.extra).toBeUndefined();
    }
    expect(serializeDesign(partial)).toBe(saved);
  });

  it('sorts by room cost with shared deliveries and restores the exact order after applying and reopening', () => {
    for (const r of [withWalls(), withWalls(market)]) {
      const original = serializeDesign(r);
      const choices = shipping(r);
      expect(choices).toHaveLength(3);
      expect(choices[0].order?.extra).toBe(0);
      expect(choices[2].order!.extra).toBeGreaterThan(0);
      expect(choices[0].shared).toBe(r.wallMaterialId === market);
      expect(choices[1].order?.shipment?.delivery.grosze).toBe(4500);
      for (const c of choices) {
        const changed = currentDesign(
          reduceEditor(createEditorState(r), { type: 'setFloorMaterial', materialId: c.product.id })
        );
        const reopened = parseDesign(serializeDesign(changed))!;
        const order = buildOrders(
          [reopened],
          { postcode: city.postcode, pickup: false, shareTools: false },
          [],
          [],
          city.now
        );
        expect(order.final).toBeGreaterThan(0);
        expect(order.final).toBe(c.order?.cart.final);
        expect(order.shipping).toBe(0);
        expect(c.order!.extra).toBe(order.final! - choices[0].order!.cart.final!);
      }
      expect(serializeDesign(r)).toBe(original);
    }
  });

  it('accounts for a threshold already met by other purchases, even if a separate shipment would cost more', () => {
    const cheapest = 'tile:store:merkurymarket:108334';
    const overrides = Object.fromEntries(
      FINISH_CATALOG.filter(
        (p) =>
          p.sourceUrl.includes('merkurymarket.pl/') && p.color === black.color && tileSizeOf(p) === '60x60'
      ).map((p) => [p.id, 333.34])
    );
    // Use a different format on the walls so these packs cannot also cover the floor.
    const r = {
      ...withWalls('tile:store:merkurymarket:138236'),
      priceOverrides: { ...overrides, [cheapest]: 333.33 },
    };
    const [a, b] = shipping(r);
    expect(a.product.id).toBe(cheapest);
    expect(a.order!.shipment!.total).toBeGreaterThan(b.order!.shipment!.total!);
    expect(a.order!.cart.final).toBeLessThan(b.order!.cart.final!);
    expect(a.order!.cart.shipping).toBe(0);
    expect(b.order!.extra).toBe(6);
  });

  it('requires an unambiguous destination and current tariff, and clears stale savings', () => {
    for (const to of [
      mixed,
      { ...city, postcode: '00-002', now: Date.parse('2027-01-01T10:00:00Z') },
      { ...city, now: Date.parse('2027-02-02T00:00:00Z') },
    ]) {
      const choices = shipping(withWalls(), to);
      expect(choices.every((c) => c.order?.shipment?.total == null && c.order?.extra == null)).toBe(true);
    }
    const nationwide = shipping(withWalls(), { ...city, postcode: '00-002' });
    expect(nationwide[0].order?.shipment?.delivery).toMatchObject({ reason: 'courier', grosze: 11900 });
    for (const c of nationwide) if (c.order?.cart.final == null) expect(c.order?.extra).toBeUndefined();
    expect(shipping(withWalls(), { ...mixed, area: 'małopolskie' })[0].order?.cart.shipping).toBe(9900);
    expect(shipping(withWalls(), { ...mixed, area: 'Kraków' })[0].order?.cart.shipping).toBe(0);
  });

  it('does not count the existing accent twice when applying one tile to all walls', () => {
    const r: RoomDesign = {
      ...withWalls(black.id),
      wallMaterialOverrides: { north: market },
      floorMaterialId: market,
      priceOverrides: { [market]: 12 },
    };
    const group = tileSubstitutes(r, black, 'wall', 'all', false, city)!;
    const c = group.choices.find((c) => c.product.id === market)!;
    expect(group.usedElsewhere).toBe(false);
    const before = estimateRoomCost(r).lines.find((l) => l.editableKey === market)!;
    const next = currentDesign(
      reduceEditor(createEditorState(r), { type: 'setWallMaterial', materialId: market })
    );
    const after = estimateRoomCost(next).lines.find((l) => l.editableKey === market)!;
    expect(c.packages).toBe(after.quantity);
    expect(c.extraPackages).toBe(after.quantity - before.quantity);
    expect(c.extraCost).toBe(after.totalPLN - before.totalPLN);
    expect(c.order?.shipment?.total).toBe(Math.round(after.totalPLN * 100) + 4500);
  });
});
