import { describe, it, expect } from 'vitest';
import {
  bedModels,
  bedQuotes,
  bedSides,
  bedParts,
  bedFor,
  partKey,
  partByKey,
  partOffers,
  fillBedding,
  bedPartPrice,
  readBedding,
  bedSizeFits,
  compatible,
  updateBedding,
} from './bed-products';
import { findClearanceIssues, findCollisions } from './geometry';
import { createPlacedItem, createRoomDesign, duplicateDesign } from './factory';
import { candidateForCard, browseFixtures, matchingCard } from './store-furniture';
import { buildFurnitureModel } from './furniture-models';
import { parseProductLink } from './product-link';
import { asShopGood, measuredGood, supplementalHits } from './local-shop';
import { estimateRoomCost } from './room-cost';
import { buildOrders } from './room-orders';
import { serializeDesign, parseDesign } from './serialize';
import { createEditorState, currentDesign, reduceEditor } from './reducer';

const frame = bedModels.get('store:merkurymarket:237969')!;
const complete = bedModels.get('store:merkurymarket:236923')!;
const size = { width: 160, length: 200 };
const mattress = 'store:merkurymarket:134218',
  support = 'store:merkurymarket:111819';
const kit = { ...size, mattress, support };
const room = createRoomDesign({ roomType: 'sypialnia', widthM: 4, lengthM: 5, withStarterLayout: false });
function make(c = frame) {
  return {
    ...createPlacedItem('bed', 2, 2),
    model: candidateForCard(c).model,
    widthM: c.widthCm / 100,
    depthM: c.depthCm / 100,
    heightM: c.heightCm / 100,
  };
}
const bed = make(),
  id = bed.id;
const design = { ...room, items: [bed] };
const settings = { postcode: '', pickup: true, shareTools: false };
describe('Bedroom products', () => {
  it('starts with an accessible entrance and working space around the furniture', () => {
    const initial = createRoomDesign({ roomType: 'sypialnia', withStarterLayout: true });
    expect(initial.items).toHaveLength(4);
    expect(findCollisions(initial.items)).toHaveLength(0);
    expect(findClearanceIssues(initial)).toHaveLength(0);
  });
  it('keeps entered accessory costs in independent copies of a room', () => {
    const key = 'bed-' + id + '-support-' + frame.sku;
    const copy = duplicateDesign({ ...design, priceOverrides: { [key]: 190 } });
    expect(
      estimateRoomCost(copy).lines.find((l) => l.id === 'bed-' + copy.items[0].id + '-support-' + frame.sku)
        ?.totalPLN
    ).toBe(190);
  });
  it('honours the ownership control on outstanding purchases without a second missing line', () => {
    const result = currentDesign(
      reduceEditor(createEditorState(design), {
        type: 'toggleItemOwned',
        id: 'bed-' + id + '-support-' + frame.sku,
      })
    );
    expect(result.items[0].bedding?.support).toBe('owned');
    expect(estimateRoomCost(result).lines.filter((l) => l.id.startsWith('bed-'))).toHaveLength(1);
  });
  it('covers every explicitly missing size and quotes only confirmed complete sets', () => {
    const beds = [...bedModels.values()];
    const quotes = bedQuotes(design, beds);
    for (const product of beds) {
      const quote = quotes.get(product.sourceUrl);
      expect(!!quote).toBe(bedSides.every((k) => product.sleep[k] != null) && product.value != null);
      for (const side of bedSides) {
        if (product.sleep[side] === false)
          expect(partOffers(design, product.sleep, side).length).toBeGreaterThan(0);
      }
    }
    expect(quotes.get(frame.sourceUrl)).toMatchObject({ total: 3217, frame: 2299, extras: 918 });
    expect(quotes.get(complete.sourceUrl)).toMatchObject({ total: complete.value, extras: 0 });
  });
  it('inserts a whole quote and its transferred accessories with one undo step', () => {
    const saved = {
      ...asShopGood(parseProductLink(partByKey(mattress)!.sourceUrl)!),
      quantity: 1,
      price: 200,
    };
    const r = { ...room, items: [], goods: [saved] };
    const quote = bedQuotes(r, [frame]).get(frame.sourceUrl)!;
    const draft = createPlacedItem('bed', 2, 2);
    const cmd = {
      type: 'bindModel' as const,
      draft,
      id: draft.id,
      wall: 'auto' as const,
      model: candidateForCard(frame).model,
      widthM: frame.widthCm / 100,
      depthM: frame.depthCm / 100,
      heightM: frame.heightCm / 100,
      bedding: quote.choice,
    };
    const start = createEditorState(r);
    const result = reduceEditor(start, cmd);
    const plan = currentDesign(result);
    expect(plan.items[0].bedding?.mattress).toBe(mattress);
    expect(plan.goods).toHaveLength(0);
    expect(estimateRoomCost(plan).byCategory.wyposazenie).toBe(quote.total);
    expect(currentDesign(reduceEditor(result, { type: 'undo' })).goods).toEqual([saved]);
    expect(reduceEditor(start, { ...cmd, bedding: { ...quote.choice, width: 80 } })).toBe(start);
  });
  it('uses the exact card, current seller, photo and retail price throughout the local catalogue', () => {
    const keys = new Set();
    for (const p of [...bedModels.values(), ...bedParts.values()]) {
      const ref = parseProductLink(p.sourceUrl)!;
      expect(partKey(ref)).toEqual(partKey(p));
      expect(keys.has(partKey(p))).toBe(false);
      keys.add(partKey(p));
      const g = asShopGood(ref);
      expect(g.price).toEqual(p.value);
      expect(g.image).toBe(p.image);
      if (p.kind === 'bed') {
        expect(bedFor(p.sourceUrl)).toBe(p);
        expect(matchingCard(p.sourceUrl)).toBe(p);
        expect(bedSizeFits(make(p), p.sleep)).toBe(true);
      } else {
        expect(g.unit).toBe('szt.');
        expect(p.width - p.widthCm).toBeGreaterThanOrEqual(0);
        expect(p.length - p.lengthCm).toBeLessThanOrEqual(p.kind === 'support' ? 5 : 0);
      }
    }
    expect(bedModels.size).toBeGreaterThan(200);
    expect(bedParts.size).toBeGreaterThan(290);
  });
  it('searches by sleeping dimensions in Polish but keeps the larger outside footprint', () => {
    for (const q of [
      'łóżko 160 na 200',
      'lozko 160 × 200 cm',
      'łóżka 1600x2000 mm',
      'łóżko 160x200',
      'Łóżko Tao 7357068',
    ]) {
      expect(browseFixtures('sypialnia', q, 'merkurymarket', 'bed').map((c) => c.sku)).toContain(frame.sku);
    }
    expect(browseFixtures('sypialnia', 'łóżko 180x200').map((c) => c.sku)).not.toContain(frame.sku);
    expect(frame.widthCm).toBe(166.6);
    expect(supplementalHits('stelaże 160 na 200').map((c) => c.sku)).toContain('111819');
  });
  it('never pairs a smaller or larger mattress and rejects an incorrect or corrupt accessory ID', () => {
    for (const choice of [
      { ...kit, width: 140 },
      { ...kit, support: mattress },
      { ...kit, mattress: 'store:other:1' },
      { ...kit, support: 0 },
      { ...kit, length: 210 },
    ]) {
      expect(readBedding(bed, choice)).toBeUndefined();
    }
    expect(readBedding({ ...bed, model: undefined, widthM: 1.55 }, kit)).toBeUndefined();
    expect(readBedding({ ...bed, model: undefined }, kit)).toEqual(kit);
    expect(readBedding({ ...bed, kind: 'sofa' }, kit)).toBeUndefined();
    expect(compatible({ width: 140, length: 200 }, partByKey(mattress)!)).toBe(false);
    const compact = [...bedParts.values()].find((c) => c.kind === 'support' && c.width > c.widthCm)!;
    expect(compatible(compact, compact)).toBe(true);
    expect(compatible({ ...compact, width: compact.widthCm }, compact)).toBe(false);
  });
  it('declares missing parts only where excluded and never sells a second included part', () => {
    const outstanding = (i: typeof bed) =>
      estimateRoomCost({ ...room, items: [i] }).lines.filter((l) => l.id.startsWith('bed-'));
    expect(outstanding(bed).filter((l) => l.missing)).toHaveLength(2);
    expect(outstanding(make(complete))).toHaveLength(0);
    expect(readBedding(make(complete), { width: 120, length: 200, support: 'owned' })).toBeUndefined();
    expect(fillBedding(room, complete, { width: 120, length: 200 })).toEqual({ width: 120, length: 200 });
    const unknown = { ...frame, sleep: { ...size, support: true } };
    expect(fillBedding(room, unknown, size)).toEqual(size);
  });
  it('sorts matching options using the user price, retaining owned parts', () => {
    const r = { ...design, priceOverrides: { [mattress]: 89.5 } };
    expect(fillBedding(r, frame, { ...size, support: 'owned' })).toEqual({ ...kit, support: 'owned' });
    expect(partOffers(r, size, 'mattress', '134218', 'merkurymarket').map(partKey)).toEqual([mattress]);
    expect(bedPartPrice(r, partByKey(mattress)!)).toBe(89.5);
    expect(partOffers(r, size, 'mattress', '134218', 'leroymerlin')).toHaveLength(0);
  });
  it('moves one existing purchase, keeps its price on reload, supports undo and prevents accidental resize', () => {
    const g = { ...asShopGood(parseProductLink(partByKey(mattress)!.sourceUrl)!), quantity: 2, price: 551 };
    const before = { ...design, goods: [g] };
    const next = reduceEditor(createEditorState(before), { type: 'setBedding', id, choice: kit });
    const after = currentDesign(next);
    expect(measuredGood(g, after)).toBeTruthy();
    expect(after.goods?.[0].quantity).toBe(1);
    const saved = parseDesign(serializeDesign(after))!;
    expect(saved.items[0].bedding).toEqual(kit);
    expect(estimateRoomCost(saved).lines.find((l) => l.id === mattress)).toMatchObject({
      quantity: 2,
      totalPLN: 1102,
    });
    expect(reduceEditor(next, { type: 'resizeItem', id, widthM: 1, depthM: 2 })).toBe(next);
    const undo = currentDesign(reduceEditor(next, { type: 'undo' }));
    expect(undo.items[0].bedding).toBeUndefined();
    expect(undo.goods).toEqual(before.goods);
    const detached = currentDesign(reduceEditor(next, { type: 'unbindModel', id }));
    expect(detached.items[0].bedding).toBeUndefined();
    expect(updateBedding(before, id, { ...kit, mattress: support })).toBeUndefined();
  });
  it('pools SKU quantities by room, charging actual parts only once and keeping partner shipping separate', () => {
    const r = { ...design, ...updateBedding(design, id, kit) };
    const orders = buildOrders([r, { ...r, id: 'room-2' }], settings);
    const lines = orders.orders.flatMap((o) => o.lines);
    expect(lines.find((l) => l.sku === '134218')).toMatchObject({ quantity: 2, amount: 131800 });
    expect(lines.find((l) => l.sku === '111819')).toMatchObject({ quantity: 2, amount: 55800 });
    const p = partOffers(room, size, 'mattress', '', 'leroymerlin')[0];
    const other = buildOrders(
      [{ ...design, ...updateBedding(design, id, { ...kit, mattress: partKey(p) }) }],
      settings
    );
    expect(other.orders.find((o) => o.seller === p.seller)?.lines.some((l) => l.sku === p.sku)).toBe(true);
    expect(other.orders.find((o) => o.seller === p.seller)?.delivery).toEqual({ reason: 'marketplace' });
  });
  it('shows only installed parts in 3D within the physical footprint', () => {
    expect(buildFurnitureModel(bed, null)?.getObjectByName('mattress')).toBeUndefined();
    const model = buildFurnitureModel({ ...bed, bedding: kit }, null)!;
    expect(model.getObjectByName('mattress')).toBeTruthy();
    expect(model.getObjectByName('slat')).toBeTruthy();
    expect(buildFurnitureModel(make(complete), null)?.getObjectByName('mattress')).toBeTruthy();
  });
});
