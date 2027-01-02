import type { RoomDesign, WallId } from '@/types/room-designer';
import { inStoreOnly, needsStockCheck } from './cartons';
import { previewFinishes } from './compare-finishes';
import type { Destination } from './designer-delivery';
import {
  FINISH_CATALOG,
  resolveFloorMaterial,
  resolveWallMaterial,
  type FinishProduct,
} from './finish-catalog';
import { compareSampleOrders } from './finish-delivery';
import { buildOrders } from './room-orders';
import { matchingPack } from './matching-pack';
export { matchingPack } from './matching-pack';
import { previousPurchase } from './surface-measure';
import { allowsLinerio, isLinerioPanel } from './linerio-placement';
import { isWithdrawn } from './withdrawn-products';

const packs = FINISH_CATALOG.filter((p) => p.packEan && !p.otherEan);

export function packAlternative(
  design: RoomDesign,
  original: FinishProduct,
  target: 'floor' | 'wall',
  wall: WallId | 'all',
  destination?: Destination
) {
  if (!original.packEan || original.otherEan || original.appliesTo !== target || !packs.includes(original))
    return;
  const current =
    target === 'floor'
      ? resolveFloorMaterial(design)
      : resolveWallMaterial(design, wall === 'all' ? undefined : wall);
  if (current !== original || isWithdrawn(original.sourceUrl)) return;
  const other = packs.find((p) => matchingPack(original, p));
  if (
    !other ||
    (design.roomType === 'lazienka' && other.dryOnly && !allowsLinerio(design, wall, other)) ||
    (isLinerioPanel(original) &&
      wall === 'all' &&
      Object.keys(design.wallMaterialOverrides ?? {}).length > 0) ||
    isWithdrawn(other.sourceUrl) ||
    inStoreOnly(other.sourceUrl) ||
    needsStockCheck(other.sourceUrl) ||
    previousPurchase(design, other)
  )
    return;

  // Run the real reducer. The new shop can already be supplying the ceiling
  // or a different wall, so a simple difference of sticker prices is unsafe.
  const [option] = previewFinishes(design, target, wall, [other]);
  if (!option) return;
  const { line } = option;
  if (!option.priced || !line || line.unitPricePLN <= 0 || !Number.isFinite(line.totalPLN)) return;
  const order = destination ? compareSampleOrders([option], destination)[0] : undefined;
  const before =
    destination && order?.cart.final != null
      ? buildOrders(
          [design],
          {
            postcode: destination.postcode,
            area: destination.area,
            pickup: false,
            shareTools: false,
          },
          [],
          [],
          destination.now
        ).final
      : undefined;
  const shippedDelta =
    before != null && order?.cart.final != null ? (order.cart.final - before) / 100 : undefined;
  const estimated =
    (original.priceKind === 'orientacyjna' && design.priceOverrides?.[original.id] == null) ||
    (other.priceKind === 'orientacyjna' && !option.manual);
  // A shared ceiling can leave an unpriced can in both budgets. Do not
  // attribute any savings to a switch from an unknown unit price.
  const currentPrice = design.priceOverrides?.[original.id] ?? original.packagePricePLN;
  const delta = currentPrice != null && currentPrice > 0 ? option.delta : undefined;
  return { ...option, delta, line, order, shippedDelta, estimated };
}
