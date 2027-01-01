import { describe, expect, it } from 'vitest';
import { SHOWER_TRAYS } from '@/data/designer-trays';
import { BATH_MANUAL } from '@/data/designer-bath-manual';
import type { RoomDesign, PlacedItem } from '@/types/room-designer';
import { createRoomDesign, createPlacedItem } from './factory';
import { candidateForCard, matchingCard, browseFixtures } from './store-furniture';
import { FIXTURES } from '@/data/designer-models';
import { PARTIAL_FIXTURES } from '@/data/designer-partial-models';
import { checkFit } from './model-fit';
import { estimateRoomCost } from './room-cost';
import { buildOrders } from './room-orders';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { buildThreeRoom } from './three-builder';
import { serializeDesign, parseDesign } from './serialize';
import { localDepartment, searchLocalGoods } from './shop-browser';
import { parseProductLink } from './product-link';
import {
  availableTrays,
  baseId,
  cabinHeight,
  fitTray,
  liftInput,
  traySize,
  showerNotes,
  trayFit,
  trayProduct,
  trayPurchase,
  showerOutline,
} from './shower-trays';

const key = 'store:castorama:5063022090607',
  tray = trayProduct(key)!;
const select = { type: 'fitTray', id: 'sh', choice: { key, liftCm: 15 } } as const;
function shower(sku = '3663602317166'): PlacedItem {
  const card = [...FIXTURES, ...PARTIAL_FIXTURES].find((t) => t.sku === sku)!;
  return {
    ...createPlacedItem('shower', 1.45, 1.3),
    id: 'sh',
    model: candidateForCard(card).model,
    widthM: card.widthCm! / 100,
    depthM: (card.depthCm ?? 90) / 100,
    heightM: card.heightCm! / 100,
  };
}
const room = (item = shower()): RoomDesign => ({
  ...createRoomDesign({
    roomType: 'lazienka',
    lengthM: 3.2,
    widthM: 2.6,
    heightM: 2.55,
    withStarterLayout: false,
  }),
  items: [item],
  openings: [],
});
describe('Bath fixtures and matching trays', () => {
  it('lets the user buy a real item with disputed dimensions without suggesting a fit', () => {
    const all = new Map(localDepartment().map(({ good }) => [good.id, good]));
    for (const p of BATH_MANUAL) {
      const id = 'store:' + p.store + ':' + p.sku;
      const entry = all.get(id);
      expect(entry?.url).toBe(p.sourceUrl);
      expect(entry?.name).toBe(p.name);
      expect(entry?.price).toBe(p.value);
      expect(trayProduct(id)).toBeUndefined();
      expect(matchingCard(p.sourceUrl)).toBeUndefined();
    }
    expect(searchLocalGoods('1800844').some((p) => p.id === 'store:merkurymarket:181129')).toBe(true);
  });
  it('requires an explicit installed height for conflicting tray specifications and retains it', () => {
    const item = shower('238311'),
      d = room(item);
    const t = trayProduct('store:merkurymarket:129076')!;
    expect(availableTrays(item)).toContain(t);
    expect(t.titleHeightCm).toBe(1.5);
    expect(t.heightCm).toBe(3);
    expect(traySize(t)).toBe('90 × 90\u00a0cm');
    expect(liftInput(t, item)).toBe('');
    expect(trayFit(d, item, t, NaN).problem).toBeTruthy();
    expect(trayFit(d, item, t, 4).problem).toBeTruthy();
    const change = fitTray(d, item.id, { key: baseId(t), liftCm: 1.5 })!;
    const saved = parseDesign(serializeDesign({ ...d, ...change }))!;
    expect(liftInput(t, saved.items[0])).toBe('1,5');
    expect(saved.items[0].heightM).toBeCloseTo(1.915);
  });
  it('searches by article and combines Merkury cabin and matching tray exactly once', () => {
    const item = shower('238311'),
      d = room(item);
    const t = trayProduct('store:merkurymarket:233207')!;
    expect(
      browseFixtures('lazienka', '3101117', 'merkurymarket', 'shower').find((c) => c.sku === '238311')
    ).toBeDefined();
    expect(searchLocalGoods('3101181').some((p) => p.id === baseId(t))).toBe(true);
    expect(liftInput(t, item)).toBe('16');
    const { changed, problem } = trayFit(d, item, t, 16);
    expect(problem).toBeUndefined();
    expect(changed.heightM).toBe(2.06);
    const lines = estimateRoomCost({ ...d, items: [changed] }).lines.filter(
      (l) => l.id === item.id || l.id === baseId(t)
    );
    expect(lines).toHaveLength(2);
    expect(lines.reduce((acc, l) => acc + l.totalPLN, 0)).toBe(1498);
  });
  it('rejects raising the tray over a mixer or lowering the roof below one', () => {
    const item = { ...shower(), bathTap: { key: 'fixture', offset: 0, mount: 'wall', wallCm: 15 } } as const;
    expect(trayFit(room(item), item, tray, 15).problem).toContain('Bateria');
    const raised = {
      ...item,
      showerBase: select.choice,
      heightM: 2.1,
      bathTap: { ...item.bathTap, wallCm: 202 },
    };
    expect(fitTray(room(raised), item.id)).toBeUndefined();
    expect(trayFit(room(raised), raised, tray, 2).problem).toContain('ponad kabiną');
    expect(trayFit(room(raised), raised, tray, 12).problem).toBeUndefined();
  });
  it('shows the same product and price in the model picker and local shopping list', () => {
    const entries = new Map(localDepartment().map(({ good }) => [good.url, good]));
    const all = [...FIXTURES, ...PARTIAL_FIXTURES].filter((t) => t.bath);
    const products = [...all, ...SHOWER_TRAYS];
    expect(new Set(products.map((t) => t.sourceUrl)).size).toBe(products.length);
    for (const source of products) {
      const entry = entries.get(source.sourceUrl);
      expect(entry?.id).toBe('store:' + source.store + ':' + source.sku);
      expect(entry?.name).toBe(source.name);
      expect(entry?.price).toBe(source.value);
      expect(entry?.image).toBe(source.image);
    }
  });
  it('exposes real prices only if available, and makes the same product searchable from the shopping tab', () => {
    expect(SHOWER_TRAYS.length).toBeGreaterThan(130);
    const seen = new Set<string>();
    for (const p of SHOWER_TRAYS) {
      const id = baseId(p);
      expect(seen.has(id)).toBe(false);
      seen.add(id);
      expect(parseProductLink(p.sourceUrl)).toMatchObject({ store: p.store, sku: p.sku });
      if (p.store === 'castorama' && p.image) expect(p.image).toContain('~' + p.sku + '_');
      expect(p.heightCm).toBeGreaterThan(0);
      expect(p.value == null || p.value > 0).toBe(true);
      expect(p.currency).toBe('PLN');
    }
    expect(searchLocalGoods('5063022090607').find((t) => t.id === key)).toMatchObject({
      price: 358,
      image: tray.image,
    });
    const fixtures = [...FIXTURES, ...PARTIAL_FIXTURES].filter((t) => t.bath);
    expect(fixtures.length).toBeGreaterThan(300);
    expect(fixtures.some((t) => t.sku === '5906508403228')).toBe(false); // contradictory kit contents
    for (const p of fixtures) {
      expect(matchingCard(p.sourceUrl)).toBe(p);
      if (p.bath?.walkIn) expect(p.depthCm).toBeNull();
      if (p.bath?.trayIncluded) expect(p.kind).toBe('shower');
    }
    expect(
      browseFixtures('lazienka', 'Beloya 90', 'castorama', 'shower').some((p) => p.sku === '3663602317166')
    ).toBe(true);
  });
  it('excludes wrong shapes and included trays, allows a confirmed recess and rejects collisions', () => {
    const r = room(),
      i = r.items[0];
    const options = availableTrays(i);
    expect(options).toContain(tray);
    expect(options.every((p) => p.widthCm === 90 && p.depthCm === 90 && p.shape === 'square')).toBe(true);
    expect(availableTrays(shower('3663602486763'))).toHaveLength(0);
    expect(availableTrays(shower('3663602440628'))).toHaveLength(0);
    const curved = shower('3663602317623');
    expect(availableTrays(curved).some((t) => t.shape === 'round')).toBe(true);
    expect(showerOutline(curved).length).toBeGreaterThan(10);
    for (const liftCm of [NaN, -0.1, 15.1, Infinity])
      expect(fitTray(r, 'sh', { key, liftCm })).toBeUndefined();
    expect(fitTray(r, 'sh', { key: 'unknown', liftCm: 0 })).toBeUndefined();
    const low = { ...r, heightM: 2 };
    expect(trayFit(low, i, tray, 15).problem).toContain('wysokość');
    expect(trayFit(low, i, tray, 2.5).problem).toBeUndefined();
    const conflict = { ...r, items: [i, { ...createPlacedItem('washer', i.x, i.y), id: 'w' }] };
    expect(fitTray(conflict, 'sh', select.choice)).toBeUndefined();
  });
  it('moves a single unit from shopping, keeps the price, restores in history, reopens and exports one entry', () => {
    const r = { ...room(), goods: [{ ...trayPurchase(tray), price: 317.99 }] };
    const first = createEditorState(r);
    const second = reduceEditor(first, select);
    const undone = currentDesign(reduceEditor(second, { type: 'undo' }));
    expect(undone).toEqual({ ...r, updatedAt: undone.updatedAt });
    const saved = currentDesign(second);
    expect(saved.goods).toHaveLength(0);
    const opened = parseDesign(serializeDesign(saved))!;
    expect(opened.items[0]).toMatchObject({ heightM: 2.1, showerBase: select.choice });
    expect(cabinHeight(opened.items[0])).toBe(1.95);
    expect(showerNotes(opened)[0]).toContain('210 cm');
    const cost = estimateRoomCost(opened).lines.filter((l) => l.id === key);
    expect(cost).toHaveLength(1);
    expect(cost[0]).toMatchObject({ quantity: 1, totalPLN: 317.99 });
    const orders = buildOrders([opened, { ...opened, id: 'second' }], {
      postcode: '',
      shareTools: true,
      pickup: false,
    });
    expect(orders.lines.find((l) => l.name === tray.name)).toMatchObject({ quantity: 2 });
    const root = buildThreeRoom(opened);
    expect(root.getObjectByName('shower-tray-' + tray.sku)).toBeTruthy();
    const again = reduceEditor(second, { ...select, choice: { key, liftCm: 2.5 } });
    expect(currentDesign(again).items[0].heightM).toBe(1.975);
    const removed = currentDesign(reduceEditor(again, { type: 'fitTray', id: 'sh' }));
    expect(removed.items[0].heightM).toBe(1.95);
    expect(estimateRoomCost(removed).lines.find((l) => l.id === key)).toBeUndefined();
    const invalid = { ...saved, items: [{ ...saved.items[0], showerBase: { key, liftCm: 200 } }] };
    expect(parseDesign(serializeDesign(invalid))!.items[0].showerBase).toBeUndefined();
  });
  it('checks the same combined height on reopening, editing and saving a mounted cabin', () => {
    const state = reduceEditor(createEditorState({ ...room(), heightM: 2.1 }), select);
    const r = currentDesign(state);
    const i = r.items[0];
    expect(checkFit(r, i, ['90', '90', '195'])).toMatchObject({ state: 'placed', placed: { heightM: 2.1 } });
    expect(checkFit(r, i, ['90', '90', '196'])).toMatchObject({ state: 'tall' });
    const bind = {
      type: 'bindModel',
      id: 'sh',
      model: i.model!,
      widthM: 0.9,
      depthM: 0.9,
      heightM: 1.96,
    } as const;
    expect(reduceEditor(state, bind)).toBe(state);
    const placed = currentDesign(reduceEditor(state, { ...bind, heightM: 1.95 })).items[0];
    expect(placed.heightM).toBe(2.1);
    expect(placed.showerBase).toEqual(select.choice);
    expect(checkFit(r, i, ['80', '80', '200'])).toMatchObject({
      state: 'placed',
      placed: { heightM: 2, showerBase: undefined },
    });
  });
  it('renders only the chosen screen for an open walk-in and keeps the loaded price when rebinding a different model', () => {
    const screen = shower('3663602440628');
    const root = buildThreeRoom(room(screen));
    expect(root.getObjectByName('walk-in-panel')).toBeTruthy();
    expect(root.getObjectByName('shower-glass-west')).toBeUndefined();
    const first = reduceEditor(createEditorState(room()), select);
    const switched = currentDesign(
      reduceEditor(first, {
        type: 'bindModel',
        id: 'sh',
        model: screen.model!,
        widthM: screen.widthM,
        depthM: screen.depthM,
        heightM: screen.heightM,
      })
    );
    expect(switched.items[0].showerBase).toBeUndefined();
    expect(estimateRoomCost(switched).lines.some((l) => l.id === key)).toBe(false);
  });
});
