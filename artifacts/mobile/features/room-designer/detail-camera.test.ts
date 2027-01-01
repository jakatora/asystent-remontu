import { describe, it, expect } from 'vitest';
import { buildThreeRoom, updateWallCutaway } from './three-builder';
import { createPlacedItem, createRoomDesign } from './factory';
import { detailCamera, detailFov, detailHiddenWalls } from './detail-camera';
import { cartesianToSpherical, sphericalToCartesian } from './camera';
import type { PlacedItem } from '@/types/room-designer';

describe('Detail camera', () => {
  const item: PlacedItem = {
    ...createPlacedItem('washbasin', 1.25, 1.4),
    widthM: 0.8,
    depthM: 0.46,
    heightM: 0.85,
    rotationDeg: 0,
    bathTap: { key: 'store:castorama:3663602320203', mount: 'deck', offset: 1 },
  };
  it('points to the correct side of the basin before and after a turn', () => {
    const pose = detailCamera(item, 2.6);
    expect(pose.target[0]).toBeGreaterThan(item.x);
    expect(pose.target[1]).toBeGreaterThan(0.85);
    expect(pose.target[2]).toBeLessThan(item.y);
    const rotated = detailCamera({ ...item, rotationDeg: 90 }, 2.6);
    expect(rotated.target[0] - item.x).toBeCloseTo(pose.target[2] - item.y);
    expect(rotated.target[2] - item.y).toBeCloseTo(item.x - pose.target[0]);
    const left = detailCamera({ ...item, bathTap: { ...item.bathTap!, offset: -1 } }, 2.6);
    expect(left.target[0]).toBeLessThan(item.x);
  });
  it('keeps a small fitting at the intended distance through the orbit round trip', () => {
    const pose = detailCamera({ ...item, widthM: 0.42 }, 2.6);
    const { radius, theta, phi } = cartesianToSpherical(pose.position, pose.target, 0.12);
    expect(radius).toBeLessThan(0.8);
    const p = sphericalToCartesian(pose.target, radius, theta, phi);
    p.forEach((v, i) => expect(v).toBeCloseTo(pose.position[i]));
    expect(detailFov(53, 0.52)).toBeGreaterThan(53);
    expect(detailFov(53, 1.5)).toBeCloseTo(53);
  });
  it('hides an intervening wardrobe only while zoomed into the bed', () => {
    const room = createRoomDesign({ roomType: 'sypialnia', withStarterLayout: true });
    const bed = room.items.find((p) => p.kind === 'bed')!;
    const wardrobe = room.items.find((p) => p.kind === 'wardrobe')!;
    const root = buildThreeRoom(room);
    const object = root.getObjectByName('item-' + wardrobe.id)!;
    const position = detailCamera(bed, room.heightM).position;
    updateWallCutaway(root, room, position, 'isometric', bed.id);
    expect(object.visible).toBe(false);
    expect(root.getObjectByName('item-' + bed.id)?.visible).toBe(true);
    updateWallCutaway(root, room, [2.2, 1.3, 1.8], 'isometric', bed.id);
    expect(object.visible).toBe(true);
    updateWallCutaway(root, room, position, 'isometric', bed.id);
    expect(object.visible).toBe(false);
    updateWallCutaway(root, room, position, 'isometric');
    expect(object.visible).toBe(true);
  });
  it('hides only crossed walls at close range, including corner views', () => {
    const room = { lengthM: 3, widthM: 2 };
    expect(detailHiddenWalls([0.5, 1.6, 0.4], room)).toEqual([]);
    expect(detailHiddenWalls([3.2, 1.6, -0.1], room)).toEqual(['east', 'north']);
  });
});
