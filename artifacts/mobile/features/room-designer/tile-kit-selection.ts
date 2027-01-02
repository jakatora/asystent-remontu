import type { RoomDesign } from '@/types/room-designer';
import { inStoreOnly, needsStockCheck, sellerFor } from './cartons';
import { parseProductLink } from './product-link';
import { isWithdrawn } from './withdrawn-products';
import { getFinishProduct, isDecorativeTile, saleUnit, type FinishProduct } from './finish-catalog';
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

// One pattern in a single retail chain. An out-of-stock, partner, piece,
// or dry-only card must never be treated as an ordinary carton from that chain.
export function patternStore(product?: FinishProduct) {
  if (
    !product ||
    product.dryOnly ||
    product.appliesTo !== 'both' ||
    product.floorFinish !== 'tiles' ||
    product.wallFinish !== 'tiles' ||
    !product.image ||
    !Number.isFinite(product.packageM2) ||
    product.packageM2 <= 0 ||
    isDecorativeTile(product) ||
    saleUnit(product) !== 'opak.' ||
    (product.packagePricePLN != null &&
      (product.priceKind !== 'zweryfikowana' || !(product.packagePricePLN > 0))) ||
    isWithdrawn(product.sourceUrl) ||
    inStoreOnly(product.sourceUrl) ||
    needsStockCheck(product.sourceUrl) ||
    sellerFor(product.sourceUrl)
  )
    return;
  const store = parseProductLink(product.sourceUrl)?.store;
  if (store && glue.some((o) => o.store === store)) return store;
}

// A local quote may fill a missing price. Existing prices (including
// manually entered prices) require the dedicated price editor.
export function patternShop(room: RoomDesign, materialId: string, pricePLN?: number) {
  const product = getFinishProduct(materialId);
  if (
    !product ||
    room.roomType !== 'lazienka' ||
    !canSelectKit(room) ||
    surfaceArea(room, 'all', true) <= 0 ||
    previousPurchase(room, product) ||
    room.tiles?.some((t) => t.id === materialId) ||
    (pricePLN !== undefined &&
      (product.packagePricePLN != null ||
        room.priceOverrides?.[materialId] != null ||
        !Number.isFinite(pricePLN) ||
        pricePLN <= 0 ||
        pricePLN > 999999.99 ||
        Math.round(pricePLN * 100) / 100 !== pricePLN))
  )
    return;
  return patternStore(product);
}
