import { describe, it, expect } from 'vitest';
import { BATH_TAPS } from '@/data/designer-bath-taps';
import { createPlacedItem, createRoomDesign } from './factory';
import { bathTap, bathTapId, findBathTaps, bathTapPurchase } from './bath-tap-products';
import { tapFit, readBathTap, mixerGeometry, fitBathTap } from './bath-tap-fit';
import { buildRoomCostSummary, buildRoomCostHtml } from './cost-export';
import { buildThreeRoom } from './three-builder';
import { estimateRoomCost } from './room-cost';
import { buildOrders } from './room-orders';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { localDepartment, searchLocalGoods } from './shop-browser';
import { parseProductLink } from './product-link';
import { matchingCard, candidateForCard } from './store-furniture';
import { FIXTURES } from '@/data/designer-models';
import type { PlacedItem, RoomDesign } from '@/types/room-designer';

const key = 'store:castorama:3663602320203',
  deck = bathTap(key)!;
const wall = bathTap('store:castorama:3663602665724')!;
const choice = { key, mount: 'deck', offset: 1 } as const;
const action = { type: 'fitBathTap', id: 'u', choice } as const;
const vanity = (): PlacedItem => ({
  ...createPlacedItem('washbasin', 1.25, 1.4),
  id: 'u',
  widthM: 0.8,
  depthM: 0.46,
  heightM: 0.85,
});
const design = (item: PlacedItem = vanity()): RoomDesign => ({
  ...createRoomDesign({
    roomType: 'lazienka',
    heightM: 2.6,
    lengthM: 3,
    widthM: 3,
    withStarterLayout: false,
  }),
  items: [item],
  openings: [],
});
describe('Bathroom mixers', () => {
  it('exposes the same offer in the department, search, fitting list and manual purchases', () => {
    const products = new Map(localDepartment().map(({ good }) => [good.id, good]));
    expect(BATH_TAPS.length).toBeGreaterThan(350);
    expect(new Set(BATH_TAPS.map(bathTapId)).size).toBe(BATH_TAPS.length);
    for (const p of BATH_TAPS) {
      const id = bathTapId(p);
      expect(parseProductLink(p.sourceUrl)).toMatchObject({ store: p.store, sku: p.sku });
      expect(products.get(id)?.url).toBe(p.sourceUrl);
      expect(products.get(id)?.name).toBe(p.name);
      expect(products.get(id)?.price).toBe(p.value);
      expect(bathTapPurchase(p)).toMatchObject({ unit: 'szt.', quantity: 1, price: p.value });
      if (p.image && p.store === 'castorama') expect(p.image).toContain('~' + p.sku + '_');
      if (p.heightMm && p.spoutMm) expect(p.heightMm).toBeGreaterThanOrEqual(p.spoutMm);
    }
    expect(findBathTaps('washbasin', 'czarna bateria Cavally', 'castorama')).toContain(deck);
    expect(findBathTaps('washbasin', deck.sourceUrl)).toEqual([deck]);
    expect(findBathTaps('shower', deck.sourceUrl)).toEqual([]);
    expect(searchLocalGoods(deck.sku).some((g) => g.id === key)).toBe(true);
    expect(findBathTaps('washbasin', 'kran do umywalki Cavally')).toContain(deck);
    expect(findBathTaps('shower', 'bateria natryskowa Classica', 'bricomarche')).not.toHaveLength(0);
  });
  it('guards mismatched groups, wall axis, ceiling and a raised countertop bowl', () => {
    const item = vanity(),
      r = design(item);
    const c = { key: bathTapId(wall), mount: 'wall', wallCm: 105, offset: 0 } as const;
    expect(tapFit(r, item, wall, c).problem).toBeUndefined();
    expect(tapFit(r, item, wall, { ...c, wallCm: 75 }).problem).toMatch(/krawędzi/);
    expect(tapFit(r, item, wall, { ...c, wallCm: 259 }).problem).toMatch(/sufit/);
    expect(fitBathTap(r, 'u', { ...c, wallCm: NaN })).toBeUndefined();
    expect(fitBathTap(r, 'u', { ...c, mount: 'deck' })).toBeUndefined();
    expect(readBathTap({ ...c, offset: 2 }, item)).toBeUndefined();
    expect(readBathTap(c, { ...item, kind: 'bathtub' })).toBeUndefined();
    const named = FIXTURES.find((t) => t.store === 'merkurymarket' && t.sku === '229047')!;
    expect(matchingCard(named.sourceUrl)).toBe(named);
    const bowl = { ...item, model: candidateForCard(named).model, heightM: 0.18, mountM: 0.67 };
    expect(mixerGeometry(bowl, deck, choice).onWorktop).toBe(true);
    expect(tapFit(design(bowl), bowl, deck, choice).problem).toMatch(/wyższą/);
    const included = { ...item, model: { ...bowl.model, name: 'Szafka z baterią w zestawie' } };
    expect(fitBathTap(design(included), item.id, choice)).toBeUndefined();
  });
  it('prevents a floor tap outside the room and a low shower control under the tray', () => {
    const clip = bathTap('store:castorama:5059340879420')!;
    const tub = { ...createPlacedItem('bathtub', 1.4, 0.4), depthM: 0.8, heightM: 0.55 };
    const move = { key: bathTapId(clip), mount: 'floor', offset: 0 } as const;
    expect(tapFit(design(tub), tub, clip, move).problem).toMatch(/brakuje/);
    expect(tapFit(design(tub), { ...tub, y: 0.8 }, clip, move).problem).toBeUndefined();
    const spray = bathTap('store:bricomarche:bateria-natryskowa-classica-chrom-ferro')!;
    const cabin = {
      ...createPlacedItem('shower', 1, 1),
      heightM: 2.1,
      showerBase: { key: 'store:castorama:5063022090607', liftCm: 15 },
    };
    const spec = { key: bathTapId(spray), mount: 'wall', offset: 0, wallCm: 10 } as const;
    expect(tapFit(design(cabin), cabin, spray, spec).problem).toMatch(/brodzikiem/);
    expect(tapFit(design(cabin), cabin, spray, { ...spec, wallCm: 120 }).problem).toBeUndefined();
  });
  it('stores manual reach, height and price separately from catalog data and checks nonfinite and impossible input', () => {
    const item = vanity(),
      r = design(item);
    const c = { key: bathTapId(wall), mount: 'wall', wallCm: 119, offset: 1, reachMm: 165 } as const;
    expect(wall.reachMm).toBeUndefined();
    expect(fitBathTap(r, 'u', { ...c, reachMm: 800 })).toBeUndefined();
    expect(fitBathTap(r, 'u', { ...c, reachMm: NaN })).toBeUndefined();
    expect(fitBathTap(r, 'u', c, -1)).toBeUndefined();
    expect(fitBathTap(r, 'u', c, 333.777)).toBeUndefined();
    const next = reduceEditor(createEditorState(r), {
      type: 'fitBathTap',
      id: 'u',
      choice: c,
      price: 234.75,
    });
    const loaded = parseDesign(serializeDesign(currentDesign(next)))!;
    expect(loaded.items[0].bathTap).toEqual(c);
    expect(estimateRoomCost(loaded).lines.find((l) => l.id === c.key)).toMatchObject({
      totalPLN: 234.75,
      missing: false,
    });
    expect(buildRoomCostHtml(loaded)).toContain('Własne wymiary');
    expect(bathTap(c.key)?.value).toBeUndefined();
    expect(mixerGeometry(item, wall, c).reach).toBe(0.165);
    const unknown = bathTap('store:merkurymarket:124463')!;
    const preset = {
      key: bathTapId(unknown),
      mount: 'deck',
      heightMm: 120,
      reachMm: 96,
      offset: 0,
      spoutMm: 125,
    } as const;
    expect(tapFit(r, item, unknown, preset).problem).toContain('Wylot');
    expect(tapFit(r, item, unknown, { ...preset, spoutMm: 82 }).problem).toBeUndefined();
    expect(findBathTaps('washbasin', '1200676', 'merkurymarket')).toContain(unknown);
  });
  it('counts exactly one unit per fixture, preserves manual prices, reopens and exports', () => {
    const original = { ...design(), goods: [{ ...bathTapPurchase(deck), quantity: 2, price: 240 }] };
    const first = createEditorState(original);
    const second = reduceEditor(first, action);
    expect(currentDesign(reduceEditor(second, { type: 'undo' })).goods).toEqual(original.goods);
    const r = parseDesign(serializeDesign(currentDesign(second)))!;
    expect(r.goods?.[0].quantity).toBe(1);
    expect(r.items[0].bathTap).toEqual(choice);
    expect(estimateRoomCost(r).lines.filter((t) => t.id === key)).toMatchObject([
      { quantity: 2, totalPLN: 480, category: 'wyposazenie' },
    ]);
    const changed = currentDesign(reduceEditor(second, { ...action, choice: { ...choice, offset: -1 } }));
    expect(changed.goods?.[0].quantity).toBe(1);
    const cost = buildOrders([r, { ...r, id: 'room2' }], { postcode: '', shareTools: true, pickup: false });
    expect(cost.lines.find((t) => t.name === deck.name)).toMatchObject({ quantity: 4 });
    expect(buildRoomCostHtml(r)).toContain('Bateria łazienkowa');
    expect(buildRoomCostSummary(r)).toContain('Po prawej');
    const obj = buildThreeRoom(r);
    expect(obj.getObjectByName('bath-mixer-' + deck.sku)).toBeDefined();
    expect(obj.getObjectByName('basin-faucet')).toBeUndefined();
    const remaining = currentDesign(reduceEditor(second, { type: 'fitBathTap', id: 'u' }));
    expect(estimateRoomCost(remaining).lines.find((l) => l.id === key)?.quantity).toBe(1);
    const corrupt = { ...r, items: [{ ...r.items[0], bathTap: { ...choice, key: 'unknown' } }] };
    expect(parseDesign(serializeDesign(corrupt))?.items[0].bathTap).toBeUndefined();
  });
});
