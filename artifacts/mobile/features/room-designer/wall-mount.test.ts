import { describe, expect, it } from 'vitest';
import { Box3 } from 'three';
import { createPlacedItem, createRoomDesign } from './factory';
import { collidingIds, findClearanceIssues } from './geometry';
import { layoutIssues } from './opening-products';
import { initialMount, mountLayout, mountAnchors, mountSegments, mountLines } from './wall-mount';
import { itemBaseYM } from './placement';
import { FIXTURES } from '@/data/designer-models';
import { candidateForCard, matchingCard, browseFixtures, sizeLimits } from './store-furniture';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { dimensionFields, checkFit } from './model-fit';
import { parseDesign, serializeDesign } from './serialize';
import { buildRoomCostSummary, buildRoomCostHtml } from './cost-export';
import { buildThreeRoom, disposeObject, updateWallCutaway } from './three-builder';
import { cameraFacingWall, wallsHiddenForCamera } from './camera';
import { defaultNiche } from './room-shape';
import type { RoomDesign } from '@/types/room-designer';

const d = {
  ...createRoomDesign({
    roomType: 'lazienka',
    heightM: 2.6,
    lengthM: 2.6,
    widthM: 2.2,
    withStarterLayout: false,
  }),
  openings: [],
};
const card = FIXTURES.find((c) => c.sku === '3663602941934')!;
const model = candidateForCard(card).model;
const mirror = {
  ...createPlacedItem('mirror', 1.3, 1.1, { widthM: 0.6, heightM: 0.8, depthM: 0.004 }),
  model,
};
const choice = { left: '17,5', bottom: '110', segment: 'seg-0' };
const project = (room: RoomDesign = d, mount = choice) =>
  reduceEditor(createEditorState(room), {
    type: 'bindModel',
    id: mirror.id,
    draft: mirror,
    model,
    widthM: 0.6,
    depthM: 0.004,
    heightM: 0.8,
    mount,
  });
describe('Wall elevation, measured products, placement and storage', () => {
  it('allows the stated depth only on mirrors and uses actual stock dimensions', () => {
    expect(card).toMatchObject({ kind: 'mirror', widthCm: 60, depthCm: 0.4, heightCm: 80, value: 94.98 });
    expect(dimensionFields('mirror', ['60', '0,4', '80'])).toEqual([60, 0.4, 80]);
    expect(dimensionFields('mirror', ['60', '0,09', '80'])[1]).toBeUndefined();
    expect(dimensionFields('wall-cabinet', ['60', '0,4', '80'])[1]).toBeUndefined();
    expect(sizeLimits(['', '0,5', '']).allows(card)).toBe(true);
    expect(sizeLimits(['', '0,3', '']).allows(card)).toBe(false);
    expect(browseFixtures('lazienka', 'lustro Dunnet Castorama')).toContain(card);
    expect(matchingCard(card.sourceUrl)).toBe(card);
  });
  it('restores a 6 mm rug and draws its underside at the finished tile surface', () => {
    const rug = createPlacedItem('rug', 1.3, 1.1, { widthM: 0.8, depthM: 1.5, heightM: 0.006 });
    const room = parseDesign(
      serializeDesign({ ...d, floorFinish: 'tiles', floorMaterialId: 'maldo-anthracite-60', items: [rug] })
    )!;
    expect(room.items[0].heightM).toBe(0.006);
    const root = buildThreeRoom(room);
    const bounds = new Box3().setFromObject(root.getObjectByName('item-' + rug.id)!);
    expect(bounds.min.y).toBeCloseTo(0.017, 5);
    expect(bounds.max.y).toBeCloseTo(0.023, 5);
    disposeObject(root);
  });
  it('maps four front views to the plan, preserving the left margin and thin depth', () => {
    const walls = mountSegments(d);
    const coords = [
      [0.475, 0.002],
      [2.598, 0.475],
      [2.125, 2.198],
      [0.002, 1.725],
    ];
    for (const [i, s] of walls.entries()) {
      const pick = { ...choice, segment: s.id };
      const p = mountLayout(d, mirror, pick)!;
      expect(p.error).toBeUndefined();
      expect(p.placed.x).toBeCloseTo(coords[i][0], 5);
      expect(p.placed.y).toBeCloseTo(coords[i][1], 5);
      expect(initialMount(d, p.placed)).toEqual(pick);
      const room = currentDesign(project(d, pick));
      const camera = cameraFacingWall('isometric', room, s.wall);
      expect(wallsHiddenForCamera(camera.position, room, 'isometric')).not.toContain(s.wall);
      const root = buildThreeRoom(room);
      updateWallCutaway(root, room, camera.position, 'isometric');
      const obj = root.getObjectByName('item-' + mirror.id)!;
      expect(obj.visible).toBe(true);
      const b = new Box3().setFromObject(obj);
      expect(b.min.y).toBeCloseTo(1.1, 4);
      expect(b.max.y).toBeCloseTo(1.9, 4);
      expect([b.min.z, d.lengthM - b.max.x, d.widthM - b.max.z, b.min.x][i]).toBeGreaterThan(0.05);
      expect(i % 2 ? b.max.x - b.min.x : b.max.z - b.min.z).toBeCloseTo(0.004, 5);
      disposeObject(root);
    }
  });
  it('preserves the position without global ambiguity for a niche and an L-shaped wall', () => {
    const tiny = { ...mirror, widthM: 0.28 };
    const rooms: RoomDesign[] = [
      { ...d, shape: 'niche', niche: defaultNiche(d.lengthM) },
      { ...d, shape: 'l', cutout: { corner: 'se', lengthM: 0.9, widthM: 0.8 } },
    ];
    for (const room of rooms) {
      const labels = new Set(mountSegments(room).map((s) => s.name));
      expect(labels.size).toBe(mountSegments(room).length);
      for (const s of mountSegments(room)) {
        const pick = { ...choice, segment: s.id, left: '4' };
        const p = mountLayout(room, tiny, pick)!;
        expect(p.error).toBeUndefined();
        expect(initialMount(room, p.placed)).toEqual(pick);
      }
    }
  });
  it('centres above the basin, validates exact clearance and never silently repositions', () => {
    const basin = createPlacedItem('washbasin', 1.5, 0.25, { widthM: 0.8, depthM: 0.5, heightM: 0.86 });
    const room = { ...d, items: [basin] };
    const a = mountAnchors(room, mirror)[0];
    expect(a.left).toBe('120');
    const pick = { ...choice, segment: a.segment, left: a.left, bottom: '86' };
    expect(mountLayout(room, mirror, pick)?.error).toBeUndefined();
    const low = { ...pick, bottom: '85,9' };
    expect(mountLayout(room, mirror, low)?.error).toContain(basin.name);
    expect(currentDesign(project(room, low))).toBe(room);
    expect(checkFit(room, mirror, ['60', '0,4', '80'], 'auto', undefined, undefined, low).state).toBe(
      'blocked'
    );
    const placed = currentDesign(project(room, pick));
    expect(placed.items[1].x).toBeCloseTo(basin.x);
    expect(collidingIds(placed.items, 2.6).size).toBe(0);
    expect(collidingIds([basin, { ...placed.items[1], mountM: 0.859 }], 2.6).size).toBe(2);
  });
  it('detects an opening and a reduced ceiling after a room edit', () => {
    const withWindow = createRoomDesign({
      roomType: 'lazienka',
      heightM: 2.6,
      lengthM: 2.6,
      widthM: 2.2,
      withStarterLayout: false,
    });
    const atWindow = { ...choice, left: '100' };
    expect(mountLayout(withWindow, mirror, atWindow)?.error).toMatch(/okno/);
    const one = currentDesign(project(d, atWindow));
    expect(layoutIssues({ ...one, openings: withWindow.openings })).toContainEqual({
      itemId: mirror.id,
      reason: 'wall',
    });
    expect(findClearanceIssues({ ...one, heightM: 1.75 })).toContainEqual({
      itemId: mirror.id,
      reason: 'bounds',
    });
    const invalid = project(d, { ...choice, left: '203' });
    expect(currentDesign(invalid).items.length).toBe(0);
    expect(mountLayout(d, mirror, { ...choice, bottom: '181' })?.error).toContain('sufit');
    expect(mountLayout(d, mirror, { ...choice, left: '-1' })).toBeUndefined();
  });
  it('does not confuse same-wall shelves separated in height with an overlap', () => {
    const base = mountLayout(d, mirror, { ...choice, bottom: '5' })!.placed;
    const low = { ...base, id: 'lower', heightM: 0.75 };
    const high = { ...base, id: 'upper', mountM: 0.8 };
    expect(collidingIds([low, high], 2.6).size).toBe(0);
    expect(collidingIds([low, { ...high, mountM: 0.76 }], 2.6).size).toBe(2);
  });
  it('keeps mounting and a single purchase through undo, store round-trip and export', () => {
    const state = project();
    const edit = reduceEditor(state, {
      type: 'mountItem',
      id: mirror.id,
      mount: { ...choice, bottom: '121,5' },
    });
    const room = parseDesign(serializeDesign(currentDesign(edit)))!;
    expect(room.items).toHaveLength(1);
    expect(room.items[0].depthM).toBe(0.004);
    expect(itemBaseYM(room.items[0], room.heightM)).toBeCloseTo(1.215);
    expect(mountLines(room)[0].details).toContain('Od lewej 17,5 cm · dół 121,5 cm · góra 201,5 cm');
    expect(buildRoomCostSummary(room)).toContain('góra 201,5 cm');
    expect(buildRoomCostHtml(room)).toContain('dół 121,5 cm');
    expect(currentDesign(reduceEditor(edit, { type: 'undo' })).items[0].mountM).toBe(1.1);
    expect(reduceEditor(edit, { type: 'mountItem', id: mirror.id, mount: { ...choice, left: '800' } })).toBe(
      edit
    );
  });
});
