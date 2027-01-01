import type { FinishProduct } from './finish-catalog';
import type { RoomDesign, TileDirection, TileOffset } from '@/types/room-designer';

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

/** Rectangles covering a surface. Width and height stay in the product's real proportions. */
export function layoutTiles(
  surfaceWM: number,
  surfaceHM: number,
  tileWM: number,
  tileHM: number,
  offset: TileOffset | undefined = 'brak'
): TileRect[] {
  if (tileWM <= 0 || tileHM <= 0 || surfaceWM <= 0 || surfaceHM <= 0) return [];
  const shift = offsetFraction(offset);
  const rects: TileRect[] = [];
  let row = 0;
  for (let y = 0; y < surfaceHM - 1e-6; y += tileHM) {
    const rowShift = (row * shift * tileWM) % tileWM;
    for (let x = -rowShift; x < surfaceWM - 1e-6; x += tileWM) {
      const left = Math.max(0, x);
      const top = Math.max(0, y);
      const right = Math.min(surfaceWM, x + tileWM);
      const bottom = Math.min(surfaceHM, y + tileHM);
      if (right - left > 0.001 && bottom - top > 0.001) {
        rects.push({ x: left, y: top, w: right - left, h: bottom - top });
      }
    }
    row += 1;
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
