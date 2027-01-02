import type { RoomDesign } from '@/types/room-designer';
import { adhesiveNeed } from './adhesive';
import { groupDelivery } from './designer-delivery';
import type { OrderSettings, RoomOrders } from './room-orders';
import { supplyOffer, supplyOffers } from './supply-range';
import { isWithdrawn } from './withdrawn-products';
import { inStoreOnly, needsStockCheck } from './cartons';

// The saved pack plan minimizes merchandise cost. In a dispatch quote, a
// smaller parcel can justify a higher product price. Keep this explicit:
// never rewrite stored quantities, prices or checkmarks when the postcode changes.
export function smallerBagQuote(d: RoomDesign, cart: RoomOrders, settings: OrderSettings, now: number) {
  if (
    settings.pickup ||
    d.supplyPlans?.adhesive?.shop !== 'merkurymarket' ||
    d.goods?.some((g) => supplyOffer(g.url)?.family === 'adhesive')
  )
    return;
  const order = cart.orders.find((o) => o.store === 'merkurymarket' && o.pending);
  if (
    !order ||
    order.pending !== 1 ||
    order.seller ||
    order.verifySeller ||
    order.missing ||
    order.delivery.grosze == null ||
    order.delivery.grosze <= 0
  )
    return;
  const line = order.lines.find((l) => !l.done)!;
  if (
    line.sku !== '59114' ||
    line.unit !== 'worek' ||
    line.quantity !== 1 ||
    line.conflict ||
    line.entered ||
    line.parts.length !== 1 ||
    line.parts[0].adjusted ||
    line.parts[0].roomId !== d.id
  )
    return;
  const offers = supplyOffers(d, 'adhesive').filter((p) => p.store === 'merkurymarket');
  if (offers.some((p) => p.manual || d.ownedItemIds?.includes(p.id) || d.ownedItemIds?.includes(p.goodId)))
    return;
  const big = offers.find((p) => p.sku === '59114'),
    small = offers.find((p) => p.sku === '59115');
  if (
    !big ||
    !small ||
    line.parts[0].lineId !== big.id ||
    line.amount !== Math.round(big.value * 100) ||
    order.subtotal !== line.amount ||
    isWithdrawn(small.sourceUrl) ||
    inStoreOnly(small.sourceUrl) ||
    needsStockCheck(small.sourceUrl)
  )
    return;
  const kg = adhesiveNeed(d).kg;
  const quantity = Math.ceil((kg - 1e-8) / small.size);
  if (!Number.isSafeInteger(quantity) || quantity < 2 || quantity * small.size >= big.size) return;
  const amount = quantity * Math.round(small.value * 100);
  const shipping = groupDelivery(
    order.store,
    amount,
    false,
    settings,
    [{ sku: small.sku, unit: small.unit, quantity, amount }],
    now
  );
  if (!shipping.checkoutAt || shipping.grosze == null) return;
  const total = amount + shipping.grosze;
  const saving = order.subtotal + order.delivery.grosze - total;
  if (saving <= 0) return;
  return {
    kg,
    quantity,
    amount,
    delivery: shipping.grosze,
    total,
    saving,
    url: small.sourceUrl,
    date: shipping.checkoutAt,
  };
}
