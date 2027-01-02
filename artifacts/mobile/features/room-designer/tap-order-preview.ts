import type { RoomDesign } from '@/types/room-designer';
import { bathTap } from './bath-tap-products';
import { fitBathTap, type TapChoice } from './bath-tap-fit';
import type { Destination } from './designer-delivery';
import { buildOrders } from './room-orders';
import { fitSink, type FittedSink } from './sink-layout';
import { kitchenTap } from './tap-products';
import { sinkProduct } from './sink-products';
import type { Store } from './store-finishes';

// Preview only this room and this seller, using the exact same move from the
// shopping list as "Zastosuj w projekcie". Never persist a provisional fee.
export function previewTapOrder(
  design: RoomDesign,
  itemId: string,
  choice: TapChoice,
  price: number | undefined,
  destination: Destination
) {
  const product = bathTap(choice.key);
  if (!product || design.ownedItemIds?.includes(choice.key)) return;
  const patch = fitBathTap(design, itemId, choice, price);
  return previewOrder(design, patch, product, destination);
}

export function previewKitchenTapOrder(
  design: RoomDesign,
  itemId: string,
  choice: FittedSink,
  price: number | undefined,
  destination: Destination,
  sinkPrice?: number
) {
  const product = kitchenTap(choice.tapKey);
  if (!product || !choice.tapKey || design.ownedItemIds?.includes(choice.tapKey)) return;
  const patch = fitSink(design, itemId, choice, price, sinkPrice);
  return previewOrder(design, patch, product, destination);
}

export function previewSinkOrder(
  design: RoomDesign,
  itemId: string,
  choice: FittedSink,
  destination: Destination,
  price?: number,
  tapPrice?: number
) {
  const product = sinkProduct(choice.shopKey);
  if (!product || design.ownedItemIds?.includes(choice.shopKey)) return;
  const patch = fitSink(design, itemId, choice, tapPrice, price);
  return previewOrder(design, patch, product, destination);
}

function previewOrder(
  design: RoomDesign,
  patch: Partial<RoomDesign> | undefined,
  product: { store: Store; sku: string },
  destination: Destination
) {
  if (!patch) return;
  const result = buildOrders(
    [{ ...design, ...patch }],
    { postcode: destination.postcode, area: destination.area, pickup: false, shareTools: false },
    [],
    [],
    destination.now
  );
  for (const order of result.orders) {
    if (order.store !== product.store) continue;
    const line = order.lines.find((l) => !l.done && l.sku === product.sku);
    if (!line || (order.pending === 1 && line.quantity === 1)) continue;
    const shipping = order.delivery.grosze;
    return {
      shop: order.label,
      lines: order.lines.filter((l) => !l.done),
      subtotal: order.subtotal,
      missing: order.missing,
      shipping,
      total: order.missing || order.withdrawn || shipping == null ? undefined : order.subtotal + shipping,
      carton: order.delivery.combined,
      saving: order.delivery.courierSaving,
      split: order.delivery.split,
      mixerFee: order.delivery.mixerFee,
      comparedCheckout: order.delivery.comparedCheckout,
    };
  }
}
