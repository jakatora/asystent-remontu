import type { RoomDesign, WallId } from '@/types/room-designer';
import { computeRoomAreas, wallNetM2 } from './geometry';
import { WALL_IDS, resolveWallSurface } from './walls';
import { quantityForFinish, resolveFloorMaterial, resolveWallMaterial, type FinishProduct } from './finish-catalog';
import { wallTileHeightM } from './tile-layout';

export function surfaceArea(design: RoomDesign, wall: WallId | 'all', tiled: boolean) {
  const height = tiled ? wallTileHeightM(design) : design.heightM;
  return (wall === 'all' ? WALL_IDS : [wall]).reduce((total, side) => total + wallNetM2(design, side, height), 0);
}

interface Group {
  product?: FinishProduct;
  finish: string;
  floor: number;
  wall: number;
}

export function finishAreas(design: RoomDesign): Group[] {
  const floor = resolveFloorMaterial(design);
  const groups = new Map<string, Group>();
  groups.set(floor?.id ?? 'floor', {
    product: floor,
    finish: design.floorFinish,
    floor: computeRoomAreas(design).floorM2,
    wall: 0,
  });
  for (const side of WALL_IDS) {
    const product = resolveWallMaterial(design, side);
    const finish = product?.wallFinish ?? resolveWallSurface(design, side).finish;
    const key = product?.id ?? 'wall:' + finish;
    const group = groups.get(key) ?? { product, finish, floor: 0, wall: 0 };
    group.wall += surfaceArea(design, side, finish === 'tiles');
    groups.set(key, group);
  }
  return [...groups.values()].filter((g) => g.wall + g.floor > 1e-8);
}

/** Comparable, standalone cost for this selection. The final room list combines matching packs again. */
export function quoteSelection(
  design: RoomDesign,
  target: 'floor' | 'wall',
  wall: WallId | 'all',
  items: readonly FinishProduct[],
  cheapestFirst: boolean
) {
  const floor = target === 'floor' ? computeRoomAreas(design).floorM2 : 0;
  const tiled = target === 'wall' ? surfaceArea(design, wall, true) : 0;
  const full = target === 'wall' ? surfaceArea(design, wall, false) : 0;
  const quotes = items.map(product => {
    const area = target === 'floor' ? floor : product.wallFinish === 'tiles' ? tiled : full;
    const override = design.priceOverrides?.[product.id];
    return { product, qty: quantityForFinish(product, area, override), manual: override != null };
  });
  if (cheapestFirst) {
    quotes.sort((a,b) => {
      const left = a.qty.packages ? a.qty.totalPLN : null;
      const right = b.qty.packages ? b.qty.totalPLN : null;
      if (left == null || right == null) return Number(left == null) - Number(right == null);
      return left - right;
    });
  }
  return quotes;
}
