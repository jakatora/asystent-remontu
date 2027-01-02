import type { RoomDesign, WallId } from '@/types/room-designer';
import { adhesiveNeed } from './adhesive';
import type { Destination } from './designer-delivery';
import type { FinishProduct } from './finish-catalog';
import { createEditorState, currentDesign, reduceEditor, type EditorAction } from './reducer';
import { supplySets } from './supply-range';
import { canSelectKit } from './tile-kit-selection';
import { previousPurchase, type quoteSelection } from './surface-measure';
import { finishTileCharge } from './tile-delivery';
import { previewTileKit } from './tile-kit-preview';

type Quote = ReturnType<typeof quoteSelection>[number];
type Target = 'floor' | 'wall';
export function kitCandidates<T extends Quote>(room: RoomDesign, quotes: readonly T[]) {
  if (!canSelectKit(room)) return [];
  return quotes.filter((q) => !!q.qty.tileCharge && !q.manual && !previousPurchase(room, q.product));
}

// Price the whole store group, not just the surface being changed. For the
// same SKU the floor and wall may share a carton. Glue is per room.
export function roomTileKit(room: RoomDesign, product: FinishProduct, destination?: Destination) {
  const sku = finishTileCharge(product, 1)?.sku;
  if (!sku || !canSelectKit(room) || room.priceOverrides?.[product.id] != null) return;
  const supplied = room.supplyPlans?.adhesive;
  const need = adhesiveNeed(room);
  if (!Number.isFinite(need.kg) || need.kg <= 0) return;
  const { choices, active } = supplySets(room, 'adhesive', need.kg);
  const pack = choices.find((p) => p.store === 'merkurymarket');
  if (!pack) return;
  const offer = previewTileKit(room, pack, supplied?.kgPerM2, destination);
  const cartons = offer?.cartons.find((c) => c.sku === sku);
  if (!offer || !cartons || offer.cartons.some((c) => !c.measured)) return;
  const action: EditorAction = {
    type: 'chooseSupply',
    family: 'adhesive',
    plan: { shop: pack.store, kgPerM2: supplied?.kgPerM2 },
  };
  return {
    ...offer,
    pack,
    cartonsForProduct: cartons,
    selected: supplied?.shop === pack.store,
    current: active,
    action,
    kg: need.kg,
  };
}
export type RoomTileKit = NonNullable<ReturnType<typeof roomTileKit>>;

export function rankTileKits<T extends Quote>(
  room: RoomDesign,
  target: Target,
  wall: WallId | 'all',
  quotes: readonly T[],
  destination?: Destination
) {
  const editor = createEditorState(room);
  const offers = new Map<string, RoomTileKit>();
  const listing: T[] = [];
  let complete = 0,
    lowest: number | undefined;
  for (const quote of kitCandidates(room, quotes)) {
    const product = quote.product,
      materialId = product.id;
    if (offers.has(materialId)) continue;
    const candidate = reduceEditor(
      editor,
      target === 'floor'
        ? { type: 'setFloorMaterial', materialId }
        : { type: 'setWallMaterial', materialId, wall: wall === 'all' ? undefined : wall }
    );
    if (candidate === editor) continue;
    const kit = roomTileKit(currentDesign(candidate), product, destination);
    if (!kit) continue;
    offers.set(materialId, kit);
    listing.push(quote);
    if (kit.total != null) {
      complete++;
      lowest = Math.min(lowest ?? Infinity, kit.total);
    }
  }
  // Unpriced freight stays below every complete amount even with a cheaper subtotal.
  listing.sort((a, b) => {
    const left = offers.get(a.product.id)!,
      right = offers.get(b.product.id)!;
    return (left.total ?? Infinity) - (right.total ?? Infinity) || left.subtotal - right.subtotal;
  });
  return { offers, listing, complete, lowest };
}
