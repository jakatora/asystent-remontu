import type { RoomDesign, WallId } from '@/types/room-designer';

export type RoomShapeKind = 'rect' | 'l' | 'niche';

export interface RoomCutout {
  readonly corner: 'ne' | 'nw' | 'se' | 'sw';
  readonly lengthM: number;
  readonly widthM: number;
}

export interface RoomNiche {
  readonly wall: WallId;
  readonly offsetM: number;
  readonly widthM: number;
  readonly depthM: number;
}

export interface RoomPoint {
  readonly x: number;
  readonly y: number;
}

export interface WallSegment {
  readonly id: string;
  readonly wall: WallId;
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function roomShapeOf(design: Pick<RoomDesign, 'shape'>): RoomShapeKind {
  return design.shape === 'l' || design.shape === 'niche' ? design.shape : 'rect';
}

export function roomOutline(
  design: Pick<RoomDesign, 'lengthM' | 'widthM' | 'shape' | 'cutout' | 'niche'>
): RoomPoint[] {
  const L = design.lengthM;
  const W = design.widthM;
  if (design.shape === 'l' && design.cutout) {
    const cutL = Math.min(L - 0.8, Math.max(0.6, design.cutout.lengthM));
    const cutW = Math.min(W - 0.8, Math.max(0.6, design.cutout.widthM));
    if (design.cutout.corner === 'se')
      return [
        { x: 0, y: 0 },
        { x: L, y: 0 },
        { x: L, y: W - cutW },
        { x: L - cutL, y: W - cutW },
        { x: L - cutL, y: W },
        { x: 0, y: W },
      ];
    if (design.cutout.corner === 'sw')
      return [
        { x: 0, y: 0 },
        { x: L, y: 0 },
        { x: L, y: W },
        { x: cutL, y: W },
        { x: cutL, y: W - cutW },
        { x: 0, y: W - cutW },
      ];
    if (design.cutout.corner === 'ne')
      return [
        { x: 0, y: 0 },
        { x: L - cutL, y: 0 },
        { x: L - cutL, y: cutW },
        { x: L, y: cutW },
        { x: L, y: W },
        { x: 0, y: W },
      ];
    return [
      { x: cutL, y: 0 },
      { x: L, y: 0 },
      { x: L, y: W },
      { x: 0, y: W },
      { x: 0, y: cutW },
      { x: cutL, y: cutW },
    ];
  }
  if (design.shape === 'niche' && design.niche) {
    const depth = Math.min(1.2, Math.max(0.35, design.niche.depthM));
    const width = Math.min(
      (design.niche.wall === 'north' || design.niche.wall === 'south' ? L : W) - 0.6,
      Math.max(0.5, design.niche.widthM)
    );
    const offset = Math.min(
      (design.niche.wall === 'north' || design.niche.wall === 'south' ? L : W) - width - 0.2,
      Math.max(0.2, design.niche.offsetM)
    );
    if (design.niche.wall === 'north') {
      return [
        { x: 0, y: 0 },
        { x: offset, y: 0 },
        { x: offset, y: -depth },
        { x: offset + width, y: -depth },
        { x: offset + width, y: 0 },
        { x: L, y: 0 },
        { x: L, y: W },
        { x: 0, y: W },
      ];
    }
    if (design.niche.wall === 'south') {
      return [
        { x: 0, y: 0 },
        { x: L, y: 0 },
        { x: L, y: W },
        { x: offset + width, y: W },
        { x: offset + width, y: W + depth },
        { x: offset, y: W + depth },
        { x: offset, y: W },
        { x: 0, y: W },
      ];
    }
    if (design.niche.wall === 'east') {
      return [
        { x: 0, y: 0 },
        { x: L, y: 0 },
        { x: L, y: offset },
        { x: L + depth, y: offset },
        { x: L + depth, y: offset + width },
        { x: L, y: offset + width },
        { x: L, y: W },
        { x: 0, y: W },
      ];
    }
    return [
      { x: 0, y: 0 },
      { x: L, y: 0 },
      { x: L, y: W },
      { x: 0, y: W },
      { x: 0, y: offset + width },
      { x: -depth, y: offset + width },
      { x: -depth, y: offset },
      { x: 0, y: offset },
    ];
  }
  return [
    { x: 0, y: 0 },
    { x: L, y: 0 },
    { x: L, y: W },
    { x: 0, y: W },
  ];
}

export function polygonArea(points: readonly RoomPoint[]): number {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum) / 2;
}

export function polygonCentroid(points: readonly RoomPoint[]): RoomPoint {
  let area = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const cross = a.x * b.y - b.x * a.y;
    area += cross;
    cx += (a.x + b.x) * cross;
    cy += (a.y + b.y) * cross;
  }
  if (Math.abs(area) < 1e-6) {
    return {
      x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
      y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
    };
  }
  return { x: cx / (3 * area), y: cy / (3 * area) };
}

export function polygonPerimeter(points: readonly RoomPoint[]): number {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    sum += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return sum;
}

export function distanceToOutline(x: number, y: number, points: readonly RoomPoint[]): number {
  let best = Infinity;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / len2));
    best = Math.min(best, Math.hypot(x - (a.x + dx * t), y - (a.y + dy * t)));
  }
  return best;
}

export function pointInRoom(x: number, y: number, points: readonly RoomPoint[], toleranceM = 0.03): boolean {
  return pointInPolygon(x, y, points) || distanceToOutline(x, y, points) <= toleranceM;
}

export function outlineBounds(points: readonly RoomPoint[]): {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
} {
  return {
    minX: Math.min(...points.map((point) => point.x)),
    maxX: Math.max(...points.map((point) => point.x)),
    minY: Math.min(...points.map((point) => point.y)),
    maxY: Math.max(...points.map((point) => point.y)),
  };
}

export function pointInPolygon(x: number, y: number, points: readonly RoomPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const xi = points[i].x;
    const yi = points[i].y;
    const xj = points[j].x;
    const yj = points[j].y;
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 0.0) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function wallSegments(
  design: Pick<RoomDesign, 'lengthM' | 'widthM' | 'shape' | 'cutout' | 'niche'>
): WallSegment[] {
  const points = roomOutline(design);
  return points.map((point, index) => {
    const next = points[(index + 1) % points.length];
    const dx = next.x - point.x;
    const dy = next.y - point.y;
    // Outlines wind clockwise in plan coordinates. A niche has two returns
    // facing opposite directions even if both lie in the same half of the plan.
    const wall: WallId = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'north' : 'south') : dy > 0 ? 'east' : 'west';
    return { id: `seg-${index}`, wall, x1: point.x, y1: point.y, x2: next.x, y2: next.y };
  });
}

type Plan = Pick<RoomDesign, 'lengthM' | 'widthM' | 'shape' | 'cutout' | 'niche'>;
export function mainSegment(design: Plan, wall: WallId) {
  const segments = wallSegments(design).filter((s) => s.wall === wall);
  const span = (s: WallSegment) => Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
  return segments.reduce((longest, s) => (span(s) > span(longest) ? s : longest));
}

export function shapedWallLength(design: Plan, wall: WallId) {
  const s = mainSegment(design, wall);
  return Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
}

// Openings are measured from the smaller coordinate of the longest uninterrupted run.
export function openingStart(design: Plan, opening: { wall: WallId; offsetM: number }) {
  const s = mainSegment(design, opening.wall);
  const along = opening.wall === 'north' || opening.wall === 'south';
  return {
    x: Math.min(s.x1, s.x2) + (along ? opening.offsetM : 0),
    y: Math.min(s.y1, s.y2) + (along ? 0 : opening.offsetM),
    along,
  };
}

export function roomFloorAreaM2(design: Pick<RoomDesign, 'lengthM' | 'widthM' | 'shape' | 'cutout' | 'niche'>): number {
  return round2(polygonArea(roomOutline(design)));
}

export function roomPerimeterM(design: Pick<RoomDesign, 'lengthM' | 'widthM' | 'shape' | 'cutout' | 'niche'>): number {
  return round2(polygonPerimeter(roomOutline(design)));
}

export function defaultCutout(lengthM: number, widthM: number): RoomCutout {
  return { corner: 'se', lengthM: round2(Math.max(0.8, lengthM * 0.38)), widthM: round2(Math.max(0.8, widthM * 0.38)) };
}

export function defaultNiche(lengthM: number): RoomNiche {
  return { wall: 'north', offsetM: round2(Math.max(0.4, lengthM * 0.35)), widthM: 0.9, depthM: 0.45 };
}
