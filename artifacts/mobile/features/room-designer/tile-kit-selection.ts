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
type Use = 'both' | 'wall' | 'floor';
export function patternStore(product?: FinishProduct, use: Use = 'both') {
  if (
    !product ||
    product.dryOnly ||
    (use !== 'floor' && (product.appliesTo === 'floor' || product.wallFinish !== 'tiles')) ||
    (use !== 'wall' && (product.appliesTo === 'wall' || product.floorFinish !== 'tiles')) ||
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
export type PatternFloor = { materialId: string; pricePLN?: number };

export function selectablePatternStore(room: RoomDesign, id: string, price: number | undefined, use: Use) {
  const product = getFinishProduct(id);
  if (!product || previousPurchase(room, product) || room.tiles?.some((t) => t.id === id)) return;
  if (
    price !== undefined &&
    (product.packagePricePLN != null ||
      room.priceOverrides?.[id] != null ||
      !Number.isFinite(price) ||
      price <= 0 ||
      price > 999999.99 ||
      Math.round(price * 100) / 100 !== price)
  )
    return;
  return patternStore(product, use);
}

export function selectedPatternFloor(room: RoomDesign) {
  const id = room.floorMaterialId;
  if (!id || room.roomType !== 'lazienka' || room.floorFinish !== 'tiles' || !canSelectKit(room)) return;
  const store = selectablePatternStore(room, id, undefined, 'floor');
  const product = getFinishProduct(id);
  if (store && product) return { product, store, manual: room.priceOverrides?.[id] };
}

export function patternShop(room: RoomDesign, materialId: string, pricePLN?: number, floor?: PatternFloor) {
  if (room.roomType !== 'lazienka' || !canSelectKit(room) || surfaceArea(room, 'all', true) <= 0) return;
  const chosen = selectablePatternStore(room, materialId, pricePLN, floor ? 'wall' : 'both');
  if (!chosen) return;
  if (floor) {
    if (!floor.materialId || floor.materialId === materialId) return;
    if (selectablePatternStore(room, floor.materialId, floor.pricePLN, 'floor') !== chosen) return;
  }
  return chosen;
}
