import type { RoomDesign } from '@/types/room-designer';
import { getFinishProduct } from './finish-catalog';
import { packOffers, supplyOffer } from './supply-range';
import { previousPurchase, surfaceArea } from './surface-measure';
import { finishTileCharge } from './tile-delivery';

const glue = packOffers.filter((p) => p.family === 'adhesive');

// This shortcut can change the shop. Only the full installation planner
// can ask to remove a manually added bag or change an owned supply.
export function canSelectKit(room: RoomDesign) {
  return (
    !room.supplyPlans?.adhesive?.owned &&
    !room.goods?.some((g) => supplyOffer(g.url)?.family === 'adhesive') &&
    !glue.some(
      (p) =>
        room.ownedItemIds?.includes(p.id) ||
        room.ownedItemIds?.includes(p.goodId) ||
        room.priceOverrides?.[p.id] != null ||
        room.priceOverrides?.[p.goodId] != null ||
        room.goods?.some((g) => g.id === p.goodId || g.url === p.sourceUrl)
    )
  );
}

export function canApplyTilePair(room: RoomDesign, floorId: string, wallId: string) {
  if (room.roomType !== 'lazienka' || !canSelectKit(room) || !(surfaceArea(room, 'all', true) > 0))
    return false;
  const floor = getFinishProduct(floorId),
    wall = getFinishProduct(wallId);
  if (
    !floor ||
    !wall ||
    floor.appliesTo === 'wall' ||
    wall.appliesTo === 'floor' ||
    floor.floorFinish !== 'tiles' ||
    wall.wallFinish !== 'tiles'
  )
    return false;
  return [floor, wall].every(
    (p) =>
      !p.dryOnly &&
      !!finishTileCharge(p, 1) &&
      room.priceOverrides?.[p.id] == null &&
      !previousPurchase(room, p) &&
      !room.tiles?.some((t) => t.id === p.id)
  );
}
