import type { RoomDesign } from '@/types/room-designer';
import type { HandleCard } from './handle-index';
import { buildOrders, type ShopOrder } from './room-orders';
import { groupDelivery, type DeliveryEstimate, type Destination } from './designer-delivery';

type Choice = { c: Pick<HandleCard, 'store' | 'sku' | 'unit'>; total: number; add: number; spare: number };
type HandleStore = HandleCard['store'];
export type HandleComparison = {
  shipping: DeliveryEstimate;
  products: number;
  missing: number;
  // Amount including delivery after adding the selected packs in this store.
  delivered?: number;
  // Only rank changes for which both sides are known. With no existing
  // order the baseline is zero, unlike a pending order with unknown freight.
  change?: number;
  baseline?: number;
  existing?: ShopOrder;
};

export function priorHandleOrders(design: RoomDesign, destination?: Destination) {
  const prior = new Map<HandleStore, ShopOrder>();
  if (!destination) return prior;
  const summary = buildOrders(
    [design],
    { ...destination, pickup: false, shareTools: false },
    [],
    [],
    destination.now
  );
  for (const order of summary.orders) {
    if (order.pending && !order.seller && !order.verifySeller && order.store) prior.set(order.store, order);
  }
  return prior;
}

function quote(choice: Choice, destination: Destination, existing?: ShopOrder): HandleComparison {
  const { c, add, total } = choice;
  const products = total + (existing?.subtotal ?? 0);
  const missing = existing?.missing ?? 0;
  const previous = existing?.delivery;
  const blocked = existing?.withdrawn || previous?.reason === 'stock' || previous?.reason === 'stationary';
  const lines = existing?.lines.filter((l) => !l.done) ?? [];
  const added = { sku: c.sku, unit: c.unit, quantity: add, amount: total };
  const shipping =
    blocked && previous
      ? previous
      : groupDelivery(c.store, products, missing > 0, destination, [...lines, added], destination.now);
  const delivered = missing || shipping.grosze == null ? undefined : products + shipping.grosze;
  const baseline = !existing
    ? 0
    : missing || previous?.grosze == null
      ? undefined
      : existing.subtotal + previous.grosze;
  const change = delivered == null || baseline == null ? undefined : delivered - baseline;
  return { shipping, products, missing, delivered, change, baseline, existing };
}

// Only this room and the seller whose merchandise would change. Other stores
// are unchanged, so their fees or missing amounts must never affect the ranking.
export function compareAdditions<T extends Choice>(
  choices: readonly T[],
  destination?: Destination,
  orders?: ReadonlyMap<HandleStore, ShopOrder>
) {
  const ranked = choices.map((choice) => ({
    ...choice,
    quote: destination ? quote(choice, destination, orders?.get(choice.c.store)) : undefined,
  }));
  if (destination)
    ranked.sort(
      (a, b) =>
        (a.quote?.change ?? Infinity) - (b.quote?.change ?? Infinity) ||
        a.total - b.total ||
        a.spare - b.spare
    );
  return ranked;
}
export const compareHandles = compareAdditions;
export const priorRoomOrders = priorHandleOrders;
