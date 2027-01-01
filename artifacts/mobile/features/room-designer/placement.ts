import { isDevice } from './electric-kind';
import { pointInPolygon, roomOutline, roomShapeOf, wallSegments } from './room-shape';
import { basinAdjustable, basinBase } from './basin';
import type { FurnitureKind, InstallationCounts, PlacedItem, RoomDesign, WallId } from '@/types/room-designer';

export const WALL_MOUNTED_KINDS: readonly FurnitureKind[] = [
  'wall-tv',
  'mirror',
  'towel-radiator',
  'wall-radiator',
  'wall-cabinet',
  'range-hood',
];

export const INSTALLATION_KINDS: readonly FurnitureKind[] = [
  'outlet',
  'light-switch',
  'ceiling-light-point',
  'wall-light-point',
];

const WALL_INSTALLATION_KINDS: readonly FurnitureKind[] = ['outlet', 'light-switch', 'wall-light-point'];

const MOUNT_CENTER_M: Partial<Record<FurnitureKind, number>> = {
  'wall-tv': 1.18,
  mirror: 1.48,
  'towel-radiator': 1.05,
  'wall-cabinet': 1.78,
  'range-hood': 1.72,
  outlet: 0.3,
  'light-switch': 1.1,
  'wall-light-point': 1.85,
};

export function isWallMountedKind(kind: FurnitureKind): boolean {
  return (WALL_MOUNTED_KINDS as readonly string[]).includes(kind);
}

export function canAdjustMount(item: Pick<PlacedItem, 'kind'|'heightM'|'model'|'mountM'>) {
  return isWallMountedKind(item.kind) || isDevice(item.kind) || basinAdjustable(item);
}

export function attachesToWall(item: PlacedItem) {
  return snapsToWall(item.kind) || basinAdjustable(item);
}

export function isInstallationKind(kind: FurnitureKind): boolean {
  return (INSTALLATION_KINDS as readonly string[]).includes(kind);
}

export function isWallInstallationKind(kind: FurnitureKind): boolean {
  return (WALL_INSTALLATION_KINDS as readonly string[]).includes(kind);
}

export function isCeilingKind(kind: FurnitureKind): boolean {
  return kind === 'ceiling-lamp' || kind === 'ceiling-light-point';
}

export function snapsToWall(kind: FurnitureKind): boolean {
  return isWallMountedKind(kind) || isWallInstallationKind(kind);
}

export function mountCenterM(kind: FurnitureKind, roomHeightM: number, itemHeightM: number): number {
  if (isCeilingKind(kind)) return roomHeightM;
  if (kind === 'wall-radiator') return Math.min(roomHeightM-itemHeightM/2,itemHeightM/2+0.1);
  const preset = MOUNT_CENTER_M[kind];
  if (preset != null) return Math.min(roomHeightM - itemHeightM / 2 - 0.05, Math.max(itemHeightM / 2 + 0.08, preset));
  return itemHeightM / 2;
}

export function itemBaseYM(item: PlacedItem, roomHeightM: number): number {
  if (isCeilingKind(item.kind)) return roomHeightM;
  if (item.kind === 'washbasin') return basinBase(item);
  if ((isWallMountedKind(item.kind) || isDevice(item.kind)) && item.mountM!=null && Number.isFinite(item.mountM) && item.mountM>=0) return item.mountM;
  if (snapsToWall(item.kind) || item.kind === 'wall-tv') {
    return Math.max(0.04, mountCenterM(item.kind, roomHeightM, item.heightM) - item.heightM / 2);
  }
  return 0;
}

export function nearestWall(design: Pick<RoomDesign, 'lengthM' | 'widthM'>, x: number, y: number): WallId {
  const distances: Array<{ wall: WallId; dist: number }> = [
    { wall: 'north', dist: y },
    { wall: 'south', dist: design.widthM - y },
    { wall: 'west', dist: x },
    { wall: 'east', dist: design.lengthM - x },
  ];
  distances.sort((a, b) => a.dist - b.dist);
  return distances[0].wall;
}

export function rotationForWall(wall: WallId): number {
  if (wall === 'north') return 0;
  if (wall === 'west') return 90;
  if (wall === 'south') return 180;
  return 270;
}

export function wallForAttachedItem(item: Pick<PlacedItem, 'kind' | 'rotationDeg'>): WallId | null {
  if (!snapsToWall(item.kind)) return null;
  return wallForRotation(item.rotationDeg);
}

export function itemHiddenByCutaway(
  item: Pick<PlacedItem, 'kind' | 'rotationDeg'>,
  hiddenWalls: readonly WallId[]
): boolean {
  const wall = wallForAttachedItem(item);
  return wall != null && hiddenWalls.includes(wall);
}

export function kitchenCounterVariant(
  item: Pick<PlacedItem, 'id' | 'kind' | 'variant'>,
  items: readonly Pick<PlacedItem, 'id' | 'kind' | 'variant'>[]
): 'cook' | 'prep' | null {
  if (item.kind !== 'kitchen-counter') return null;
  if (item.variant === 'cook' || item.variant === 'prep') return item.variant;
  const counters = items.filter((entry) => entry.kind === 'kitchen-counter');
  if (counters.some((entry) => entry.variant === 'cook')) return 'prep';
  return counters[0]?.id === item.id ? 'cook' : 'prep';
}

export function nextKitchenCounterVariant(
  items: readonly Pick<PlacedItem, 'id' | 'kind' | 'variant'>[]
): 'cook' | 'prep' {
  return items.some((item) => kitchenCounterVariant(item, items) === 'cook') ? 'prep' : 'cook';
}

export function wallForRotation(rotationDeg: number): WallId {
  const snapped = ((Math.round(rotationDeg / 90) * 90) % 360 + 360) % 360;
  if (snapped === 90) return 'west';
  if (snapped === 180) return 'south';
  if (snapped === 270) return 'east';
  return 'north';
}

export function snapItemToWall(
  design: Pick<RoomDesign, 'lengthM' | 'widthM'> & Partial<Pick<RoomDesign, 'shape' | 'cutout' | 'niche'>>,
  item: PlacedItem,
  wall = nearestWall(design, item.x, item.y)
): PlacedItem {
  if (roomShapeOf(design) !== 'rect') {
    return snapItemToOutline(design, item);
  }
  const inset = item.kind==='mirror' ? item.depthM/2 : Math.max(0.04, item.depthM / 2);
  const halfW = item.widthM / 2;
  if (wall === 'north') {
    return {
      ...item,
      rotationDeg: 0,
      x: clampAlong(item.x, halfW, design.lengthM),
      y: inset,
    };
  }
  if (wall === 'south') {
    return {
      ...item,
      rotationDeg: 180,
      x: clampAlong(item.x, halfW, design.lengthM),
      y: design.widthM - inset,
    };
  }
  if (wall === 'west') {
    return {
      ...item,
      rotationDeg: 90,
      x: inset,
      y: clampAlong(item.y, halfW, design.widthM),
    };
  }
  return {
    ...item,
    rotationDeg: 270,
    x: design.lengthM - inset,
    y: clampAlong(item.y, halfW, design.widthM),
  };
}

function clampAlong(value: number, half: number, length: number): number {
  return Math.min(length - half - 0.04, Math.max(half + 0.04, value));
}

function snapItemToOutline(
  design: Pick<RoomDesign, 'lengthM' | 'widthM'> & Partial<Pick<RoomDesign, 'shape' | 'cutout' | 'niche'>>,
  item: PlacedItem
): PlacedItem {
  const outline = roomOutline(design);
  const segments = wallSegments(design);
  let best = segments[0];
  let bestDist = Infinity;
  for (const segment of segments) {
    const dx = segment.x2 - segment.x1;
    const dy = segment.y2 - segment.y1;
    const len2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((item.x - segment.x1) * dx + (item.y - segment.y1) * dy) / len2));
    const dist = Math.hypot(item.x - (segment.x1 + dx * t), item.y - (segment.y1 + dy * t));
    if (dist < bestDist) {
      best = segment;
      bestDist = dist;
    }
  }
  const dx = best.x2 - best.x1;
  const dy = best.y2 - best.y1;
  const len = Math.hypot(dx, dy) || 1;
  let nx = dy / len;
  let ny = -dx / len;
  const mx = (best.x1 + best.x2) / 2;
  const my = (best.y1 + best.y2) / 2;
  if (!pointInPolygon(mx + nx * 0.08, my + ny * 0.08, outline)) {
    nx = -nx;
    ny = -ny;
  }
  const inset = item.kind==='mirror' ? item.depthM/2 : Math.max(0.04, item.depthM / 2);
  const along = Math.max(0.08, Math.min(len - 0.08, ((item.x - best.x1) * dx + (item.y - best.y1) * dy) / len));
  const rotationDeg = Math.abs(nx) > Math.abs(ny) ? (nx > 0 ? 90 : 270) : ny > 0 ? 0 : 180;
  return {
    ...item,
    rotationDeg,
    x: best.x1 + (dx / len) * along + nx * inset,
    y: best.y1 + (dy / len) * along + ny * inset,
  };
}

export function countInstallations(items: readonly PlacedItem[]): InstallationCounts {
  return {
    outlets: items.filter((item) => item.kind === 'outlet').length,
    switches: items.filter((item) => item.kind === 'light-switch').length,
    lightPoints: items.filter((item) => item.kind === 'ceiling-light-point' || item.kind === 'wall-light-point').length,
  };
}

function polishCount(count: number, one: string, few: string, many: string): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (count === 1) return `${count} ${one}`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} ${few}`;
  return `${count} ${many}`;
}

export function formatInstallationSummary(counts: InstallationCounts): string {
  return [
    polishCount(counts.outlets, 'gniazdko', 'gniazdka', 'gniazdek'),
    polishCount(counts.switches, 'włącznik', 'włączniki', 'włączników'),
    polishCount(counts.lightPoints, 'punkt świetlny', 'punkty świetlne', 'punktów świetlnych'),
  ].join(' · ');
}

export function visiblePlanItems(design: RoomDesign): PlacedItem[] {
  if (design.showInstallations) return [...design.items];
  return design.items.filter((item) => !isInstallationKind(item.kind));
}
