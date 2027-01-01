import { collisionLayer, itemAabb, round2 } from './geometry';
import type { PlacedItem, RoomDesign } from '@/types/room-designer';

export interface ClearanceGuide {
  readonly northCm: number;
  readonly southCm: number;
  readonly eastCm: number;
  readonly westCm: number;
  readonly nearestItemCm: number | null;
  readonly nearestItemId: string | null;
}

function gapBetween(
  a: { minX: number; maxX: number; minY: number; maxY: number },
  b: { minX: number; maxX: number; minY: number; maxY: number }
): number {
  const dx = Math.max(0, Math.max(a.minX - b.maxX, b.minX - a.maxX));
  const dy = Math.max(0, Math.max(a.minY - b.maxY, b.minY - a.maxY));
  if (dx === 0 && dy === 0) return 0;
  if (dx === 0) return dy;
  if (dy === 0) return dx;
  return Math.hypot(dx, dy);
}

export function clearanceGuides(design: RoomDesign, itemId: string): ClearanceGuide | null {
  const item = design.items.find((entry) => entry.id === itemId);
  if (!item) return null;
  const box = itemAabb(item);
  let nearestItemCm: number | null = null;
  let nearestItemId: string | null = null;

  for (const other of design.items) {
    if (other.id === item.id || collisionLayer(other.kind) !== collisionLayer(item.kind)) continue;
    const gapM = gapBetween(box, itemAabb(other));
    const gapCm = Math.round(gapM * 100);
    if (nearestItemCm === null || gapCm < nearestItemCm) {
      nearestItemCm = gapCm;
      nearestItemId = other.id;
    }
  }

  return {
    northCm: Math.round(Math.max(0, box.minY) * 100),
    southCm: Math.round(Math.max(0, design.widthM - box.maxY) * 100),
    westCm: Math.round(Math.max(0, box.minX) * 100),
    eastCm: Math.round(Math.max(0, design.lengthM - box.maxX) * 100),
    nearestItemCm,
    nearestItemId,
  };
}

export function formatClearanceGuide(guide: ClearanceGuide): string {
  const nearest = guide.nearestItemCm === null ? '—' : `${guide.nearestItemCm} cm`;
  return `N ${guide.northCm} · S ${guide.southCm} · W ${guide.westCm} · E ${guide.eastCm} · mebel ${nearest}`;
}

export function nudgeItem(item: PlacedItem, dx: number, dy: number): { x: number; y: number } {
  return { x: round2(item.x + dx), y: round2(item.y + dy) };
}
