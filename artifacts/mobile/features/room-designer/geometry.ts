import { getCatalogItem } from './catalog';
import { isInstallationKind, isWallMountedKind, snapItemToWall, snapsToWall } from './placement';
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
  const snapped = ((Math.round(deg / step) * step) % 360 + 360) % 360;
  return snapped;
}

export function itemFootprint(item: PlacedItem): { width: number; depth: number } {
  const rad = (item.rotationDeg * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));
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
  return a.minX < b.maxX - epsilon && a.maxX > b.minX + epsilon && a.minY < b.maxY - epsilon && a.maxY > b.minY + epsilon;
}

export function openingAreaM2(opening: RoomOpening): number {
  return Math.max(0, opening.widthM) * Math.max(0, opening.heightM);
}

export function computeRoomAreas(design: Pick<RoomDesign, 'lengthM' | 'widthM' | 'heightM' | 'openings'>): RoomAreas {
  const floorM2 = round2(design.lengthM * design.widthM);
  const perimeterM = round2(2 * (design.lengthM + design.widthM));
  const grossWallM2 = round2(perimeterM * design.heightM);
  const openingM2 = round2(design.openings.reduce((sum, opening) => sum + openingAreaM2(opening), 0));
  const netWallM2 = round2(Math.max(0, grossWallM2 - openingM2));
  return {
    floorM2,
    ceilingM2: floorM2,
    perimeterM,
    grossWallM2,
    openingM2,
    netWallM2,
  };
}

export function wallLength(design: Pick<RoomDesign, 'lengthM' | 'widthM'>, wall: WallId): number {
  return wall === 'north' || wall === 'south' ? design.lengthM : design.widthM;
}

export function clampOpening(
  design: Pick<RoomDesign, 'lengthM' | 'widthM' | 'heightM'>,
  opening: RoomOpening
): RoomOpening {
  const length = wallLength(design, opening.wall);
  const widthM = clamp(opening.widthM, 0.5, Math.max(0.5, length - 0.2));
  const heightM = clamp(opening.heightM, 0.6, Math.max(0.6, design.heightM - 0.1));
  const maxSill = Math.max(0, design.heightM - heightM);
  const sillM = opening.kind === 'door' ? 0 : clamp(opening.sillM, 0, maxSill);
  const offsetM = clamp(opening.offsetM, 0.05, Math.max(0.05, length - widthM - 0.05));
  return { ...opening, widthM: round2(widthM), heightM: round2(heightM), sillM: round2(sillM), offsetM: round2(offsetM) };
}

export function snapValue(value: number, gridM: number): number {
  if (gridM <= 0) return value;
  return Math.round(value / gridM) * gridM;
}

export function snapItemPosition(
  design: RoomDesign,
  item: PlacedItem,
  x: number,
  y: number
): { x: number; y: number } {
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
  return {
    x: round2(clamp(nextX, halfW, Math.max(halfW, design.lengthM - halfW))),
    y: round2(clamp(nextY, halfD, Math.max(halfD, design.widthM - halfD))),
  };
}

export function findCollisions(items: readonly PlacedItem[]): CollisionHit[] {
  const hits: CollisionHit[] = [];
  for (let i = 0; i < items.length; i++) {
    const a = items[i];
    const layerA = collisionLayer(a.kind);
    if (layerA === 'none') continue;
    const boxA = itemAabb(a);
    for (let j = i + 1; j < items.length; j++) {
      const b = items[j];
      if (collisionLayer(b.kind) !== layerA) continue;
      if (aabbOverlap(boxA, itemAabb(b))) {
        hits.push({ itemId: a.id, otherId: b.id });
      }
    }
  }
  return hits;
}

export function collidingIds(items: readonly PlacedItem[]): Set<string> {
  const ids = new Set<string>();
  for (const hit of findCollisions(items)) {
    ids.add(hit.itemId);
    ids.add(hit.otherId);
  }
  return ids;
}

export function itemOutOfBounds(design: Pick<RoomDesign, 'lengthM' | 'widthM'>, item: PlacedItem): boolean {
  const box = itemAabb(item);
  return box.minX < -0.01 || box.minY < -0.01 || box.maxX > design.lengthM + 0.01 || box.maxY > design.widthM + 0.01;
}

export function clearanceOutOfBounds(design: RoomDesign, item: PlacedItem): boolean {
  const catalog = getCatalogItem(item.kind);
  if (catalog.clearanceFrontM <= 0) return false;
  const front = frontClearanceBox(item, catalog.clearanceFrontM);
  return front.minX < -0.01 || front.minY < -0.01 || front.maxX > design.lengthM + 0.01 || front.maxY > design.widthM + 0.01;
}

export function findClearanceIssues(design: RoomDesign): ClearanceIssue[] {
  const issues: ClearanceIssue[] = [];
  const collisions = collidingIds(design.items);

  for (const item of design.items) {
    if (isNonCollidingKind(item.kind)) continue;
    const box = itemAabb(item);
    if (box.minX < -0.001 || box.minY < -0.001 || box.maxX > design.lengthM + 0.001 || box.maxY > design.widthM + 0.001) {
      issues.push({ itemId: item.id, reason: 'bounds' });
    }
    if (collisions.has(item.id)) {
      issues.push({ itemId: item.id, reason: 'overlap' });
    }

    const catalog = getCatalogItem(item.kind);
    if (catalog.clearanceFrontM <= 0) continue;

    const front = frontClearanceBox(item, catalog.clearanceFrontM);
    const blockedByWall =
      front.minX < 0 || front.minY < 0 || front.maxX > design.lengthM || front.maxY > design.widthM;
    const blockedByItem = design.items.some((other) => {
      if (other.id === item.id || collisionLayer(other.kind) !== collisionLayer(item.kind)) return false;
      return aabbOverlap(front, itemAabb(other), 0.02);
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

export function clampRoomDimensions(lengthM: number, widthM: number, heightM: number): {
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

export function constrainItemsToRoom(design: RoomDesign): PlacedItem[] {
  return design.items.map((item) => {
    const snapped = snapItemPosition(design, item, item.x, item.y);
    const placed = { ...item, x: snapped.x, y: snapped.y };
    return snapsToWall(item.kind) ? snapItemToWall(design, placed) : placed;
  });
}
