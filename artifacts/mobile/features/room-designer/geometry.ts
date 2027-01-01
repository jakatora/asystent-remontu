import { getCatalogItem } from './catalog';
import { wallSegments } from './room-shape';
import { WALL_IDS } from './walls';
import { itemBaseYM,isInstallationKind, isWallMountedKind, snapItemToWall, attachesToWall, canAdjustMount } from './placement';
import {
  outlineBounds,
  pointInRoom,
  openingStart,
  roomFloorAreaM2,
  roomOutline,
  roomPerimeterM,
  roomShapeOf,
  shapedWallLength,
} from './room-shape';
import type {
  ClearanceIssue,
  CollisionHit,
  FurnitureKind,
  PlacedItem,
  RoomAreas,
  RoomDesign,
  RoomOpening,
  WallId,
} from '@/types/room-designer';

export const MIN_ROOM_M = 1.2;
export const MAX_ROOM_M = 20;
export const MIN_HEIGHT_M = 2.0;
export const MAX_HEIGHT_M = 5.0;
export const DEFAULT_GRID_M = 0.1;
export const WALL_SNAP_M = 0.12;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function normalizeRotation(deg: number, step = 15): number {
  const snapped = (((Math.round(deg / step) * step) % 360) + 360) % 360;
  return snapped;
}

export function itemFootprint(item: PlacedItem): { width: number; depth: number } {
  const rad = (item.rotationDeg * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));
  if(item.kind==='rug'&&(item.model?.rug?.shape==='round'||item.model?.rug?.shape==='oval'))return {
    width:Math.hypot(item.widthM*cos,item.depthM*sin),depth:Math.hypot(item.widthM*sin,item.depthM*cos)
  };
  return {
    width: item.widthM * cos + item.depthM * sin,
    depth: item.widthM * sin + item.depthM * cos,
  };
}

export function itemAabb(item: PlacedItem): {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
} {
  const { width, depth } = itemFootprint(item);
  return {
    minX: item.x - width / 2,
    maxX: item.x + width / 2,
    minY: item.y - depth / 2,
    maxY: item.y + depth / 2,
  };
}

export function isNonCollidingKind(kind: PlacedItem['kind']): boolean {
  return kind === 'ceiling-lamp' || kind === 'rug' || isInstallationKind(kind);
}

export function collisionLayer(kind: FurnitureKind): 'none' | 'wall' | 'floor' {
  if (isNonCollidingKind(kind)) return 'none';
  if (isWallMountedKind(kind)) return 'wall';
  return 'floor';
}

export function aabbOverlap(
  a: { minX: number; maxX: number; minY: number; maxY: number },
  b: { minX: number; maxX: number; minY: number; maxY: number },
  epsilon = 0.01
): boolean {
  return (
    a.minX < b.maxX - epsilon && a.maxX > b.minX + epsilon && a.minY < b.maxY - epsilon && a.maxY > b.minY + epsilon
  );
}

export function openingAreaM2(opening: RoomOpening): number {
  return Math.max(0, opening.widthM) * Math.max(0, opening.heightM);
}

type AreaInput = Pick<RoomDesign, 'lengthM' | 'widthM' | 'heightM' | 'openings' | 'shape' | 'cutout' | 'niche'>;

/** Clip openings to the actual covered height and subtract their union once. */
export function wallNetM2(design: AreaInput, wall: WallId, height = design.heightM,
  span?: { startM:number; endM:number }) {
  const top = clamp(height, 0, design.heightM);
  const openingSpan = shapedWallLength(design, wall);
  const left = span ? clamp(span.startM,0,openingSpan) : 0;
  const right = span ? clamp(span.endM,left,openingSpan) : openingSpan;
  const run = span ? right-left : wallSegments(design)
    .filter((s) => s.wall === wall)
    .reduce((n, s) => n + Math.hypot(s.x2 - s.x1, s.y2 - s.y1), 0);
  const holes = design.openings
    .filter((o) => o.wall === wall)
    .map((o) => ({
      x: Math.max(left, o.offsetM),
      right: Math.min(right, o.offsetM + o.widthM),
      y: Math.max(0, o.sillM),
      end: Math.min(top, o.sillM + o.heightM),
    }))
    .filter((h) => h.x < h.right && h.y < h.end)
    .sort((a, b) => a.y - b.y);
  const edges = [...new Set(holes.flatMap((h) => [h.x, h.right]))].sort((a, b) => a - b);
  let net = run * top;
  for (let i = 1; i < edges.length; i++) {
    let covered = 0;
    for (const hole of holes) {
      if (hole.x >= edges[i] || hole.right <= edges[i - 1]) continue;
      net -= (edges[i] - edges[i - 1]) * Math.max(0, hole.end - Math.max(hole.y, covered));
      covered = Math.max(covered, hole.end);
    }
  }
  return Math.max(0, net);
}

export function computeRoomAreas(design: AreaInput): RoomAreas {
  const floorM2 = roomFloorAreaM2(design);
  const perimeterM = roomPerimeterM(design);
  const grossWallM2 = round2(perimeterM * design.heightM);
  const netWallM2 = round2(WALL_IDS.reduce((sum, wall) => sum + wallNetM2(design, wall), 0));
  const openingM2 = round2(Math.max(0, grossWallM2 - netWallM2));
  return {
    floorM2,
    ceilingM2: floorM2,
    perimeterM,
    grossWallM2,
    openingM2,
    netWallM2,
  };
}

export function wallLength(
  design: Pick<RoomDesign, 'lengthM' | 'widthM' | 'shape' | 'cutout' | 'niche'>,
  wall: WallId
): number {
  return shapedWallLength(design, wall);
}

export function clampOpening(
  design: Pick<RoomDesign, 'lengthM' | 'widthM' | 'heightM'>,
  opening: RoomOpening
): RoomOpening {
  const length = wallLength(design, opening.wall);
  const minWidth=opening.kind==='door'?0.5:0.2;
  const minHeight=opening.kind==='door'?0.6:0.2;
  const widthM = clamp(opening.widthM, minWidth, Math.max(minWidth, length - 0.1));
  const heightM = clamp(opening.heightM, minHeight, Math.max(minHeight, design.heightM - 0.1));
  const maxSill = Math.max(0, design.heightM - heightM);
  const sillM = opening.kind === 'door' ? 0 : clamp(opening.sillM, 0, maxSill);
  const offsetM = clamp(opening.offsetM, 0.05, Math.max(0.05, length - widthM - 0.05));
  return {
    ...opening,
    widthM: Math.round(widthM*1000)/1000,
    heightM: Math.round(heightM*1000)/1000,
    sillM: Math.round(sillM*1000)/1000,
    offsetM: Math.round(offsetM*1000)/1000,
  };
}

export function snapValue(value: number, gridM: number): number {
  if (gridM <= 0) return value;
  return Math.round(value / gridM) * gridM;
}

export function snapItemPosition(design: RoomDesign, item: PlacedItem, x: number, y: number): { x: number; y: number } {
  const { width, depth } = itemFootprint(item);
  let nextX = x;
  let nextY = y;

  if (design.snapEnabled) {
    nextX = snapValue(nextX, design.gridM);
    nextY = snapValue(nextY, design.gridM);

    const halfW = width / 2;
    const halfD = depth / 2;
    if (Math.abs(nextX - halfW) <= WALL_SNAP_M) nextX = halfW;
    if (Math.abs(design.lengthM - nextX - halfW) <= WALL_SNAP_M) nextX = design.lengthM - halfW;
    if (Math.abs(nextY - halfD) <= WALL_SNAP_M) nextY = halfD;
    if (Math.abs(design.widthM - nextY - halfD) <= WALL_SNAP_M) nextY = design.widthM - halfD;
  }

  const halfW = width / 2;
  const halfD = depth / 2;
  const bounds =
    roomShapeOf(design) === 'rect'
      ? { minX: 0, maxX: design.lengthM, minY: 0, maxY: design.widthM }
      : outlineBounds(roomOutline(design));
  let xOut = round2(clamp(nextX, bounds.minX + halfW, Math.max(bounds.minX + halfW, bounds.maxX - halfW)));
  let yOut = round2(clamp(nextY, bounds.minY + halfD, Math.max(bounds.minY + halfD, bounds.maxY - halfD)));
  if (roomShapeOf(design) !== 'rect' && !footprintInsideRoom(design, { ...item, x: xOut, y: yOut })) {
    const outline = roomOutline(design);
    const cx = outline.reduce((sum, point) => sum + point.x, 0) / outline.length;
    const cy = outline.reduce((sum, point) => sum + point.y, 0) / outline.length;
    for (let step = 0; step < 28; step++) {
      xOut = round2(xOut + (cx - xOut) * 0.16);
      yOut = round2(yOut + (cy - yOut) * 0.16);
      if (footprintInsideRoom(design, { ...item, x: xOut, y: yOut })) break;
    }
  }
  return { x: xOut, y: yOut };
}

export function footprintInsideRoom(
  design: Pick<RoomDesign, 'lengthM' | 'widthM' | 'shape' | 'cutout' | 'niche'>,
  item: PlacedItem
): boolean {
  if (roomShapeOf(design) === 'rect') {
    const box = itemAabb(item);
    return (
      box.minX >= -0.01 && box.minY >= -0.01 && box.maxX <= design.lengthM + 0.01 && box.maxY <= design.widthM + 0.01
    );
  }
  const outline = roomOutline(design);
  const box = itemAabb(item);
  const inset = 0.005;
  return (
    pointInRoom(box.minX + inset, box.minY + inset, outline, 0.005) &&
    pointInRoom(box.maxX - inset, box.minY + inset, outline, 0.005) &&
    pointInRoom(box.minX + inset, box.maxY - inset, outline, 0.005) &&
    pointInRoom(box.maxX - inset, box.maxY - inset, outline, 0.005) &&
    pointInRoom(item.x, item.y, outline)
  );
}

function sameHeight(a:PlacedItem,b:PlacedItem,roomHeight?:number){
  const aa=collisionLayer(a.kind),bb=collisionLayer(b.kind);
  if(aa==='none'||bb==='none')return false;
  if(roomHeight==null)return aa===bb;
  if(aa==='floor'&&bb==='floor'&&!canAdjustMount(a)&&!canAdjustMount(b))return true;
  const y=itemBaseYM(a,roomHeight),otherY=itemBaseYM(b,roomHeight);
  return y<otherY+b.heightM-1e-5 && otherY<y+a.heightM-1e-5;
}

export function findCollisions(items: readonly PlacedItem[],roomHeight?:number): CollisionHit[] {
  const hits: CollisionHit[] = [];
  for (let i = 0; i < items.length; i++) {
    const a = items[i];
    const layerA = collisionLayer(a.kind);
    if (layerA === 'none') continue;
    const boxA = itemAabb(a);
    for (let j = i + 1; j < items.length; j++) {
      const b = items[j];
      if (!sameHeight(a,b,roomHeight)) continue;
      if (aabbOverlap(boxA, itemAabb(b),layerA==='wall'||collisionLayer(b.kind)==='wall'?1e-5:0.01)) {
        hits.push({ itemId: a.id, otherId: b.id });
      }
    }
  }
  return hits;
}

export function collidingIds(items: readonly PlacedItem[],roomHeight?:number): Set<string> {
  const ids = new Set<string>();
  for (const hit of findCollisions(items,roomHeight)) {
    ids.add(hit.itemId);
    ids.add(hit.otherId);
  }
  return ids;
}

export function itemOutOfBounds(
  design: Pick<RoomDesign, 'lengthM' | 'widthM'> & Partial<Pick<RoomDesign, 'shape' | 'cutout' | 'niche'>>,
  item: PlacedItem
): boolean {
  return !footprintInsideRoom(
    {
      lengthM: design.lengthM,
      widthM: design.widthM,
      shape: design.shape,
      cutout: design.cutout,
      niche: design.niche,
    },
    item
  );
}

export function clearanceOutOfBounds(design: RoomDesign, item: PlacedItem): boolean {
  const catalog = getCatalogItem(item.kind);
  if (catalog.clearanceFrontM <= 0) return false;
  const front = frontClearanceBox(item, catalog.clearanceFrontM);
  if (roomShapeOf(design) === 'rect') {
    return (
      front.minX < -0.01 ||
      front.minY < -0.01 ||
      front.maxX > design.lengthM + 0.01 ||
      front.maxY > design.widthM + 0.01
    );
  }
  const outline = roomOutline(design);
  return !(
    pointInRoom(front.minX + 0.02, front.minY + 0.02, outline) &&
    pointInRoom(front.maxX - 0.02, front.minY + 0.02, outline) &&
    pointInRoom(front.minX + 0.02, front.maxY - 0.02, outline) &&
    pointInRoom(front.maxX - 0.02, front.maxY - 0.02, outline)
  );
}

// A chair faces the dining table by design. Only let the two share their
// front clearance if the chair can actually be pulled out into free space.
function diningPair(
  design: RoomDesign,
  a: PlacedItem,
  b: PlacedItem,
  obstacles: readonly PlacedItem[] = design.items
) {
  const [chair, table] = a.kind === 'chair' ? [a, b] : [b, a];
  if (chair.kind !== 'chair' || table.kind !== 'dining-table') return false;
  // Use only axis-aligned pairs. An oblique bounding box can reach a table
  // even when the chair points past the corner.
  if (chair.rotationDeg % 90 || table.rotationDeg % 90) return false;
  const edge = itemAabb(table);
  const side = chair.rotationDeg % 180 !== 0;
  const within = side ? chair.y >= edge.minY && chair.y <= edge.maxY : chair.x >= edge.minX && chair.x <= edge.maxX;
  const distance = getCatalogItem('chair').clearanceFrontM;
  if (!within || aabbOverlap(itemAabb(chair), edge, 0.01) ||
      !aabbOverlap(frontClearanceBox(chair, distance), edge, 0.02)) return false;
  const reverse = { ...chair, rotationDeg: chair.rotationDeg + 180 };
  if (clearanceOutOfBounds(design, reverse)) return false;
  const back = frontClearanceBox(reverse, distance);
  if (design.openings.some(o => o.kind === 'door' && aabbOverlap(back, openingClearance(design, o), 1e-5))) return false;
  return !obstacles.some(o => o.id !== chair.id && sameHeight(chair, o, design.heightM) &&
    aabbOverlap(back, itemAabb(o), 0.01));
}

export function furnitureClearanceBox(design: RoomDesign, item: PlacedItem) {
  const distance = getCatalogItem(item.kind).clearanceFrontM;
  if (!distance) return null;
  const seated = item.kind === 'chair' && design.items.some(other => diningPair(design, item, other));
  return frontClearanceBox(seated ? { ...item, rotationDeg: item.rotationDeg + 180 } : item, distance);
}

export function findClearanceIssues(design: RoomDesign): ClearanceIssue[] {
  const issues: ClearanceIssue[] = [];
  const collisions = collidingIds(design.items,design.heightM);

  for (const item of design.items) {
    if (isNonCollidingKind(item.kind)) continue;
    if (itemOutOfBounds(design, item) || (canAdjustMount(item) && itemBaseYM(item,design.heightM)+item.heightM>design.heightM+1e-5)) {
      issues.push({ itemId: item.id, reason: 'bounds' });
    }
    if (collisions.has(item.id)) {
      issues.push({ itemId: item.id, reason: 'overlap' });
    }

    const catalog = getCatalogItem(item.kind);
    if (catalog.clearanceFrontM <= 0) continue;

    const front = frontClearanceBox(item, catalog.clearanceFrontM);
    const blockedByWall = clearanceOutOfBounds(design, item);
    const blockedByItem = design.items.some((other) => {
      if (other.id === item.id || collisionLayer(other.kind) !== collisionLayer(item.kind)) return false;
      return aabbOverlap(front, itemAabb(other), 0.02) && !diningPair(design, item, other);
    });
    if (blockedByWall || blockedByItem) {
      issues.push({ itemId: item.id, reason: 'front' });
    }
  }

  return issues;
}

export function frontClearanceBox(
  item: PlacedItem,
  clearanceM: number
): { minX: number; maxX: number; minY: number; maxY: number } {
  const box = itemAabb(item);
  const rad = (item.rotationDeg * Math.PI) / 180;
  const fx = Math.sin(rad);
  const fy = Math.cos(rad);
  if (Math.abs(fx) > Math.abs(fy)) {
    return fx > 0
      ? { minX: box.maxX, maxX: box.maxX + clearanceM, minY: box.minY, maxY: box.maxY }
      : { minX: box.minX - clearanceM, maxX: box.minX, minY: box.minY, maxY: box.maxY };
  }
  return fy > 0
    ? { minX: box.minX, maxX: box.maxX, minY: box.maxY, maxY: box.maxY + clearanceM }
    : { minX: box.minX, maxX: box.maxX, minY: box.minY - clearanceM, maxY: box.minY };
}

export function clampRoomDimensions(
  lengthM: number,
  widthM: number,
  heightM: number
): {
  lengthM: number;
  widthM: number;
  heightM: number;
} {
  return {
    lengthM: round2(clamp(lengthM, MIN_ROOM_M, MAX_ROOM_M)),
    widthM: round2(clamp(widthM, MIN_ROOM_M, MAX_ROOM_M)),
    heightM: round2(clamp(heightM, MIN_HEIGHT_M, MAX_HEIGHT_M)),
  };
}

/** Space reserved inside the room by the placement solver, independent of swing. */
export function openingClearance(design:RoomDesign, raw:RoomOpening) {
  const opening=clampOpening(design, raw);
  const { x, y, along } = openingStart(design, opening);
  const space = opening.kind === 'door' ? 0.5 : 0.02;
  const dx = along ? opening.widthM : opening.wall === 'east' ? -space : space;
  const dy = !along ? opening.widthM : opening.wall === 'south' ? -space : space;
  return {
    minX: Math.min(x, x + dx), maxX: Math.max(x, x + dx),
    minY: Math.min(y, y + dy), maxY: Math.max(y, y + dy),
  };
}

/** Keep valid positions. Reserve them before looking for space for displaced pieces. */
function fitItems(design: RoomDesign, checkFront: boolean, newItem?: PlacedItem): PlacedItem[] {
  const bounds = outlineBounds(roomOutline(design));
  const result = new Map<string, PlacedItem>();
  const occupied: { item:PlacedItem;layer: ReturnType<typeof collisionLayer>; box: ReturnType<typeof itemAabb>; front?: ReturnType<typeof itemAabb> }[] = [];
  const doors = design.openings.filter(o => o.kind === 'door').map(o => openingClearance(design,o));
  const reserve = (item: PlacedItem) => {
    result.set(item.id, item);
    const layer = collisionLayer(item.kind);
    if (layer === 'none') return;
    const front = furnitureClearanceBox(design, item) ?? undefined;
    occupied.push({ item, layer, box: itemAabb(item), front });
  };
  const ordered = [...design.items].sort((a, b) => b.widthM * b.depthM - a.widthM * a.depthM);
  const displaced: PlacedItem[] = [];
  if (newItem) {
    for (const existing of design.items) reserve(existing);
    displaced.push(newItem);
  } else if (checkFront) {
    // Fit large pieces first, including their working space, before filling gaps.
    displaced.push(...ordered);
  } else for (const original of ordered) {
    const item = attachesToWall(original) ? snapItemToWall(design, original) : original;
    const box = itemAabb(item);
    const layer = collisionLayer(item.kind);
    if (footprintInsideRoom(design, item) && !occupied.some(o => sameHeight(o.item,item,design.heightM) && aabbOverlap(box,o.box,o.layer==='wall'||layer==='wall'?1e-5:0.01)) &&
        !(layer === 'floor' && doors.some(d => aabbOverlap(box, d)))) {
      reserve(item);
    } else {
      displaced.push(item);
    }
  }

  for (const item of displaced) {
    const layer = collisionLayer(item.kind);
    const clearance = getCatalogItem(item.kind).clearanceFrontM;
    const { width, depth } = itemFootprint(item);
    const others = occupied.filter(o => sameHeight(o.item,item,design.heightM));
    const dining = item.kind === 'chair' || item.kind === 'dining-table';
    const reserved = dining ? occupied.map(o => o.item) : [];
    const attached = attachesToWall(item);
    let best: PlacedItem | undefined;
    let score = Infinity;
    // Include exact edges and the previous axes as well as a bounded grid for large rooms.
    const axis = (low: number, high: number, previous: number) => {
      const steps = Math.max(1, Math.min(32, Math.ceil((high - low) / 0.1)));
      return new Set([previous, ...Array.from({ length: steps + 1 }, (_, i) => round2(low + (high - low) * i / steps))]);
    };
    const xs = axis(bounds.minX + width / 2, bounds.maxX - width / 2, item.x);
    const ys = axis(bounds.minY + depth / 2, bounds.maxY - depth / 2, item.y);
    for (const point of roomOutline(design)) {
      xs.add(round2(point.x - width / 2)).add(round2(point.x + width / 2));
      ys.add(round2(point.y - depth / 2)).add(round2(point.y + depth / 2));
    }
    candidates: for (const x of xs) for (const y of ys) {
      const draft = { ...item, x, y };
      const candidate = attached ? snapItemToWall(design, draft) : draft;
      let cost = Math.hypot(candidate.x - item.x, candidate.y - item.y);
      if (cost >= score || !footprintInsideRoom(design, candidate)) continue;
      const box = itemAabb(candidate);
      if (others.some(o => aabbOverlap(box, o.box,o.layer==='wall'||layer==='wall'?1e-5:0.01))) continue;
      if (layer === 'floor' && doors.some(d => aabbOverlap(box, d))) cost += 50;
      if (item.kind === 'fridge' && cost > 0) {
        const toWall = Math.min(box.minX - bounds.minX, bounds.maxX - box.maxX, box.minY - bounds.minY, bounds.maxY - box.maxY);
        if (toWall > 0.05) cost += 1.5;
      }
      const paired = (other: PlacedItem) => dining && diningPair(design, candidate, other, reserved);
      if (others.some(o => o.front && aabbOverlap(o.front, box, 0.02) && !paired(o.item))) cost += 3;
      if (clearance) {
        const front = frontClearanceBox(candidate, clearance);
        if (clearanceOutOfBounds(design, candidate) ||
            others.some(o => aabbOverlap(front, o.box, 0.02) && !paired(o.item))) cost += 3;
      }
      if (cost < score) {
        best = candidate;
        score = cost;
        if (score === 0) break candidates;
      }
    }
    // Never resize or remove furniture to hide an impossible fit. Keep the editor warning.
    reserve(best ?? { ...item, ...snapItemPosition(design, item, item.x, item.y) });
  }
  return newItem ? [result.get(newItem.id)!] : design.items.map(item => result.get(item.id)!);
}

export function placeAdditionalItem(design: RoomDesign, item: PlacedItem): PlacedItem {
  return fitItems(design, true, item)[0];
}

export function constrainItemsToRoom(design: RoomDesign): PlacedItem[] {
  const preferred = fitItems(design, true);
  // Never trade a physical collision for a little more space in front of a cabinet.
  if (!findCollisions(preferred,design.heightM).length) return preferred;
  const fallback = fitItems(design, false);
  return findCollisions(fallback,design.heightM).length < findCollisions(preferred,design.heightM).length ? fallback : preferred;
}
