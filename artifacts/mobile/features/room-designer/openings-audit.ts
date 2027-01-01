import { itemAabb } from './geometry';
import { isWallMountedKind, itemBaseYM, nearestWall } from './placement';
import type { PlacedItem, RoomDesign, RoomOpening, WallId } from '@/types/room-designer';

function wallForItem(design: RoomDesign, item: PlacedItem): WallId {
  const rot = ((Math.round(item.rotationDeg / 90) * 90) % 360 + 360) % 360;
  if (rot === 90) return 'west';
  if (rot === 180) return 'south';
  if (rot === 270) return 'east';
  if (rot === 0 && (isWallMountedKind(item.kind) || item.y < 0.2 || item.y > design.widthM - 0.2)) {
    return nearestWall(design, item.x, item.y);
  }
  return nearestWall(design, item.x, item.y);
}

function itemSpanOnWall(item: PlacedItem, wall: WallId): { start: number; end: number } {
  const box = itemAabb(item);
  if (wall === 'north' || wall === 'south') return { start: box.minX, end: box.maxX };
  return { start: box.minY, end: box.maxY };
}

function rangesOverlap(a0: number, a1: number, b0: number, b1: number, epsilon = 0.02): boolean {
  return a0 < b1 - epsilon && a1 > b0 + epsilon;
}

export function wallItemOverlapsOpening(design: RoomDesign, item: PlacedItem, opening: RoomOpening): boolean {
  if (!isWallMountedKind(item.kind)) return false;
  if (wallForItem(design, item) !== opening.wall) return false;
  const span = itemSpanOnWall(item, opening.wall);
  if (!rangesOverlap(span.start, span.end, opening.offsetM, opening.offsetM + opening.widthM)) return false;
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
