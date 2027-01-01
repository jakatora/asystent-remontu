import { describe, expect, it } from 'vitest';
import { LM_REVIEWED, LM_REVIEW_PARTIAL } from '@/data/designer-lm-reviewed';
import type { RoomDesign, WallId } from '@/types/room-designer';
import { cartonIssue, needsStockCheck, sellerFor } from './cartons';
import { getFinishProduct, filterFinishCatalog } from './finish-catalog';
import { compareTileChange } from './surface-measure';
import { createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor, type EditorAction } from './reducer';
import { estimateRoomCost } from './room-cost';
import { searchLocalGoods } from './shop-browser';
import { isTileTitle } from './search';

const sku = 'tile:store:leroymerlin:';
const apply = (room: RoomDesign, ...actions: EditorAction[]) =>
  currentDesign(actions.reduce((s, a) => reduceEditor(s, a), createEditorState(room)));
const floor = (materialId: string): EditorAction => ({ type: 'setFloorMaterial', materialId });
const wall = (materialId: string, side?: WallId): EditorAction => ({
  type: 'setWallMaterial',
  materialId,
  wall: side,
});
const base = 'solace-black-60';
const alternate = 'galactic-black-60';
const room = () =>
  apply(
    createRoomDesign({ roomType: 'lazienka', lengthM: 3.2, widthM: 2.2 }),
    floor(base),
    wall(base, 'north')
  );
const finishBudget = (r: RoomDesign) =>
  estimateRoomCost(r)
    .lines.filter((l) => l.packDemand && (l.id.startsWith('floor-') || l.id.startsWith('wall-')))
    .reduce((n, l) => n + Math.round(l.totalPLN * 100), 0);
describe('Cost of changing tiles in a room', () => {
  it('ignores a standalone wall quote when the floor shares the last pack', () => {
    const r = room();
    const change = compareTileChange(r, 'wall', 'north')!;
    const selected = getFinishProduct(base)!;
    expect(change(selected)).toMatchObject({
      deltaPLN: 0,
      combinedPacks: 11,
      combinedCostPLN: 1726.56,
      extraPacks: 5,
      shared: true,
    });
    const replacement = getFinishProduct(sku + '94484245')!;
    const q = change(replacement)!;
    expect(q).toMatchObject({ deltaPLN: 3295.2, combinedPacks: 16, shared: true });
    expect(q.deltaPLN).toBe((finishBudget(apply(r, wall(replacement.id, 'north'))) - finishBudget(r)) / 100);
  });
  it('matches the actual editor after pooling existing stock, openings, mixed sides, a band and custom prices', () => {
    const r = apply(
      room(),
      wall(base),
      wall(alternate, 'east'),
      { type: 'setWallZone', wall: 'north', zone: { bottomM: 0.7, topM: 1.5, startM: 0.2, endM: 2.2 } },
      { type: 'setPriceOverride', key: alternate, pricePLN: 105.43 }
    );
    const before = finishBudget(r);
    let count = 0;
    for (const [target, side] of [
      ['wall', 'north'],
      ['wall', 'all'],
      ['floor', 'all'],
      ['wall', 'east'],
    ] as const) {
      const compare = compareTileChange(r, target, side)!;
      const choices = filterFinishCatalog({
        query: 'czarna płytka',
        roomType: r.roomType,
        appliesTo: target,
      });
      for (const p of choices) {
        const q = compare(p);
        if (!q) continue;
        const next = apply(
          r,
          target === 'floor' ? floor(p.id) : wall(p.id, side === 'all' ? undefined : side)
        );
        expect(q.deltaPLN, p.namePl).toBe((finishBudget(next) - before) / 100);
        count++;
      }
    }
    expect(count).toBeGreaterThan(300);
  });
  it('does not count missing prices, already listed goods, or a switch from paint as savings', () => {
    const r = room();
    const p = getFinishProduct(sku + '94484245')!;
    const [good] = searchLocalGoods('94484245');
    expect(compareTileChange({ ...r, goods: [good] }, 'wall', 'north')!(p)).toBeUndefined();
    expect(compareTileChange(r, 'wall', 'north')!({ ...p, packagePricePLN: undefined })).toBeUndefined();
    expect(compareTileChange(r, 'wall', 'north')!({ ...p, dryOnly: true })).toBeUndefined();
    expect(compareTileChange(r, 'floor', 'all')!(p)).toBeUndefined();
    expect(compareTileChange(apply(r, wall('brico-toronto-60', 'north')), 'wall', 'north')).toBeUndefined();
    expect(compareTileChange(createRoomDesign({ roomType: 'salon' }), 'wall', 'all')).toBeUndefined();
  });
});
describe('Leroy ceramic SKU review', () => {
  it('keeps reference-only cards unpriced and uncertain, checks all current sellers and counts', () => {
    const seen = new Set<string>();
    for (const t of [...LM_REVIEWED, ...LM_REVIEW_PARTIAL]) {
      expect(t.sourceUrl.endsWith('-' + t.sku + '.html')).toBe(true);
      expect(seen.has(t.sku)).toBe(false);
      seen.add(t.sku);
      if (t.onlineSeller) expect(sellerFor(t.sourceUrl)).toBe(t.onlineSeller);
      if (t.image) expect(t.image).toMatch(/^https:\/\/media\.adeo\.com\//);
    }
    for (const t of LM_REVIEW_PARTIAL) {
      if (t.referenceOnly) {
        expect(t.value).toBeUndefined();
        expect(t.priceM2).toBeUndefined();
        expect(needsStockCheck(t.sourceUrl)).toBe(true);
      }
      if (t.conflicting || t.usage === 'external') expect(cartonIssue(t.sourceUrl, 'kuchnia')).toBeTruthy();
      if (!t.wet) expect(cartonIssue(t.sourceUrl, 'lazienka')).toBeTruthy();
    }
    expect(seen.size).toBeGreaterThan(200);
  });
  it('matches brand, article, real and nominal sizes and avoids coating products', () => {
    const actual = getFinishProduct(sku + '78157343')!;
    expect(actual).toMatchObject({ formatLabel: '59,8×59,8', packageM2: 1.07, packagePricePLN: 96.19 });
    expect(actual.formatNote).toContain('60×60');
    expect(filterFinishCatalog({ query: 'Cersanit color vibe', appliesTo: 'floor' })).toContain(actual);
    expect(isTileTitle('Podkład wyrównujący na płytki ścienne i blaty robocze 1 l JEGER')).toBe(false);
    expect(isTileTitle('Gres szkliwiony cokół CANDY light grey mat')).toBe(false);
    expect(isTileTitle('Gres szkliwiony stopnica MILTON graphite')).toBe(false);
    expect(searchLocalGoods('76963217')[0]).toMatchObject({ price: undefined, packM2: 0.97 });
    expect(searchLocalGoods('82743063')[0]).toMatchObject({ price: 42.88, unit: 'szt.' });
  });
});
