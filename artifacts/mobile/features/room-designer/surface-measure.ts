import type { RoomDesign, WallId } from '@/types/room-designer';
import { computeRoomAreas, wallNetM2 } from './geometry';
import { WALL_IDS, resolveWallSurface } from './walls';
import { resolveFloorMaterial, resolveWallMaterial, type FinishProduct } from './finish-catalog';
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
