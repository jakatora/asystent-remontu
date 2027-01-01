import type { CameraPose, PlacedItem, RoomDesign, WallId } from '@/types/room-designer';
import { itemBaseYM, isCeilingKind } from './placement';
import { bathTap } from './bath-tap-products';
import { mixerGeometry } from './bath-tap-fit';

// Keep the camera in front of the object's own axes, including arbitrary 15 degree rotations.
// Composed objects are rendered as one item. Frame the fitting in context rather than the whole cabinet.
export function detailCamera(item: PlacedItem, roomHeight: number): CameraPose {
  const turn = (item.rotationDeg * Math.PI) / 180;
  const [w, h, d] = [item.widthM, item.heightM, item.depthM];
  const base = itemBaseYM(item, roomHeight);
  let x = 0,
    z = 0,
    y = isCeilingKind(item.kind) ? roomHeight - h / 2 : base + h / 2;
  let span = Math.max(0.29, w, h, d);
  let pitch = h > Math.max(w, d) * 1.3 ? 0.24 : 0.51;
  const tap = bathTap(item.bathTap?.key);
  if (tap && item.bathTap) {
    const m = mixerGeometry(item, tap, item.bathTap);
    x = m.x * 0.78;
    z = m.z + Math.max(0.09, m.reach * 0.8);
    y = base + m.y + (m.wall ? 0 : m.floor ? m.h * 0.73 : m.h * 0.36);
    span = Math.max(0.4, Math.min(w, 0.64), m.h * (m.floor ? 0.64 : 1.15), m.reach * 1.6);
    pitch = m.wall || m.floor ? 0.26 : 0.48;
  } else if (item.fittedSink) {
    y = base + h;
    pitch = 0.64;
    span = Math.max(w, d, 0.55);
  }
  const target: [number, number, number] = [
    item.x + x * Math.cos(turn) + z * Math.sin(turn),
    y,
    item.y - x * Math.sin(turn) + z * Math.cos(turn),
  ];
  const angle = turn + (x > 0 ? -0.39 : 0.39);
  const distance = span * (tap ? 1.27 : 1.56);
  const forward = distance * Math.cos(pitch);
  return {
    target,
    position: [
      target[0] + forward * Math.sin(angle),
      target[1] + distance * Math.sin(pitch),
      target[2] + forward * Math.cos(angle),
    ],
    fov: 53,
  };
}

export function detailFov(fov: number, aspect: number) {
  const scale = Math.max(0.2, Math.min(1, aspect));
  return (Math.atan(Math.tan((fov * Math.PI) / 360) / scale) * 360) / Math.PI;
}

// Near a wall the room centre is unrelated to the sight line. Leave the wall behind a
// mirror or a mixer in place until the camera actually crosses the wall.
export function detailHiddenWalls(
  [x, , z]: readonly number[],
  room: Pick<RoomDesign, 'lengthM' | 'widthM'>
): WallId[] {
  const hidden: WallId[] = [];
  if (x <= 0.025) hidden.push('west');
  if (x >= room.lengthM - 0.025) hidden.push('east');
  if (z <= 0.025) hidden.push('north');
  if (z >= room.widthM - 0.025) hidden.push('south');
  return hidden;
}
