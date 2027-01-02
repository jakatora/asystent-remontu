import type { RoomDesign } from '@/types/room-designer';
import { bathTap } from './bath-tap-products';
import { fitBathTap, type TapChoice } from './bath-tap-fit';
import type { Destination } from './designer-delivery';
import { buildOrders } from './room-orders';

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
      subtotal: order.subtotal,
      missing: order.missing,
      shipping,
      total: order.missing || order.withdrawn || shipping == null ? undefined : order.subtotal + shipping,
      carton: order.delivery.combined,
      saving: order.delivery.courierSaving,
    };
  }
}
