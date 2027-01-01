import type { RoomDesign } from '@/types/room-designer';
import { layoutIssues } from './opening-products';
import { fitsAtPosition, wallPlacement } from './fixture-placement';
import { aabbOverlap, collisionLayer, frontClearanceBox, itemAabb } from './geometry';
import { getCatalogItem } from './catalog';

// Move one independent floor item only. Do not disconnect counters, outlets, sinks
// or tap mounts. A proposal must remove its own conflict and introduce no new one.
export function clearanceProposal(room: RoomDesign, id: string) {
  const item = room.items.find((t) => t.id === id);
  if (
    !item ||
    item.kitchenRow ||
    item.fittedSink ||
    item.bathTap ||
    item.showerBase ||
    ![
      'washer',
      'fridge',
      'wardrobe',
      'dresser',
      'shelf',
      'tv-stand',
      'desk',
      'bed',
      'sofa',
      'armchair',
    ].includes(item.kind)
  )
    return;
  const before = layoutIssues(room);
  if (!before.some((i) => i.itemId === id)) return;
  const prior = new Set(before.map((i) => i.itemId + '-' + i.reason));
  const result = [];
  for (const wall of ['north', 'east', 'south', 'west'] as const) {
    const next = wallPlacement(room, item, wall);
    if (!next || !fitsAtPosition(room, next)) continue;
    const distance = Math.hypot(next.x - item.x, next.y - item.y);
    if (distance < 0.001 && next.rotationDeg === item.rotationDeg) continue;
    const proposed = { ...room, items: room.items.map((t) => (t === item ? next : t)) };
    const after = layoutIssues(proposed);
    if (after.some((i) => i.itemId === id || !prior.has(i.itemId + '-' + i.reason))) continue;
    const front = frontClearanceBox(next, getCatalogItem(next.kind).clearanceFrontM);
    if (
      room.items.some(
        (other) =>
          other.id !== id &&
          collisionLayer(next.kind) === collisionLayer(other.kind) &&
          aabbOverlap(front, itemAabb(other), 1e-6)
      )
    )
      continue;
    result.push({ room: proposed, wall, distance, item: next, remaining: after.length });
  }
  return result.sort((a, b) => a.remaining - b.remaining || a.distance - b.distance)[0];
}
