import { describe, it, expect } from 'vitest';
import {
  activeBathTaps as BATH_TAPS,
  retiredBathTaps,
  checkTapIds,
  shopOnlyTapIds,
} from './reviewed-bath-taps';
import { BATH_TAPS as imported } from '@/data/designer-bath-taps';
import { CAST_TAP_PRICES } from '@/data/designer-cast-tap-prices';
import { isWithdrawn } from './withdrawn-products';
import { productCondition } from './cartons';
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
  it('uses the observed per-piece price only for the matching SKU and marks restricted delivery', () => {
    expect(BATH_TAPS.length + retiredBathTaps.length).toBe(imported.length);
    expect(new Set(CAST_TAP_PRICES.map((t) => t.sku)).size).toBe(CAST_TAP_PRICES.length);
    expect(CAST_TAP_PRICES.length).toBeGreaterThanOrEqual(128);
    const cfg = { postcode: '30-001', pickup: false, shareTools: false };
    for (const t of CAST_TAP_PRICES) {
      const card = bathTap(bathTapId(t))!;
      expect(card.sourceUrl).toBe(t.sourceUrl);
      expect(card.value).toBe(t.value);
      expect(isWithdrawn(t.sourceUrl)).toBe(t.state === 'retired');
      expect(shopOnlyTapIds.includes(t.sku)).toBe(t.state === 'shop');
      expect(checkTapIds.includes(t.sku)).toBe(t.state === 'verify');
      if (t.state === 'retired') continue;
      expect(card.value).toBeGreaterThan(0);
      if(t.image) expect(card.image).toBe(t.image);
      expect(card.image).toContain('~'+t.sku+'_');
      expect(card.fetchedAt).toBe(t.fetchedAt);
      const room = { ...design(), goods: [bathTapPurchase(card)] };
      const basket = buildOrders([room], cfg);
      const order = basket.orders.find((o) => o.lines.some((l) => l.sku === t.sku))!;
      expect(order.lines.find((l) => l.sku === t.sku)?.price).toBe(Math.round(t.value * 100));
      if (t.state === 'verify') expect(order.delivery.reason).toBe('stock');
      if (t.state === 'shop') expect(order.delivery.reason).toBe('stationary');
    }
    expect(productCondition(bathTap('store:castorama:3663602663652')!.sourceUrl)).toContain('dostępność');
    expect(bathTap('store:castorama:5059340725277')!.value).toBe(178);
    expect(bathTap('store:castorama:5059340725147')!.value).toBe(158);
  });
  it('reopens a discontinued mixer without offering it to new customers or promising delivery', () => {
    expect(retiredBathTaps.length).toBeGreaterThan(0);
    const list = localDepartment('castorama');
    for (const t of retiredBathTaps) {
      expect(list.some((x) => x.good.url === t.sourceUrl)).toBe(false);
      expect(findBathTaps(t.target, t.sku, 'castorama')).toHaveLength(0);
      expect(bathTap(bathTapId(t))).toBe(t);
      expect(t.value).toBeUndefined();
    }
    const key = 'store:castorama:5905358211069';
    const old = { key, mount: 'wall', offset: 0, wallCm: 120 } as const;
    const cabin = { ...createPlacedItem('shower', 1, 1), id: 'legacy' };
    const r = design({ ...cabin, bathTap: old });
    const loaded = parseDesign(serializeDesign({ ...r, priceOverrides: { [key]: 100 } }))!;
    expect(loaded.items[0].bathTap).toEqual(old);
    expect(fitBathTap(design(cabin), cabin.id, old)).toBeUndefined();
    expect(fitBathTap(loaded, cabin.id)?.items?.[0].bathTap).toBeUndefined();
    for (const pickup of [false, true]) {
      const cart = buildOrders([loaded], { postcode: '30-001', pickup, shareTools: false });
      expect(cart.orders.some((o) => o.withdrawn)).toBe(true);
      expect(cart.final).toBeUndefined();
    }
  });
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
    expect(bathTap(c.key)?.value).toBe(138);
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
