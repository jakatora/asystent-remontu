import { describe, expect, it } from 'vitest';
import { createArrangement } from './templates';
import { createRoomDesign } from './factory';
import { collidingIds, computeRoomAreas, findClearanceIssues, itemOutOfBounds } from './geometry';
import { buildThreeRoom } from './three-builder';
import { parseDesign, serializeDesign } from './serialize';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { roomOutline } from './room-shape';

function washbasinFacingRoom(bathroom: ReturnType<typeof createArrangement>): boolean {
  const washbasin = bathroom.items.find((item) => item.kind === 'washbasin');
  return washbasin?.rotationDeg === 90;
}

describe('round 13 furniture, materials and shaped rooms', () => {
  it('builds a toilet with tank and seat, and keeps bathroom fixtures apart', () => {
    const bathroom = createArrangement('functional-bath');
    expect(collidingIds(bathroom.items).size).toBe(0);
    const toilet = bathroom.items.find((item) => item.kind === 'toilet');
    const washer = bathroom.items.find((item) => item.kind === 'washer');
    expect(toilet && washer && Math.abs(toilet.x - washer.x) - toilet.widthM / 2 - washer.widthM / 2).toBeGreaterThan(0.08);
    expect(washer?.rotationDeg).toBe(180);
    expect(toilet?.rotationDeg).toBe(180);
    expect(washbasinFacingRoom(bathroom)).toBe(true);
    const root = buildThreeRoom(bathroom, 'isometric');
    const toiletRoot = root.getObjectByName(`item-${toilet!.id}`);
    expect(toiletRoot?.getObjectByName('toilet-tank')).toBeTruthy();
    expect(toiletRoot?.getObjectByName('toilet-seat')).toBeTruthy();
    const tub = bathroom.items.find((item) => item.kind === 'bathtub');
    expect(root.getObjectByName(`item-${tub!.id}`)?.getObjectByName('tub-basin')).toBeTruthy();
    const washerRoot = root.getObjectByName(`item-${washer!.id}`);
    expect(washerRoot?.getObjectByName('washer-glass')).toBeTruthy();
  });

  it('persists furniture materials and keeps old rectangular designs', () => {
    let state = createEditorState(createRoomDesign({ roomType: 'salon', withStarterLayout: true }));
    const sofa = currentDesign(state).items.find((item) => item.kind === 'sofa');
    expect(sofa).toBeTruthy();
    state = reduceEditor(state, { type: 'setItemMaterial', id: sofa!.id, slot: 'body', color: '#0F766E' });
    const saved = parseDesign(serializeDesign(currentDesign(state)));
    expect(saved?.items.find((item) => item.id === sofa!.id)?.materials?.body).toBe('#0F766E');
    const legacy = parseDesign(JSON.stringify({ ...createRoomDesign({ roomType: 'pokoj' }), shape: undefined }));
    expect(legacy?.shape).toBeUndefined();
    expect(computeRoomAreas(legacy!).floorM2).toBeCloseTo(legacy!.lengthM * legacy!.widthM, 2);
  });

  it('computes L-shaped and niche areas and outlines', () => {
    const base = createRoomDesign({ roomType: 'salon', lengthM: 5, widthM: 4, heightM: 2.7 });
    const ell = { ...base, shape: 'l' as const, cutout: { corner: 'se' as const, lengthM: 2, widthM: 1.5 } };
    const niche = { ...base, shape: 'niche' as const, niche: { wall: 'north' as const, offsetM: 1.2, widthM: 1, depthM: 0.5 } };
    expect(computeRoomAreas(ell).floorM2).toBeCloseTo(20 - 3, 2);
    expect(computeRoomAreas(niche).floorM2).toBeCloseTo(20.5, 2);
    expect(roomOutline(ell).length).toBe(6);
    expect(buildThreeRoom(ell, 'isometric').children.some((child) => child.name.startsWith('wall-'))).toBe(true);
    const plant = { ...base.items[0], x: 4.6, y: 3.6, widthM: 0.45, depthM: 0.45, kind: 'plant' as const };
    expect(itemOutOfBounds(ell, plant)).toBe(true);
    const starter = createRoomDesign({ roomType: 'salon', lengthM: 5.2, widthM: 4, heightM: 2.7, withStarterLayout: true, shape: 'l' });
    expect(starter.items.every((item) => !itemOutOfBounds(starter, item))).toBe(true);
    expect(findClearanceIssues(starter).filter((issue) => issue.reason === 'bounds' || issue.reason === 'front')).toEqual([]);
  });
});
