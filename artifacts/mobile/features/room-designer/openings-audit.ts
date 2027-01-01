import { itemAabb } from './geometry';
import { openingStart } from './room-shape';
import { isWallMountedKind, itemBaseYM, wallForRotation } from './placement';
import type { PlacedItem, RoomDesign, RoomOpening, WallId } from '@/types/room-designer';

function itemSpanOnWall(item: PlacedItem, wall: WallId): { start: number; end: number } {
  const box = itemAabb(item);
  if (wall === 'north' || wall === 'south') return { start: box.minX, end: box.maxX };
  return { start: box.minY, end: box.maxY };
}

function rangesOverlap(a0: number, a1: number, b0: number, b1: number, epsilon = 0.00001): boolean {
  return a0 < b1 - epsilon && a1 > b0 + epsilon;
}

export function wallItemOverlapsOpening(design: RoomDesign, item: PlacedItem, opening: RoomOpening): boolean {
  if (!isWallMountedKind(item.kind)) return false;
  if (wallForRotation(item.rotationDeg) !== opening.wall) return false;
  const start = openingStart(design, opening),
    box = itemAabb(item);
  const gap =
    opening.wall === 'north'
      ? box.minY - start.y
      : opening.wall === 'west'
        ? box.minX - start.x
        : opening.wall === 'south'
          ? start.y - box.maxY
          : start.x - box.maxX;
  if (Math.abs(gap) > 0.041) return false;
  const span = itemSpanOnWall(item, opening.wall);
  const offset = start.along ? start.x : start.y;
  if (!rangesOverlap(span.start, span.end, offset, offset + opening.widthM)) return false;
  const base = itemBaseYM(item, design.heightM);
  const top = base + item.heightM;
  const openingTop = opening.sillM + opening.heightM;
  return rangesOverlap(base, top, opening.sillM, openingTop);
}

export function wallItemsBlockingOpenings(design: RoomDesign): Array<{ itemId: string; openingId: string }> {
  const hits: Array<{ itemId: string; openingId: string }> = [];
  for (const item of design.items) {
    for (const opening of design.openings) {
      if (wallItemOverlapsOpening(design, item, opening)) {
        hits.push({ itemId: item.id, openingId: opening.id });
      }
    }
  }
  return hits;
}
