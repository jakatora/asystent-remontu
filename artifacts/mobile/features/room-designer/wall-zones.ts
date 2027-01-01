import type { RoomDesign, WallId, WallTileZone } from '@/types/room-designer';
import { getFinishProduct, resolveWallMaterial } from './finish-catalog';
import { wallNetM2 } from './geometry';
import { mainSegment, shapedWallLength, type WallSegment } from './room-shape';
import { asFinish } from './store-finishes';
import { resolveWallSurface, WALL_IDS } from './walls';
import { wallTileHeightM } from './tile-layout';

export function tiledSides(d: RoomDesign, side: WallId | 'all') {
  return (side === 'all' ? WALL_IDS : [side]).filter(
    (w) => (resolveWallMaterial(d, w)?.wallFinish ?? resolveWallSurface(d, w).finish) === 'tiles'
  );
}
export function zonePaint(d: RoomDesign, id?: string) {
  if (!id) return;
  const product = getFinishProduct(id) ?? asFinish(d.tiles?.find((t) => t.id === id));
  if (
    product?.wallFinish === 'paint' &&
    product.appliesTo !== 'floor' &&
    !(product.dryOnly && d.roomType === 'lazienka')
  )
    return product;
}
export function zoneSettings(d: RoomDesign, side: WallId): WallTileZone {
  return d.wallTileZones?.[side] ?? { bottomM: 0, topM: d.wallTileHeightM ? wallTileHeightM(d) : undefined };
}
function valid(value: unknown): value is WallTileZone {
  if (!value || typeof value !== 'object') return false;
  const { bottomM, topM, startM, endM, paintId } = value as WallTileZone;
  const size = (n: number) => Number.isFinite(n) && n >= 0 && n <= 100;
  return (
    size(bottomM) &&
    (topM === undefined || (size(topM) && topM > bottomM)) &&
    ((startM === undefined && endM === undefined) ||
      (startM !== undefined && endM !== undefined && size(startM) && size(endM) && endM > startM)) &&
    (paintId === undefined || (typeof paintId === 'string' && paintId.length > 0 && paintId.length <= 850))
  );
}
export function readWallZones(raw: unknown): RoomDesign['wallTileZones'] {
  if (!raw || typeof raw !== 'object') return;
  const result: NonNullable<RoomDesign['wallTileZones']> = {};
  for (const w of WALL_IDS) {
    const value = (raw as Record<string, unknown>)[w];
    if (valid(value)) {
      const { bottomM, topM, startM, endM, paintId } = value;
      result[w] = { bottomM, topM, startM, endM, paintId };
    }
  }
  return Object.keys(result).length ? result : undefined;
}
export function zoneFits(d: RoomDesign, wall: WallId, z: WallTileZone) {
  return (
    valid(z) &&
    z.bottomM < d.heightM &&
    (z.topM ?? d.heightM) <= d.heightM + 1e-8 &&
    (z.endM === undefined || z.endM <= shapedWallLength(d, wall) + 1e-8)
  );
}
// Intersect both axes before subtracting holes. Subtracting the net portion below
// the sill also handles a door and a window overlapping at different elevations.
export function zoneArea(d: RoomDesign, wall: WallId, z = zoneSettings(d, wall)) {
  const full = wallNetM2(d, wall);
  const height = d.heightM;
  const span = z.startM != null && z.endM != null ? { startM: z.startM, endM: z.endM } : undefined;
  const upper = wallNetM2(d, wall, z.topM ?? height, span);
  const lower = z.bottomM > 0 ? wallNetM2(d, wall, z.bottomM, span) : 0;
  const tiles = Math.min(full, Math.max(0, upper - lower));
  return { tiles, paint: Math.max(0, full - tiles), full };
}
export function zoneTotals(d: RoomDesign, sides: readonly WallId[], proposal?: WallTileZone) {
  let tiles = 0,
    paint = 0;
  for (const wall of sides) {
    const area = zoneArea(d, wall, proposal);
    tiles += area.tiles;
    paint += area.paint;
  }
  return { tiles, paint };
}

export const paintBase = '#F8FAFC';
// If the wall had a real paint selected, keep it as the background for a
// backsplash. Replacing tiles with another full finish clears that wall's crop.
export function zonesAfterFinish(d: RoomDesign, finish: RoomDesign['wallFinish'], side?: WallId) {
  const next = { ...d.wallTileZones };
  for (const w of side ? [side] : WALL_IDS) {
    if (finish !== 'tiles') delete next[w];
    else {
      const current = resolveWallMaterial(d, w);
      if (current?.wallFinish === 'paint') next[w] = { ...zoneSettings(d, w), paintId: current.id };
    }
  }
  return Object.keys(next).length ? next : undefined;
}
export type WallPatch = { x: number; y: number; width: number; height: number; outside: boolean };
// Rectangles in elevation, measured left to right in plan coordinates. Each patch
// has its own UV domain, so the 3D pattern cannot stretch into the painted part.
export function wallPatches(d: RoomDesign, wall: WallId, width: number, segmentId?: string): WallPatch[] {
  const parts: WallPatch[] = [];
  const h = d.heightM;
  const add = (x: number, y: number, w: number, ht: number, outside: boolean) => {
    if (w > 1e-8 && ht > 1e-8) parts.push({ x, y, width: w, height: ht, outside });
  };
  if (!tiledSides(d, wall).length) {
    add(0, 0, width, h, false);
    return parts;
  }
  const zone = zoneSettings(d, wall);
  if (zone.startM != null && segmentId && mainSegment(d, wall).id !== segmentId) {
    add(0, 0, width, h, true);
    return parts;
  }
  const left = Math.min(zone.startM ?? 0, width);
  const right = Math.min(zone.endM ?? width, width);
  const y = Math.min(zone.bottomM, h);
  const top = Math.min(zone.topM ?? h, h);
  add(left, y, right - left, top - y, false);
  add(0, 0, width, y, true);
  add(0, top, width, h - top, true);
  add(0, y, left, top - y, true);
  add(right, y, width - right, top - y, true);
  return parts;
}

export function wallFaces(d: RoomDesign, s: WallSegment) {
  const across = s.wall === 'north' || s.wall === 'south';
  const surface = resolveWallSurface(d, s.wall);
  const material = resolveWallMaterial(d, s.wall);
  const paint = zonePaint(d, zoneSettings(d, s.wall).paintId);
  const length = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
  return wallPatches(d, s.wall, length, s.id).map((p) => {
    const along = p.x + p.width / 2;
    return {
      ...p,
      across,
      cx: Math.min(s.x1, s.x2) + (across ? along : 0),
      cy: p.y + p.height / 2,
      cz: Math.min(s.y1, s.y2) + (across ? 0 : along),
      product: p.outside ? paint : material,
      color: p.outside ? (paint?.color ?? paintBase) : surface.color,
      finish: p.outside ? ('paint' as const) : surface.finish,
    };
  });
}
