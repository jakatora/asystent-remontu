import type { PlacedItem, RoomDesign, WallId } from '@/types/room-designer';
import { getCatalogItem } from './catalog';
import {
  aabbOverlap,
  clampOpening,
  openingClearance,
  collisionLayer,
  footprintInsideRoom,
  itemAabb,
  placeAdditionalItem,
  clearanceOutOfBounds,
  frontClearanceBox,
} from './geometry';
import { itemBaseYM, isWallMountedKind, canAdjustMount, snapItemToWall, wallForRotation } from './placement';
import { isDevice } from './electric-kind';
import { cmText, initialMount, mountLayout, type MountDraft } from './wall-mount';
import { wallSegments } from './room-shape';

export type FurnitureWall = 'auto' | WallId;
const epsilon = 0.00001;
const rotation: Record<WallId, number> = { north: 0, east: 270, south: 180, west: 90 };
type Box = ReturnType<typeof itemAabb>;

function blocksAtHeight(design: RoomDesign, item: PlacedItem) {
  const below = itemBaseYM(item, design.heightM);
  const above = below + item.heightM;
  const blocks: Box[] = [];
  for (const other of design.items) {
    if (other.id === item.id || collisionLayer(other.kind) === 'none') continue;
    const base = itemBaseYM(other, design.heightM);
    if (base + other.heightM > below + epsilon && base < above - epsilon) blocks.push(itemAabb(other));
  }
  for (const raw of design.openings) {
    const opening = clampOpening(design, raw);
    if (opening.sillM >= above - epsilon || opening.sillM + opening.heightM <= below + epsilon) continue;
    blocks.push(openingClearance(design, opening));
  }
  return blocks;
}

/** Wall and floor objects can share the same screen coordinates. */
export function stackedWith(items: readonly PlacedItem[], item: PlacedItem) {
  const box = itemAabb(item);
  if (isDevice(item.kind)) {
    return items.filter(o=>o.id!==item.id && isDevice(o.kind) && aabbOverlap(box,itemAabb(o),1e-5));
  }
  const layer = collisionLayer(item.kind);
  return layer === 'none'
    ? []
    : items.filter((other) => {
        const otherLayer = collisionLayer(other.kind);
        return (
          item.id !== other.id &&
          otherLayer !== 'none' &&
          (otherLayer !== layer || layer === 'wall') &&
          aabbOverlap(box, itemAabb(other), 1e-5)
        );
      });
}

export function wantsWall(item: Pick<PlacedItem, 'kind'>) {
  return (
    isWallMountedKind(item.kind) ||
    [
      'bathtub',
      'washbasin',
      'shower',
      'kitchen-counter',
      'fridge',
      'stove',
      'wardrobe',
      'washer',
      'dresser',
      'shelf',
      'tv-stand',
      'sink',
    ].includes(item.kind)
  );
}

export function positionCopy(design: RoomDesign, item: PlacedItem, id: string) {
  const copy = { ...item, id, kitchenRow: undefined, x: item.x + 0.3, y: item.y + 0.3 };
  if (isDevice(item.kind)) {
    const draft = initialMount(design,item);
    const left=Number(draft.left.replace(',','.'))/100;
    const step = Math.max(0.15,item.widthM+0.03);
    for(let i=1;i<=Math.ceil(Math.max(design.widthM,design.lengthM)/step);i++) {
      for(const sign of [1,-1]) {
        const plan=mountLayout(design,copy,{...draft,left:cmText(left+i*step*sign)});
        if(plan&&!plan.error)return plan.placed;
      }
    }
    return;
  }
  return item.model
    ? placePurchasedModel(design, copy, wantsWall(copy) ? 'auto' : undefined)
    : placeAdditionalItem(design, copy);
}

/** Match a room edge exactly. Consider each side of an obstruction so adjoining
 * cabinets share an edge even if their dimensions are not on the editor grid. */
export function wallPlacement(
  design: RoomDesign,
  item: PlacedItem,
  wall: FurnitureWall
): PlacedItem | undefined {
  if (item.heightM + itemBaseYM(item, design.heightM) > design.heightM + epsilon) return;
  const blocks = blocksAtHeight(design, item);
  const segments = wallSegments(design);
  const existing = design.items.filter((x) => x.id !== item.id && collisionLayer(x.kind) !== 'none');
  const fronts = existing.flatMap((x) => {
    const distance = getCatalogItem(x.kind).clearanceFrontM;
    return distance > 0 && collisionLayer(x.kind) === collisionLayer(item.kind)
      ? [frontClearanceBox(x, distance)]
      : [];
  });
  const clearance = getCatalogItem(item.kind).clearanceFrontM;
  let best: PlacedItem | undefined;
  let bestScore = Infinity;
  const half = item.widthM / 2;
  for (const s of segments) {
    if (wall !== 'auto' && wall !== s.wall) continue;
    const horizontal = s.wall === 'north' || s.wall === 'south';
    const min = horizontal ? Math.min(s.x1, s.x2) : Math.min(s.y1, s.y2);
    const max = horizontal ? Math.max(s.x1, s.x2) : Math.max(s.y1, s.y2);
    if (max - min < item.widthM - epsilon) continue;
    const locations = new Set([min + half, max - half]);
    for (const box of [...blocks, ...fronts, ...existing.map(itemAabb)]) {
      const start = horizontal ? box.minX : box.minY,
        end = horizontal ? box.maxX : box.maxY;
      locations.add(start + half);
      locations.add(end - half);
      locations.add((horizontal ? box.minX : box.minY) - half);
      locations.add((horizontal ? box.maxX : box.maxY) + half);
    }
    for (const edge of segments) {
      const offset = horizontal ? edge.x1 : edge.y1;
      locations.add(offset + half);
      locations.add(offset - half);
    }
    const inset = (item.depthM / 2) * (s.wall === 'east' || s.wall === 'south' ? -1 : 1);
    for (const center of Array.from(locations).sort((a, b) => a - b)) {
      if (center < min + half - epsilon || center > max - half + epsilon) continue;
      const candidate = {
        ...item,
        rotationDeg: rotation[s.wall],
        x: horizontal ? center : s.x1 + inset,
        y: horizontal ? s.y1 + inset : center,
      };
      if (!footprintInsideRoom(design, candidate)) continue;
      const box = itemAabb(candidate);
      if (blocks.some((other) => aabbOverlap(other, box, epsilon))) continue;
      // Preserve circulation and access to drawers. Prefer the same axis above or below
      // an existing cabinet and the two free ends of the run over disconnected islands.
      let score = 0;
      if (fronts.some((f) => aabbOverlap(f, box, 0.02))) score += 100;
      if (clearance) {
        const front = frontClearanceBox(candidate, clearance);
        if (clearanceOutOfBounds(design, candidate) || blocks.some((b) => aabbOverlap(b, front, 0.02)))
          score += 100;
      }
      for (const other of existing) {
        if (!['kitchen-counter', 'wall-cabinet', 'wardrobe', 'stove', 'fridge', 'sink'].includes(other.kind))
          continue;
        if (other.rotationDeg !== candidate.rotationDeg) continue;
        const b = itemAabb(other);
        const sameWall =
          Math.abs(
            s.wall === 'west'
              ? b.minX - box.minX
              : s.wall === 'east'
                ? b.maxX - box.maxX
                : s.wall === 'north'
                  ? b.minY - box.minY
                  : b.maxY - box.maxY
          ) < epsilon;
        if (!sameWall) continue;
        const separation = Math.abs(center - (horizontal ? other.x : other.y));
        if (separation < epsilon) score -= 6;
        else if (Math.abs(separation - half - other.widthM / 2) < epsilon) score -= 2;
      }
      if (score < bestScore) {
        bestScore = score;
        best = candidate;
      }
    }
  }
  return best;
}

export function canReplace(old: PlacedItem, candidate: PlacedItem) {
  return (
    old.kind === candidate.kind ||
    (old.kind === 'bathtub' && candidate.kind === 'shower') ||
    (old.kind === 'shower' && candidate.kind === 'bathtub')
  );
}

// Keep the centre and rotation fixed. Running the placement solver again here
// could silently move the table to a different part of the room.
export function fitsAtPosition(design: RoomDesign, item: PlacedItem, replaceId?: string) {
  if (
    !footprintInsideRoom(design, item) ||
    item.heightM + itemBaseYM(item, design.heightM) > design.heightM + epsilon
  )
    return false;
  const room = replaceId ? { ...design, items: design.items.filter((i) => i.id !== replaceId) } : design;
  return !blocksAtHeight(room, item).some((b) => aabbOverlap(b, itemAabb(item), epsilon));
}

/** A free-standing model can use the normal layout solver. Never scale a purchased
 * item down just to hide a dimensional conflict. */
export function placePurchasedModel(
  design: RoomDesign,
  item: PlacedItem,
  wall?: FurnitureWall,
  replaceId?: string,
  mount?: MountDraft
): PlacedItem | undefined {
  if (replaceId !== undefined) {
    const old = design.items.find((x) => x.id === replaceId);
    if (!old || !canReplace(old, item) || design.items.some((x) => x.id === item.id)) return;
    item = { ...item, x: old.x, y: old.y, rotationDeg: old.rotationDeg };
    design = { ...design, items: design.items.filter((x) => x !== old) };
  }
  if (mount) {
    const plan = mountLayout(design, item, mount);
    return plan && !plan.error ? plan.placed : undefined;
  }
  if (wall) return wallPlacement(design, item, wall);
  if (item.kind === 'washbasin' && canAdjustMount(item)) {
    const attached=snapItemToWall(design,item,wallForRotation(item.rotationDeg));
    if (fitsAtPosition(design,attached)) return attached;
    return wallPlacement(design,item,'auto');
  }
  const old = design.items.find((x) => x.id === item.id);
  if (
    old &&
    old.widthM === item.widthM &&
    old.depthM === item.depthM &&
    old.heightM === item.heightM &&
    ((!isWallMountedKind(item.kind) && item.kind !== 'washbasin') || fitsAtPosition(design, item))
  )
    return item;
  const room = { ...design, items: design.items.filter((x) => x.id !== item.id) };
  const excluded = collisionLayer(item.kind) === 'none' ? [] : blocksAtHeight(room, item);
  const fits = (p: PlacedItem) =>
    footprintInsideRoom(room, p) && !excluded.some((box) => aabbOverlap(box, itemAabb(p), epsilon));
  if ((old || replaceId !== undefined) && fits(item)) return item;
  const fitted = placeAdditionalItem(room, item);
  if (!fits(fitted)) {
    const rotated = placeAdditionalItem(room, { ...item, rotationDeg: (item.rotationDeg + 90) % 360 });
    if (fits(rotated)) return rotated;
    return wallPlacement(room, item, 'auto');
  }
  return fitted;
}
