import { describe, it, expect } from 'vitest';
import { OPENING_MODELS } from '@/data/designer-openings';
import { createOpening, createPlacedItem, createRoomDesign } from './factory';
import {
  asOpeningPurchase,
  findOpenings,
  openingKey,
  openingProduct,
  openingFit,
  openingError,
  swingPlan,
  swingConflicts,
  passageConflicts,
  layoutIssues,
  hingesFor,
} from './opening-products';
import { wallNetM2 } from './geometry';
import { buildRoomCostSummary, buildRoomCostHtml, shoppingLinesFromCost } from './cost-export';
import { buildOrders } from './room-orders';
import { estimateRoomCost } from './room-cost';
import { localDepartment, productActions } from './shop-browser';
import { parseDesign, serializeDesign } from './serialize';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseProductLink } from './product-link';
import { buildThreeRoom, disposeObject } from './three-builder';
import type { RoomDesign, RoomOpening } from '@/types/room-designer';

function bath(): RoomDesign {
  return {
    ...createRoomDesign({ roomType: 'lazienka', lengthM: 2.6, widthM: 2.2, heightM: 2.6 }),
    items: [],
  };
}
const wnd = 'store:merkurymarket:108512';
const br = 'store:bricomarche:skrzydlo-wewnetrzne-wanda-kasztan-cosico-pokoj-80-l';
const lm = 'store:leroymerlin:90042090';
const apply = (design: RoomDesign, opening: RoomOpening, create = false) =>
  currentDesign(reduceEditor(createEditorState(design), { type: 'planOpening', opening, create }));
const prices = (d: RoomDesign, key = br) => estimateRoomCost(d).lines.filter((l) => l.id === key);
describe('Opening dimensions and shop models', () => {
  it('exposes actual single-item cards in the same store department, with no synthetic prices', () => {
    const keys = new Set<string>();
    const all = localDepartment().filter((x) => x.group === 'joinery');
    expect(OPENING_MODELS.length).toBeGreaterThan(500);
    expect(new Set(OPENING_MODELS.map((x) => x.store)).size).toBe(4);
    for (const p of OPENING_MODELS) {
      const key = openingKey(p);
      expect(keys.has(key)).toBe(false);
      keys.add(key);
      const ref = parseProductLink(p.sourceUrl);
      expect(ref?.store).toBe(p.store);
      expect(ref?.sku).toBe(p.sku);
      expect(all.some((x) => x.good.id === key && x.good.price === p.value)).toBe(true);
      expect(productActions(asOpeningPurchase(p), 'salon')?.section).toBe(
        p.kind === 'door' ? 'Drzwi' : 'Okna'
      );
      expect(p.heightMm).toBeGreaterThanOrEqual(200);
      expect(p.widthMm).toBeGreaterThanOrEqual(200);
      if (p.value != null) expect(p.value).toBeGreaterThan(0);
      if (p.openingHeight != null) {
        expect(p.openingHeight).toBeGreaterThanOrEqual(p.heightMm);
        expect(p.openingWidth).toBeGreaterThanOrEqual(p.widthMm);
      }
      expect(p.image).toMatch(/^https:\/\//);
      if (p.image && p.store === 'castorama') expect(p.image).toContain('~' + p.sku + '_');
    }
  });
  it('allows Polish searches, direction, GTIN, shop code, SKU and tracked links', () => {
    const choices = findOpenings('door', 'biale drzwi 80 lewe', 'leroymerlin', 'left');
    expect(hingesFor(openingProduct('store:castorama:5900378220084'))).toBe('right');
    expect(hingesFor(openingProduct('store:leroymerlin:94351897'))).toBe('left');
    expect(hingesFor(openingProduct('store:castorama:4042533908145'))).toBeUndefined();
    expect(findOpenings('door', 'drzwi 80 prawe', 'merkurymarket').some((p) => p.name.includes('80P'))).toBe(
      true
    );
    expect(findOpenings('window', 'okna 120 × 100').some((p) => openingKey(p) === wnd)).toBe(true);
    expect(choices.length).toBeGreaterThan(0);
    expect(choices.every((p) => hingesFor(p) === 'left')).toBe(true);
    expect(openingKey(findOpenings('window', '4804824')[0])).toBe(wnd);
    expect(openingKey(findOpenings('door', '5907539310547')[0])).toBe(br);
    expect(openingKey(findOpenings('door', '90042090')[0])).toBe(lm);
    expect(findOpenings('window', openingProduct(br)!.sourceUrl)).toHaveLength(0);
    expect(findOpenings('door', openingProduct(br)!.sourceUrl + '?source=test')).toHaveLength(1);
  });
  it('keeps millimetres, ignores invalid bindings and uses the aperture for measurements', () => {
    const d = bath();
    const o = { ...d.openings[1], shopKey: wnd };
    expect(apply(d, o)).toBe(d);
    const assigned = { ...d, openings: [d.openings[0], o] };
    expect(openingFit(o)).toMatchObject({ problem: true, minimum: true });
    expect(openingFit(o)?.note).toContain('3 cm');
    expect(wallNetM2(assigned, 'north')).toBeCloseTo(5.08);
    const a = apply(assigned, { ...o, offsetM: 0.401, sillM: 0.801, widthM: 1.23, heightM: 1.03 });
    expect(openingFit(a.openings[1])?.problem).toBe(false);
    expect(wallNetM2(a, 'north')).toBeCloseTo(2.6 ** 2 - 1.23 * 1.03, 5);
    expect(parseDesign(serializeDesign(a))?.openings[1]).toMatchObject({
      offsetM: 0.401,
      sillM: 0.801,
      shopKey: wnd,
    });
    const bad = {
      ...d,
      openings: [
        { ...o, shopKey: br },
        { ...o, shopKey: 'https://example.net' },
      ],
    };
    expect(parseDesign(serializeDesign(bad))?.openings.every((x) => !x.shopKey)).toBe(true);
    expect(apply(d, { ...o, shopKey: br })).toBe(d);
  });
  it('rejects invalid numbers and intersecting holes without reducing the requested size', () => {
    const d = bath(),
      w = d.openings[1];
    for (const patch of [
      { widthM: NaN },
      { sillM: -1 },
      { widthM: 4 },
      { offsetM: 0.001 },
      { heightM: 3 },
      { heightM: 1.01, sillM: 2.1 },
    ])
      expect(openingError(d, { ...w, ...patch })).toBeTruthy();
    const clash = { ...w, id: 'second' };
    expect(openingError(d, clash)).toContain('nachodzą');
    expect(apply(d, clash, true)).toBe(d);
    expect(openingError(d, { ...clash, sillM: 0.1, heightM: 0.4 })).toBeUndefined();
  });
  it('uses the inward hinge at the correct end of all four walls and excludes the square outside the arc', () => {
    const d = bath();
    const north: RoomOpening = {
      ...createOpening('door', 'north', 0.5),
      swing: 'in',
      hinges: 'left',
      widthM: 1,
    };
    for (const wall of ['north', 'east', 'south', 'west'] as const) {
      const g = swingPlan(d, { ...north, wall })!;
      expect(g.atStart).toBe(wall === 'north' || wall === 'east');
      expect(swingPlan(d, { ...north, wall, hinges: 'right' })?.atStart).toBe(!g.atStart);
      expect(swingPlan(d, { ...north, wall, swing: 'out' })?.atStart).toBe(!g.atStart);
    }
    const chair = (x: number, y: number) => createPlacedItem('chair', x, y, { widthM: 0.1, depthM: 0.1 });
    const inner = chair(0.9, 0.4),
      room = { ...d, items: [inner, chair(1.42, 0.9), chair(0.3, 0.2), createPlacedItem('rug', 1, 0.5)] };
    expect(swingConflicts(room, north)).toEqual([inner]);
    expect(swingConflicts(room, { ...north, swing: 'out' })).toHaveLength(0);
  });
  it('distinguishes an obstructed entry from the arc, even on an outward door', () => {
    const d = bath();
    const o: RoomOpening = {
      ...createOpening('door', 'north', 0.5),
      swing: 'out',
      hinges: 'left',
      widthM: 1,
    };
    const near = createPlacedItem('chair', 0.7, 0.32, { widthM: 0.1, depthM: 0.1 });
    const far = createPlacedItem('chair', 0.7, 0.78, { widthM: 0.1, depthM: 0.1 });
    const room = { ...d, openings: [o], items: [near, far, createPlacedItem('rug', 1, 0.3)] };
    expect(passageConflicts(room, o)).toEqual([near]);
    expect(layoutIssues(room).filter((x) => x.reason === 'passage')).toEqual([
      { itemId: near.id, reason: 'passage' },
    ]);
    expect(layoutIssues(room).some((x) => x.reason === 'swing')).toBe(false);
    expect(swingConflicts(room, { ...o, swing: 'in' })).toEqual([near, far]);
    expect(buildRoomCostHtml(room)).toContain('Sprawdź przejście');
  });
  it('converts one manual unit at a time and groups by SKU across rooms without double counting', () => {
    const d = bath(),
      p = openingProduct(br)!;
    const prior = { ...asOpeningPurchase(p), quantity: 2, price: 255 };
    const one = apply(
      { ...d, goods: [prior] },
      { ...d.openings[0], shopKey: br, hinges: 'right', swing: 'in' }
    );
    expect(one.openings[0].hinges).toBe('left');
    expect(one.goods?.[0].quantity).toBe(1);
    expect(prices(one)).toMatchObject([{ quantity: 2, unitPricePLN: 255 }]);
    const two = apply(one, { ...createOpening('door', 'west', 0.5), shopKey: br }, true);
    expect(two.goods).toHaveLength(0);
    expect(prices(two)).toMatchObject([{ quantity: 2, totalPLN: 510 }]);
    const lines = buildOrders([two, { ...two, id: 'other', variantGroupId: undefined }], {
      shareTools: false,
      pickup: true,
      postcode: '',
    }).lines;
    expect(lines.find((line) => line.sku === p.sku)?.quantity).toBe(4);
    expect(shoppingLinesFromCost(two).filter((g) => g.name === p.name)).toMatchObject([{ quantity: 2 }]);
    const next = apply(two, { ...two.openings[0], shopKey: lm });
    expect(prices(next)).toMatchObject([{ quantity: 1 }]);
    expect(prices(next, lm)).toMatchObject([{ quantity: 1, unitPricePLN: openingProduct(lm)?.value }]);
  });
  it('supports undo, deletion, a missing price and consistent text, HTML and 3D views', () => {
    const d = bath();
    const p = OPENING_MODELS.find(
      (p) => p.kind === 'door' && p.value == null && p.widthMm <= 900 && p.heightMm <= 2050
    )!;
    const s = reduceEditor(createEditorState(d), {
      type: 'planOpening',
      opening: { ...d.openings[0], shopKey: openingKey(p), swing: 'in' },
      create: false,
    });
    expect(currentDesign(reduceEditor(s, { type: 'undo' })).openings[0].shopKey).toBeUndefined();
    expect(prices(currentDesign(s), openingKey(p))[0].missing).toBe(true);
    expect(
      prices(currentDesign(reduceEditor(s, { type: 'removeOpening', id: d.openings[0].id })), openingKey(p))
    ).toHaveLength(0);
    const a = {
      ...currentDesign(s),
      openings: [currentDesign(s).openings[0], { ...d.openings[1], shopKey: wnd }],
    };
    expect(buildRoomCostSummary(a)).toContain('Minimalny otwór 123 × 103 cm');
    expect(buildRoomCostHtml(a)).toContain('Do minimum sklepu brakuje');
    const scene = buildThreeRoom(a);
    expect(scene.getObjectByName('leaf')).toBeDefined();
    expect(scene.getObjectByName('glazing')).toBeDefined();
    disposeObject(scene);
  });
});
