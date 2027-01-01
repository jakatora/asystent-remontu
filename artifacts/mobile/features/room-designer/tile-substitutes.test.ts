import { describe, expect, it } from 'vitest';
import type { RoomDesign } from '@/types/room-designer';
import { cartonIssue, inStoreOnly, needsStockCheck } from './cartons';
import { createOpening, createRoomDesign } from './factory';
import { FINISH_CATALOG, getFinishProduct, resolveWallMaterial } from './finish-catalog';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { searchLocalGoods } from './shop-browser';
import { compareTileChange, finishAreas } from './surface-measure';
import { tileSizeOf } from './tile-query';
import { tileSubstitutes } from './tile-substitutes';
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
      expect(choice.extraCost).toBeCloseTo(choice.packages * p.packagePricePLN!, 2);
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
