import { describe, it, expect } from 'vitest';
import type { RoomDesign } from '@/types/room-designer';
import { activeSinks as SINKS } from './reviewed-sinks';
import { createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { buildRoomCostSummary, buildRoomCostHtml, shoppingLinesFromCost } from './cost-export';
import { estimateRoomCost } from './room-cost';
import { buildOrders } from './room-orders';
import { localDepartment, searchLocalGoods } from './shop-browser';
import { parseProductLink } from './product-link';
import { searchSinks, sinkKey, sinkProduct, sinkPurchase } from './sink-products';
import { newSinkBases, sinkBases, sinkRowOptions, type SinkBase } from './sink-bases';
import {
  fitSink,
  installedSink,
  restoreSink,
  sinkFit,
  sinkNotes,
  sinkSupport,
  sinkWorktops,
} from './sink-layout';
import { buildSinkTops } from './sink-tops';
import { sinkDrawing } from './sink-drawing';
import { buildFurnitureModel } from './furniture-models';
import { installRow, kitchenRows } from './kitchen-rows';
import { modulesFor } from './kitchen-modules';
import { findClearanceIssues } from './geometry';
import { isWithdrawn } from './local-shop';

const room = createRoomDesign({ roomType: 'kuchnia', withStarterLayout: true });
const card = (sku: string) => SINKS.find((c) => c.sku === sku)!;
const ryga = card('95484807'),
  cadit = card('144914'),
  kit = card('43059');
const single = newSinkBases(room).find((b) => b.key === '238042')!;
const set = sinkRowOptions(room).find((b) => b.key.startsWith('set-238042'))!;
const spec = (c = ryga) => ({ shopKey: sinkKey(c), side: 'right' as const, topDepthCm: 60.5 });
function put(base: SinkBase, c = ryga, d = room) {
  return reduceEditor(createEditorState(d), {
    type: 'fitSink',
    id: base.item.id,
    spec: spec(c),
    create: base.create,
  });
}
const reload = (d: RoomDesign) => parseDesign(serializeDesign(d))!;
const config = { shareTools: false, pickup: false, postcode: '' };
const target = (d: RoomDesign) => d.items.find((i) => i.fittedSink)!;
const updated = currentDesign(put(set));

describe('Sink cards across the four stores', () => {
  it('hides the discontinued Danton bundles even if an old remote result has another slug', () => {
    for (const sku of [31497, 31498, 31499]) {
      expect(isWithdrawn('https://www.merkurymarket.pl/produkt/zlew-danton,' + sku + '.html')).toBe(true);
    }
  });
  it('exposes the same photograph, unit and listed price in the sink picker and product department', () => {
    const all = localDepartment(undefined, 'kuchnia');
    expect(new Set(SINKS.map(sinkKey)).size).toBe(SINKS.length);
    for (const p of SINKS) {
      const key = sinkKey(p);
      expect(parseProductLink(p.sourceUrl)).toMatchObject({ store: p.store, sku: p.sku });
      expect(isWithdrawn(p.sourceUrl)).toBe(false);
      expect(p.image).toMatch(/^https:\/\//);
      expect(sinkProduct(key)).toBe(p);
      expect(p.widthCm).toBeGreaterThan(20);
      expect(p.depthCm).toBeGreaterThan(20);
      expect(p.value === undefined || p.value > 0).toBe(true);
      const entry = all.find((g) => g.good.id === key);
      expect(entry?.section).toBe('Zlewy');
      expect(entry?.good.unit).toBe(p.kit ? 'kpl.' : 'szt.');
      expect(entry?.good.price).toBe(p.value);
      expect(entry?.good.image).toBe(p.image);
    }
  });
  it('supports Polish variants, store, colour, footprint, product links and model number', () => {
    for (const shop of ['leroymerlin', 'merkurymarket', 'castorama', 'bricomarche'] as const) {
      expect(searchSinks('czarny zlew', shop).length).toBeGreaterThan(0);
      expect(searchLocalGoods('czarny zlew', shop).some((g) => sinkProduct(g.id))).toBe(true);
    }
    expect(searchSinks('zlewozmywak 58x50 czarny leroy')).toContain(ryga);
    expect(searchSinks(ryga.sourceUrl + '?offer=1')).toEqual([ryga]);
    expect(searchSinks(ryga.sku)).toEqual([ryga]);
    expect(searchSinks(ryga.sourceUrl, 'castorama')).toEqual([]);
    expect(modulesFor('lower', 'pod zlew').some((c) => c.sku === '238042')).toBe(true);
    expect(sinkPurchase(kit)).toMatchObject({ price: 178, unit: 'kpl.' });
  });
  it('keeps absent minimum width and missing prices visible', () => {
    const p = SINKS.find((c) => c.name.includes('KITNOS'))!;
    expect(p.value).toBeUndefined();
    expect(sinkFit(set.room!, set.item, p, 60, 'right').warning).toContain('Brak minimalnej');
    const d = currentDesign(put(set, p));
    expect(estimateRoomCost(d).lines.find((l) => l.id === sinkKey(p))?.missing).toBe(true);
    expect(buildOrders([d], config).lines.find((l) => l.sku === p.sku)?.price == null).toBe(true);
  });
});

describe('Sink and worktop footprint', () => {
  it('guards the cabinet minimum, top depth, mounting style, room and overhang independently', () => {
    const base = single.item;
    const check = (c = ryga, depth = 60) => sinkFit(single.room!, base, c, depth, 'right');
    expect(check(ryga, 48).problem).toContain('2 cm');
    expect(check(ryga, 60.5).valid).toBe(true);
    expect(check(cadit).problem).toContain('20 cm');
    expect(check(card('32561')).problem).toContain('narożnej');
    expect(check(ryga, NaN).valid).toBe(false);
    expect(sinkFit(room, { ...base, widthM: 0.55 }, ryga, 60, 'right').problem).toContain('za wąska o 5');
    expect(sinkFit(room, { ...base, widthM: 0.6 }, kit, 60, 'right').problem).toContain('nakładany');
    expect(sinkFit(room, { ...base, x: 0, y: 0 }, ryga, 60, 'right').problem).toContain('poza pokój');
    expect(sinkFit(room, room.items.find((i) => i.kind === 'fridge')!, ryga, 60, 'right').valid).toBe(false);
  });
  it('only considers flush, level neighbours for a drainer on the selected side', () => {
    const d = currentDesign(put(set, cadit));
    const item = target(d);
    expect(installedSink(d, item)).toMatchObject({ valid: true, extra: 20 });
    expect(sinkSupport(d, item).right.span).toBeCloseTo(0.8);
    const adjacent = d.items.find((i) => i.x > item.x && i.kind === 'kitchen-counter')!;
    for (const fields of [
      { y: adjacent.y + 0.015 },
      { heightM: adjacent.heightM + 0.01 },
      { x: adjacent.x + 0.02 },
    ]) {
      const moved = { ...d, items: d.items.map((i) => (i === adjacent ? { ...i, ...fields } : i)) };
      expect(installedSink(moved, item)?.valid).toBe(false);
      expect(sinkFit(moved, item, cadit, 60, 'left').valid).toBe(true);
      expect(buildRoomCostSummary(moved)).toContain('Brakuje 20 cm');
    }
    const row = kitchenRows(d)[0];
    expect(installRow(d, { ...row, parts: row.parts.slice(0, 2) })).toBeUndefined();
  });
  it('positions a basin on each wall and computes the same slab from either end', () => {
    const d = { ...room, openings: [], items: [] };
    for (const segment of ['seg-0', 'seg-1', 'seg-2', 'seg-3']) {
      const choice = { ...set, create: { ...set.create!, left: '20', segment, edit: [] } };
      const saved = reload(currentDesign(put(choice, cadit, d)));
      const surface = sinkWorktops(saved)[0];
      expect(surface.members).toHaveLength(3);
      expect(surface.surface.widthM).toBeCloseTo(2.4);
      expect(surface.holes[0].x).toBeCloseTo(0.1);
      expect(installedSink(saved, target(saved))?.valid).toBe(true);
    }
  });
  it('draws a round cutout and the right number of bowls in plan and mesh', () => {
    for (const [sku, count] of [
      ['32556', 1],
      ['144923', 2],
      ['140679', 1],
    ] as const) {
      const selected = card(sku);
      const d = currentDesign(put(set, selected));
      const drawing = sinkDrawing(selected, 0.8, 'right');
      expect(sinkWorktops(d)[0].holes[0].round).toBe(sku !== '144923');
      expect(drawing.basins).toHaveLength(count);
      expect(drawing.grooves.length > 0).toBe(!!selected.drainer);
      const root = buildFurnitureModel(target(d), null)!;
      const outlets: number[] = [];
      root.traverse((obj) => {
        if (obj.name === 'basin-outlet') outlets.push(obj.position.x);
      });
      expect(outlets).toHaveLength(count);
      const top = buildSinkTops(d)[0];
      const shape = top.geometry.parameters.shapes;
      expect(!Array.isArray(shape) && shape.holes.length).toBe(1);
      if (!Array.isArray(shape) && sku === '32556') {
        expect(shape.holes[0].getPoints().length).toBeGreaterThan(20);
        expect(drawing.radius).toBeCloseTo(0.255);
      }
      if (sku === '144923') {
        const left = sinkDrawing(selected, 0.8, 'left');
        expect(left.basins[1].x).toBeCloseTo(-drawing.basins[0].x);
        expect(left.grooves[0].x).toBeLessThan(0);
      }
    }
  });
  it('builds a hollow cabinet with drain, an inset top and no automatic cooker', () => {
    const active = target(updated);
    const mesh = buildFurnitureModel(active, null)!;
    expect(mesh.getObjectByName('basin-interior')).toBeDefined();
    expect(mesh.getObjectByName('basin-outlet')).toBeDefined();
    expect(mesh.getObjectByName('counter-hob')).toBeUndefined();
    const top = buildSinkTops(updated);
    expect(top).toHaveLength(1);
    top[0].geometry.computeBoundingBox();
    expect(top[0].geometry.boundingBox?.max.x).toBeCloseTo(1.2);
    expect(top[0].geometry.boundingBox?.max.z).toBeCloseTo(0.3025);
    expect(sinkNotes(updated)[0]).toContain('240 × 60,5 cm');
  });
});

describe('One history step and one purchase', () => {
  it('replaces only an explicit schematic run and retains the sink through reload, undo and redo', () => {
    const state = put(set);
    expect(set.price).toBe(767);
    expect(findClearanceIssues(currentDesign(state))).toHaveLength(0);
    const before = reduceEditor(state, { type: 'undo' });
    expect(currentDesign(before).items).toEqual(room.items);
    const d = reload(currentDesign(reduceEditor(before, { type: 'redo' })));
    expect(target(d).model?.url).toContain('238042');
    expect(sinkBases(d)).toHaveLength(1);
    expect(target(d).fittedSink).toEqual(spec());
    expect(sinkRowOptions(d)).toHaveLength(0);
    expect(buildRoomCostHtml(d)).toContain('Zlewozmywak w zabudowie');
    expect(buildRoomCostSummary(d)).toContain('Ryga PRIMAGRAN');
    expect(restoreSink({ ...spec(), topDepthCm: Infinity })).toBeUndefined();
    expect(restoreSink({ ...spec(), shopKey: 'other' })).toBeUndefined();
    expect(restoreSink({ ...spec(), side: 'centre' })).toBeUndefined();
    const stale = put({ ...set, create: { ...set.create!, edit: [target(d).id] } }, ryga, d);
    expect(currentDesign(stale)).toEqual(d);
    expect(currentDesign(put(single, cadit))).toBe(room);
  });
  it('moves one from an existing list, retains its actual price, then swaps without charging the previous model twice', () => {
    const good = sinkPurchase(ryga);
    const source = { ...room, goods: [{ ...good, quantity: 2 }], priceOverrides: { [good.id]: 530.21 } };
    const d = reload(currentDesign(put(set, ryga, source)));
    expect(d.goods?.[0].quantity).toBe(1);
    expect(estimateRoomCost(d).lines.filter((l) => l.id === good.id)).toMatchObject([
      { quantity: 2, totalPLN: 1060.42 },
    ]);
    expect(shoppingLinesFromCost(d).filter((l) => l.materialId.endsWith(good.id))).toHaveLength(1);
    const id = target(d).id;
    const reposition = fitSink(d, id, { ...spec(), topDepthCm: 62 });
    expect(reposition?.goods?.[0].quantity).toBe(1);
    const swapped = reload({ ...d, ...fitSink(d, id, spec(cadit)) });
    const lines = buildOrders([swapped], config).lines;
    expect(lines.find((l) => l.sku === ryga.sku)).toMatchObject({ quantity: 1, amount: 53021 });
    expect(lines.find((l) => l.sku === cadit.sku)).toMatchObject({ quantity: 1, amount: 109800 });
    const removed = { ...swapped, ...fitSink(swapped, id) };
    expect(sinkNotes(removed)).toHaveLength(0);
    expect(removed.items).toHaveLength(swapped.items.length);
    expect(buildOrders([removed], config).lines.some((l) => l.sku === cadit.sku)).toBe(false);
  });
  it('excludes owned products and consolidates the identical SKU across two kitchens', () => {
    const source = { ...room, goods: [sinkPurchase(ryga)], ownedItemIds: [sinkKey(ryga)] };
    const owned = reload(currentDesign(put(set, ryga, source)));
    expect(shoppingLinesFromCost(owned).some((l) => l.materialId.endsWith(sinkKey(ryga)))).toBe(false);
    const lines = buildOrders([updated, { ...updated, id: 'k2' }], config).lines.filter(
      (l) => l.sku === ryga.sku
    );
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ quantity: 2, amount: 139998 });
  });
});
