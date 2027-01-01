import { describe, it, expect } from 'vitest';
import { groutKg, groutOffers } from './grout';
import { estimateSupplies } from './supplies';
import { createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor, type EditorAction } from './reducer';
import { cutPlan, cutDrawing, palette } from './tile-cuts';
import { GROUT, INITIAL_GRID, layoutTiles, readTileGrid } from './tile-layout';
import { createWallTexture } from './textures';
import { buildRoomCostHtml, buildRoomCostSummary, shoppingLinesFromCost } from './cost-export';
import { parseDesign, serializeDesign } from './serialize';
import type { RoomDesign } from '@/types/room-designer';

function bath(lengthM = 2.6, widthM = 2.2): RoomDesign {
  return { ...createRoomDesign({ roomType: 'lazienka', lengthM, widthM, heightM: 2.6 }), items: [] };
}
const floor: EditorAction = { type: 'setFloorMaterial', materialId: 'solace-black-60' };
const north: EditorAction = { type: 'setWallMaterial', wall: 'north', materialId: 'solace-black-60' };
const grid = { ...INITIAL_GRID, centered: true, jointMm: 3, grout: 'graphite' as const };
const apply = (d: RoomDesign, ...a: EditorAction[]) =>
  currentDesign(a.reduce(reduceEditor, createEditorState(d)));

describe('Cut sheets and tile placement', () => {
  it('changes a 2 cm sliver into equal 31 cm edge cuts and highlights their sizes', () => {
    const base = apply(bath(2.42, 2.4), floor);
    const fromEdge = cutPlan(base, 'floor')!;
    expect(fromEdge).toMatchObject({ whole: 16, cut: 4, special: 0, skinny: 4 });
    expect(fromEdge.thinnest).toBeCloseTo(0.02);
    const centered = cutPlan({ ...base, floorTileGrid: { ...INITIAL_GRID, centered: true } }, 'floor')!;
    expect(centered).toMatchObject({ whole: 12, cut: 8, special: 0, skinny: 0 });
    expect(centered.groups).toEqual([{ label: '31 × 60 cm', count: 8 }]);
    expect(centered.net).toBeCloseTo(2.42 * 2.4);
    const drawing = cutDrawing(centered.panels[0], centered.groups[0].label);
    expect(drawing.paths.find((p) => p.fill === palette.highlight)?.d.split('M').length).toBe(9);
  });
  it('keeps thirds on a three-row cycle and takes the joint out of the faces, not the room', () => {
    const r = layoutTiles(1.2, 2.4, 0.6, 0.6, '1/3');
    expect(r.filter((t) => t.x === 0).map((t) => Math.round(t.w * 100))).toEqual([60, 40, 20, 60]);
    const p = cutPlan(
      { ...apply(bath(1.21, 1.21), floor), floorTileGrid: { ...grid, jointMm: 10 } },
      'floor'
    )!;
    expect(p.net).toBeCloseTo(1.21 ** 2, 6);
    expect(p.ceramic).toBeCloseTo(1.44, 6);
    expect(p).toMatchObject({ whole: 4, cut: 0, total: 4 });
  });
  it('covers the net L and north niche including negative world coordinates', () => {
    const d = apply(bath(5, 4), floor, north);
    const l = cutPlan({ ...d, shape: 'l', cutout: { corner: 'se', lengthM: 1, widthM: 1 } }, 'floor')!;
    expect(l.ceramic).toBeCloseTo(19);
    expect(l.special).toBe(0);
    const notched = cutPlan(
      { ...d, shape: 'l', cutout: { corner: 'se', lengthM: 1, widthM: 1.1 } },
      'floor'
    )!;
    expect(notched.ceramic).toBeCloseTo(18.9);
    expect(notched.special).toBe(1);
    const outline = cutDrawing(notched.panels[0]).paths.find((p) => p.fill === palette.special)!;
    expect(outline.d.split('M')).toHaveLength(2); // one polygon without an artificial internal seam
    const niche: RoomDesign = {
      ...d,
      openings: [],
      shape: 'niche',
      niche: { wall: 'north', offsetM: 1, depthM: 0.5, widthM: 0.8 },
    };
    expect(cutPlan(niche, 'floor')?.ceramic).toBeCloseTo(20.4);
    const w = cutPlan(niche, 'north')!;
    expect(w.panels.length).toBeGreaterThan(1);
    expect(w.ceramic).toBeCloseTo(5 * 2.6);
  });
  it('subtracts overlapping openings once and clips the window to the tile band', () => {
    const d = apply(bath(), north, {
      type: 'setWallZone',
      wall: 'north',
      zone: { bottomM: 0.7, topM: 1.5, startM: 0.2, endM: 2.2 },
    });
    const window = d.openings.find((o) => o.wall === 'north')!;
    const p = cutPlan({ ...d, openings: [window, { ...window, id: 'overlap' }] }, 'north')!;
    expect(p.net).toBeCloseTo(0.88);
    expect(p.ceramic).toBeCloseTo(0.88);
    expect(p.panels[0]).toMatchObject({ width: 2, left: 0.2, bottom: 0.7 });
    expect(p.special).toBe(0);
    const across = cutPlan({ ...d, openings: [{ ...window, sillM: 1 }] }, 'north')!;
    expect(across.special).toBe(2);
    expect(across.ceramic).toBeCloseTo(1);
  });
  it('saves exactly one revision, rotates the model and does not change order quantities', () => {
    const d = apply(
      bath(),
      { type: 'setFloorMaterial', materialId: 'tile:store:leroymerlin:79347809' },
      north
    );
    const next = reduceEditor(createEditorState(d), {
      type: 'setTileLayout',
      target: 'floor',
      direction: 'wpoprzek',
      offset: '1/3',
      grid,
    });
    const restored = parseDesign(serializeDesign(currentDesign(next)))!;
    expect(restored.floorTileGrid).toEqual(grid);
    expect(restored.wallTileGrid).toBeUndefined();
    expect(cutPlan(restored, 'floor')).toMatchObject({ width: 1.2, height: 0.6 });
    const tilePurchases = (room: RoomDesign) =>
      shoppingLinesFromCost(room).filter((p) => !p.name.startsWith('Fuga'));
    expect(tilePurchases(restored)).toEqual(tilePurchases(d));
    expect(currentDesign(reduceEditor(next, { type: 'undo' })).floorTileGrid).toBeUndefined();
    expect(buildRoomCostHtml(d)).not.toContain('<section class="tile-sheet">');
    const doc = buildRoomCostHtml({ ...restored, name: '<b>Próba</b>' });
    expect(doc).toContain('&lt;b&gt;Próba&lt;/b&gt;');
    expect(doc.match(/<section class="tile-sheet">/g)?.length).toBe(1);
    expect(doc).toContain('Fuga 3 mm · grafitowa');
    expect(buildRoomCostSummary(restored)).toContain('Układ płytek · Podłoga');
  });
  it('ignores malformed and legacy settings and avoids creating huge arrays', () => {
    for (const raw of [
      null,
      {},
      { ...grid, grout: 'constructor' },
      { ...grid, grout: 'pink' },
      { ...grid, jointMm: -1 },
      { ...grid, jointMm: 1.5 },
      { ...grid, jointMm: 13 },
      { ...grid, depthMm: 0 },
      { ...grid, depthMm: 30.5 },
      { ...grid, depthMm: 7.3 },
    ])
      expect(readTileGrid(raw)).toBeUndefined();
    expect(cutPlan(bath(), 'floor')).toBeUndefined();
    const d = apply(bath(), floor);
    expect(cutPlan({ ...d, lengthM: 100, widthM: 100 }, 'floor')).toMatchObject({ tooDense: true, total: 0 });
    expect(layoutTiles(5, 3, 0.001, 0.001)).toEqual([]);
  });
  it('uses the Atlas consumption example, splits colours and rounds equal shades once', () => {
    const grey = { ...grid, jointMm: 5, depthMm: 7.5, grout: 'grey' as const };
    expect(groutKg(1, 0.6, 0.6, grey)).toBeCloseTo(0.20625, 6);
    const d = { ...apply(bath(), floor, north), floorTileGrid: grid, wallTileGrid: grey };
    const lines = (r: RoomDesign) => estimateSupplies(r).filter((l) => l.id.startsWith('supply-grout'));
    const split = lines(d);
    expect(split.map((l) => l.sourceUrl)).toEqual([
      groutOffers.graphite.sourceUrl,
      groutOffers.grey.sourceUrl,
    ]);
    expect(split.map((l) => l.quantity)).toEqual([1, 1]);
    expect(lines({ ...d, wallTileGrid: grid })).toMatchObject([{ id: 'supply-grout-graphite', quantity: 1 }]);
    expect(lines({ ...d, wallTileGrid: { ...grey, depthMm: 15 } })[1].quantity).toBe(2);
    expect(parseDesign(serializeDesign(d))?.wallTileGrid?.depthMm).toBe(7.5);
    expect(lines({ ...d, wallTileGrid: undefined }).map((l) => l.id)).toEqual([
      'supply-grout-graphite',
      'supply-grout',
    ]);
  });
  it('keeps small grout lines visible in the wall texture and caches by grout colour', () => {
    const spec = {
      tileWM: 0.6,
      tileHM: 0.6,
      look: 'gladka',
      surface: 'mat',
      surfaceWM: 3,
      surfaceHM: 2.6,
      grid: { ...grid, jointMm: 1 },
    };
    const original = createWallTexture('tiles', '#FAFAFA', spec);
    const lighter = createWallTexture('tiles', '#FAFAFA', {
      ...spec,
      grid: { ...spec.grid, grout: 'light' },
    });
    expect(lighter).not.toBe(original);
    const data = original.image.data;
    const c = GROUT.graphite.color
      .slice(1)
      .match(/../g)!
      .map((v) => parseInt(v, 16));
    expect(data.some((v, i) => !(i % 4) && v === c[0] && data[i + 1] === c[1] && data[i + 2] === c[2])).toBe(
      true
    );
  });
});
