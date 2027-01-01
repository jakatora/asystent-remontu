import { describe, it, expect } from 'vitest';
import type { RoomDesign, WallId, WallTileZone } from '@/types/room-designer';
import { createRoomDesign, createOpening } from './factory';
import { createEditorState, currentDesign, reduceEditor, type EditorAction } from './reducer';
import { zoneArea, zoneFits, zoneSettings, wallFaces, readWallZones } from './wall-zones';
import { wallSegments, mainSegment } from './room-shape';
import { WALL_IDS } from './walls';
import { finishAreas, quoteSelection } from './surface-measure';
import { computeRoomAreas, wallNetM2 } from './geometry';
import { estimateRoomCost } from './room-cost';
import { getFinishProduct } from './finish-catalog';
import { buildRoomCostHtml, buildRoomCostSummary, shoppingLinesFromCost } from './cost-export';
import { buildMaterialSuggestions } from './materials-bridge';
import { compareDesign } from './variants';
import { buildThreeRoom, disposeObject } from './three-builder';
import { buildSceneGraph } from './scene3d';
import { parseDesign, serializeDesign } from './serialize';
import { tiledWallProductAreaM2 } from './supplies';
import { buildOrders } from './room-orders';
import { asShopGood, measuredGood } from './local-shop';
import { parseProductLink } from './product-link';

const tile = 'solace-black-60',
  paint = 'magnat-grey-2-5l';
function bath(): RoomDesign {
  return { ...createRoomDesign({ roomType: 'lazienka', lengthM: 2.6, widthM: 2.2, heightM: 2.6 }), items: [] };
}
const apply = (d: RoomDesign, ...actions: EditorAction[]) =>
  currentDesign(actions.reduce(reduceEditor, createEditorState(d)));
const wallTile = (wall?: WallId): EditorAction => ({ type: 'setWallMaterial', wall, materialId: tile });
const band = (wall: WallId | 'all', zone: WallTileZone): EditorAction => ({ type: 'setWallZone', wall, zone });
const fill: EditorAction = { type: 'setZonePaint', wall: 'north', materialId: paint };
const fragment = { bottomM: 0.7, topM: 1.5, startM: 0.2, endM: 2.2 };
const section = () => apply(bath(), wallTile('north'), band('north', fragment), fill);
const used = (d: RoomDesign, id: string) => finishAreas(d).find((g) => g.product?.id === id)!;

describe('Net tile bands, backsplashes and remaining paint', () => {
  it('starts a new bathroom with unpriced tiles and preserves saved and expressly chosen floors', () => {
    const d = bath();
    expect(d.floorFinish).toBe('tiles');
    expect(d.floorMaterialId).toBeUndefined();
    const lines = estimateRoomCost(d).lines;
    expect(lines.find((line) => line.category === 'podloga')?.missing).toBe(true);
    expect(lines.some((line) => line.id.startsWith('supply-underlay') || line.id === 'supply-skirting')).toBe(false);
    const chosen = createRoomDesign({ roomType: 'lazienka', stylePreset: 'scandinavian' });
    expect(chosen.floorFinish).toBe('oak-panels');
    expect(parseDesign(serializeDesign(chosen))?.floorFinish).toBe('oak-panels');
  });
  it('charges only the part of a centered window intersecting both axes', () => {
    const d = section();
    expect(zoneArea(d, 'north').tiles).toBeCloseTo(0.88);
    expect(zoneArea(d, 'north').paint).toBeCloseTo(4.2);
    expect(zoneArea(d, 'north').full).toBeCloseTo(5.08);
    expect(tiledWallProductAreaM2(d)).toBeCloseTo(0.88);
    expect(used(d, paint).wall).toBeCloseTo(4.2);
    expect(used(d, tile).wall).toBeCloseTo(0.88);
    const quote = quoteSelection(d, 'wall', 'north', [getFinishProduct(tile)!], false)[0].qty;
    expect(quote.areaM2).toBe(0.88);
    expect(quote.packages).toBe(1);
    expect(buildRoomCostHtml(d)).toContain('70–150 cm od podłogi');
    expect(buildRoomCostSummary(d)).toContain('20–220 cm od lewej');
    expect(buildMaterialSuggestions(d).find((g) => g.materialId === 'designer-finish-' + paint)?.quantity).toBe(1);
    expect(shoppingLinesFromCost(d).filter((g) => g.name.includes('C29'))).toHaveLength(1);
  });
  it('subtracts unions of overlapping openings and never double counts a door', () => {
    const hole = { ...createOpening('door', 'north', 0.1), widthM: 1.2 };
    const window = { ...createOpening('window', 'north', 1), widthM: 0.5 };
    const d = { ...bath(), openings: [hole, hole, window] };
    // width 2.0 minus 1.1 at the door, then .2 at the window above its sill.
    expect(zoneArea(d, 'north', fragment).tiles).toBeCloseTo(0.9 * 0.8 - 0.2 * 0.6);
    expect(zoneArea(d, 'north', { ...fragment, startM: 0.4, endM: 0.8 }).tiles).toBe(0);
  });
  it('retains the original paint when a wall is partly tiled, combines cans and removes old crops', () => {
    const a = apply(
      bath(),
      { type: 'setWallMaterial', materialId: paint },
      wallTile('north'),
      band('north', fragment)
    );
    const total = computeRoomAreas(a).netWallM2;
    expect(used(a, paint).wall).toBeCloseTo(total - 0.88);
    expect(estimateRoomCost(a).lines.filter((l) => l.editableKey === paint)).toHaveLength(1);
    const b = apply(a, { type: 'setWallMaterial', materialId: paint, wall: 'north' });
    expect(used(b, paint).wall).toBeCloseTo(total);
    expect(b.wallTileZones?.north).toBeUndefined();
    expect(zoneArea(apply(b, wallTile('north')), 'north').tiles).toBeCloseTo(5.08);
  });
  it('treats each side independently, includes old bands, undo, redo and reload', () => {
    const d = apply({ ...bath(), wallTileHeightM: 1.2 }, wallTile());
    let state = reduceEditor(createEditorState(d), band('north', fragment));
    state = reduceEditor(state, fill);
    const saved = parseDesign(serializeDesign(currentDesign(state)))!;
    expect(zoneSettings(saved, 'north')).toMatchObject({ ...fragment, paintId: paint });
    expect(zoneSettings(saved, 'west').topM).toBe(1.2);
    const undo = reduceEditor(state, { type: 'undo' });
    expect(zoneSettings(currentDesign(undo), 'north').paintId).toBeUndefined();
    expect(used(currentDesign(reduceEditor(undo, { type: 'redo' })), paint).wall).toBeCloseTo(4.2);
    const ceiling = apply(saved, band('north', { bottomM: 0 }));
    expect(zoneArea(ceiling, 'north').paint).toBe(0);
    expect(used(ceiling, paint)).toBeUndefined();
    expect(zoneArea(ceiling, 'west').tiles).toBeCloseTo(2.2 * 1.2);
    const all = apply(saved, band('all', { bottomM: 0 }));
    expect(compareDesign(all).paintLiters).toBe(0);
    expect(tiledWallProductAreaM2(all)).toBe(computeRoomAreas(all).netWallM2);
  });
  it('rejects reversed, out-of-bounds, malformed and empty areas without altering a valid design', () => {
    const d = section();
    for (const z of [
      { ...fragment, topM: 0.1 },
      { ...fragment, startM: -1 },
      { ...fragment, endM: 2.7 },
      { ...fragment, startM: 1, endM: 1.5, bottomM: 1.1 },
      { bottomM: NaN },
      { bottomM: 0, topM: 3 },
    ]) {
      expect(apply(d, band('north', z))).toEqual(d);
    }
    expect(apply(d, band('all', fragment))).toEqual(d);
    expect(apply(d, { ...fill, materialId: tile })).toEqual(d);
    expect(
      readWallZones({ north: { bottomM: -1 }, south: { bottomM: 0, startM: 3 }, east: 'a', other: fragment })
    ).toBeUndefined();
    expect(readWallZones({ west: fragment })).toMatchObject({ west: fragment });
  });
  it('preserves intended dimensions through resizing, clips geometry, and restores them on enlargement', () => {
    const d = section();
    const small = apply(d, { type: 'setDimensions', lengthM: 1.8, widthM: 2, heightM: 2 });
    const z = zoneSettings(small, 'north');
    expect(zoneFits(small, 'north', z)).toBe(false);
    expect(buildRoomCostSummary(small)).toContain('przycięty');
    expect(zoneArea(small, 'north').tiles).toBeLessThanOrEqual(1.6 * 0.8 + 1e-8);
    expect(zoneFits(d, 'north', z)).toBe(true);
  });
  it('only uses the main span for custom widths and includes returns in full widths', () => {
    for (const shape of ['l', 'niche'] as const) {
      const base = apply(
        {
          ...bath(),
          lengthM: 5,
          widthM: 4,
          shape,
          openings: [],
          cutout: { corner: 'se', lengthM: 1, widthM: 1 },
          niche: { wall: 'north', offsetM: 1, depthM: 0.5, widthM: 0.8 },
        },
        wallTile()
      );
      for (const w of WALL_IDS) {
        const d = apply(base, band(w, { bottomM: 0.3, topM: 1.3, startM: 0.1, endM: 1.1 }));
        expect(zoneArea(d, w).tiles).toBeCloseTo(1);
        const meshes = wallSegments(d)
          .filter((s) => s.wall === w)
          .flatMap((s) => wallFaces(d, s));
        expect(meshes.filter((f) => !f.outside).reduce((n, f) => n + f.width * f.height, 0)).toBeCloseTo(1);
        expect(meshes.reduce((n, f) => n + f.width * f.height, 0)).toBeCloseTo(wallNetM2(d, w));
        const full = apply(d, band(w, { bottomM: 0, topM: 1 }));
        expect(zoneArea(full, w).tiles).toBeCloseTo(wallNetM2(full, w) / full.heightM);
      }
    }
  });
  it('keeps tile and paint regions consistent in the primary and fallback renderers', () => {
    const d = section();
    const face = wallFaces(d, mainSegment(d, 'north')).find((f) => !f.outside)!;
    expect(face.cx).toBeCloseTo(1.2);
    expect(face.cy).toBeCloseTo(1.1);
    expect(face.width).toBeCloseTo(2);
    expect(face.height).toBeCloseTo(0.8);
    const scene = buildSceneGraph(d);
    const parts = scene.meshes.filter((m) => m.role === 'wall' && m.wall === 'north');
    expect(parts).toHaveLength(5);
    expect(parts[0].color).toBe(getFinishProduct(tile)!.color);
    expect(parts[1].color).toBe(getFinishProduct(paint)!.color);
    const root = buildThreeRoom(d, 'isometric');
    expect(root.getObjectByName('wall-north')?.children).toHaveLength(5);
    expect(root.getObjectByName('glazing')).toBeTruthy();
    expect(root.getObjectByName('leaf')).toBeTruthy();
    disposeObject(root);
  });
  it('shows missing paint, keeps prior price, counts it once and combines two rooms by package', () => {
    const p = getFinishProduct(paint)!;
    const good = asShopGood(parseProductLink(p.sourceUrl)!);
    const d = apply(
      { ...bath(), goods: [good], priceOverrides: { [good.id]: 109 } },
      wallTile(),
      band('north', fragment)
    );
    expect(estimateRoomCost(d).lines.some((l) => l.id === 'legacy-sciany-paint' && l.missing)).toBe(true);
    const picked = apply(d, fill);
    expect(measuredGood(good, picked)).toBe(true);
    expect(picked.goods).toHaveLength(0);
    const orders = buildOrders([picked, { ...picked, id: 'second' }], {
      postcode: '',
      pickup: true,
      shareTools: false,
    });
    const line = orders.lines.find((l) => l.url === p.sourceUrl)!;
    expect(line.quantity).toBe(1);
    expect(line.separate).toBe(2);
    expect(line.amount).toBe(10900);
    expect(line.saving).toBe(10900);
  });
});
