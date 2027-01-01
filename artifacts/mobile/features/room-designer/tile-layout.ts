import { readMosaicRates } from './grout';
import type { FinishProduct } from './finish-catalog';
import type { RoomDesign, TileDirection, TileGrid, TileOffset } from '@/types/room-designer';

export interface TileRect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export function orientedTileSize(
  product: Pick<FinishProduct, 'tileWM' | 'tileHM'>,
  direction: TileDirection | undefined
): { w: number; h: number } {
  if (direction === 'wpoprzek') return { w: product.tileHM, h: product.tileWM };
  return { w: product.tileWM, h: product.tileHM };
}

export function offsetFraction(offset: TileOffset | undefined): number {
  if (offset === '1/2') return 0.5;
  if (offset === '1/3') return 1 / 3;
  return 0;
}

export const GROUT = {
  light: { label: 'Biała', color: '#EEECE4' },
  sand: { label: 'Jasnobeżowa', color: '#D9C6A7' },
  grey: { label: 'Szara', color: '#8D9297' },
  graphite: { label: 'Grafitowa', color: '#34393E' },
} as const;

export const INITIAL_GRID: TileGrid = { centered: false, jointMm: 0, grout: 'grey' };
export function readTileGrid(raw: unknown): TileGrid | undefined {
  if (!raw || typeof raw !== 'object') return;
  const { centered, jointMm, grout, depthMm } = raw as TileGrid;
  if (
    typeof centered !== 'boolean' ||
    !Number.isInteger(jointMm) ||
    jointMm < 0 ||
    jointMm > 12 ||
    (depthMm != null &&
      (!Number.isFinite(depthMm) || depthMm < 0.5 || depthMm > 30 || !Number.isInteger(2 * depthMm))) ||
    typeof grout !== 'string' ||
    !Object.prototype.hasOwnProperty.call(GROUT, grout)
  )
    return;
  const mosaicRates = readMosaicRates((raw as TileGrid).mosaicRates);
  return { centered, jointMm, grout, depthMm: depthMm ?? undefined, ...(mosaicRates && {mosaicRates}) };
}

// Centre the full run including its internal joints. A barely over-long run thus
// has two substantial edge pieces instead of one sliver at the end.
export function gridOrigin(length: number, size: number, gap: number, centered: boolean) {
  if (!centered) return 0;
  const count = Math.max(1, Math.ceil((length + gap) / (size + gap) - 1e-9));
  return (length - (count * size + (count - 1) * gap)) / 2;
}

export function rowOffset(row: number, offset: TileOffset | undefined) {
  return offset === '1/3' ? (row % 3) / 3 : offset === '1/2' ? (row % 2) / 2 : 0;
}

/** Grid coordinates are relative to the upper left of the surface or tile zone.
 * Return actual tile faces. There is no perimeter joint or assumed saw kerf. */
export function layoutTiles(
  surfaceWM: number,
  surfaceHM: number,
  tileWM: number,
  tileHM: number,
  offset: TileOffset | undefined = 'brak',
  grid?: TileGrid
): TileRect[] {
  if (![tileWM, tileHM, surfaceWM, surfaceHM].every((n) => Number.isFinite(n) && n > 0)) return [];
  const gap = (grid?.jointMm ?? 0) / 1000;
  if (!Number.isFinite(gap) || gap < 0) return [];
  const dx = tileWM + gap,
    dy = tileHM + gap;
  const cols = Math.ceil(surfaceWM / dx) + 2,
    rows = Math.ceil(surfaceHM / dy) + 1;
  if (rows * cols > 100000) return [];
  const originX = gridOrigin(surfaceWM, tileWM, gap, !!grid?.centered);
  const originY = gridOrigin(surfaceHM, tileHM, gap, !!grid?.centered);
  const rects: TileRect[] = [];
  for (let row = 0; row < rows; row++) {
    const y = originY + row * dy;
    if (y >= surfaceHM - 1e-8) break;
    const top = Math.max(0, y);
    const h = Math.min(surfaceHM, y + tileHM) - top;
    const start = originX - rowOffset(row, offset) * dx;
    for (let col = 0; col < cols; col++) {
      const x = start + col * dx;
      if (x >= surfaceWM - 1e-8) break;
      const left = Math.max(0, x);
      const w = Math.min(surfaceWM, x + tileWM) - left;
      if (w > 1e-8 && h > 1e-8) rects.push({ x: left, y: top, w, h });
    }
  }
  return rects;
}

export function wallTileHeightM(design: Pick<RoomDesign, 'heightM' | 'wallTileHeightM'>): number {
  const requested = design.wallTileHeightM;
  if (requested == null || requested <= 0) return design.heightM;
  return Math.min(design.heightM, requested);
}

export function tiledWallAreaM2(design: RoomDesign, netWallM2: number): number {
  const height = wallTileHeightM(design);
  if (height >= design.heightM - 0.001) return netWallM2;
  return Math.round(netWallM2 * (height / design.heightM) * 100) / 100;
}
