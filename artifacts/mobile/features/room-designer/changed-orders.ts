import { applianceByUrl, applianceCurrent, applianceSpec, otherAppliance } from './appliance-catalog';
import { homeDeliveryFrom } from './cartons';
import { localZone } from './designer-delivery';
import type { ModelQuote } from './fixture-delivery';
import type { PartialFixtureCard } from './fixture-products';
import type { OrderSettings, RoomOrders, ShopOrder } from './room-orders';
import { stores } from './store-finishes';

// All amounts in grosze. Unknown fees are explicitly kept on the relevant
// side. Neither a break-even amount nor a starting tariff is a checkout fee.
interface Side {
  sellers: string[];
  products: number;
  shipping: number;
  pending: string[];
  from?: { amount: number; date: string };
}
export type DeliveryChange = {
  before: Side;
  after: Side;
  unchanged: number;
  difference: number;
  example?: { amount: number; date: string; difference: number };
};

function compare(before: Side, after: Side, unchanged: number): DeliveryChange {
  const difference = before.products + before.shipping - after.products - after.shipping;
  const from = !after.pending.length ? before.from : !before.pending.length ? after.from : undefined;
  const example = from && {
    ...from,
    difference: difference + (before.pending.length ? from.amount : -from.amount),
  };
  return { before, after, unchanged, difference, example };
}

function singleRate(url: string | undefined, amount: number, now: number) {
  const card = applianceByUrl(url);
  if (
    !card ||
    card.store !== 'leroymerlin' ||
    !applianceCurrent(card, now) ||
    Math.round(card.value * 100) !== amount
  )
    return;
  const rate = homeDeliveryFrom(card.sourceUrl, applianceSpec(card)?.seller, now);
  if (!rate || rate.mode !== 'from' || rate.value <= 0) return;
  return { amount: Math.round(rate.value * 100), date: rate.fetchedAt };
}

// Compare one device by itself in the picker. Never apply this quote to a
// combined order, even if the second item has its own free shipping badge.
export function singleApplianceChange(card: PartialFixtureCard, current?: ModelQuote, other?: ModelQuote) {
  const source = applianceByUrl(card.sourceUrl);
  const alt = otherAppliance(card);
  const target = current?.destination;
  if (
    !alt ||
    !target ||
    !other?.destination ||
    !source ||
    !applianceCurrent(source, target.now) ||
    !applianceCurrent(alt, target.now) ||
    source.value !== current.price ||
    alt.value !== other.price ||
    target.now !== other.destination.now ||
    !localZone(target.postcode, target.area) ||
    other.destination.postcode !== target.postcode ||
    other.destination.area !== target.area ||
    current.owned ||
    current.ownPrice ||
    other.owned ||
    other.ownPrice ||
    (current.shipping == null) === (other.shipping == null)
  )
    return;
  const single = (product: PartialFixtureCard, quote: ModelQuote): Side => {
    const seller = [stores[product.store], applianceSpec(product)?.seller].filter(Boolean).join(' · ');
    const products = Math.round(quote.price * 100);
    return {
      sellers: [seller],
      products,
      shipping: Math.round((quote.shipping ?? 0) * 100),
      pending: quote.shipping == null ? [seller] : [],
      from: quote.shipping == null ? singleRate(product.sourceUrl, products, target.now) : undefined,
    };
  };
  return compare(single(card, current), single(alt, other), 0);
}

function side(orders: ShopOrder[], now: number): Side | undefined {
  const summary: Side = { sellers: [], products: 0, shipping: 0, pending: [] };
  for (const o of orders) {
    if (
      !o.store ||
      o.verifySeller ||
      o.missing ||
      o.withdrawn ||
      ['stationary', 'stock', 'expired', 'seller', 'choose', 'pickup', 'missing'].includes(o.delivery.reason)
    )
      return;
    const seller = [stores[o.store], o.seller].filter(Boolean).join(' · ');
    summary.sellers.push(seller);
    summary.products += o.subtotal;
    if (o.delivery.grosze != null) {
      summary.shipping += o.delivery.grosze;
      continue;
    }
    summary.pending.push(seller);
    // A starting amount is illustrative, and only for the exact single offer.
    if (summary.pending.length === 1 && o.pending === 1) {
      const row = o.lines.find((l) => !l.done);
      if (
        row &&
        row.quantity === 1 &&
        row.unit === 'szt.' &&
        !row.entered &&
        !row.conflict &&
        !row.outsideOffer &&
        !row.parts.some((p) => p.adjusted || p.projectEdit)
      ) {
        summary.from = singleRate(row.url, o.subtotal, now);
      }
    } else summary.from = undefined;
  }
  return summary;
}

// A shipping fee belongs to the entire seller's order. Ignore an unrelated
// unresolved order only when the pending contents, prices and fee match.
// OrderLine.key includes the purchased quantity and the contributing rooms.
const group = (order: ShopOrder) => JSON.stringify([order.store, order.seller, order.verifySeller]);
function signature(order: ShopOrder) {
  return JSON.stringify([
    order.subtotal,
    order.missing,
    order.delivery.grosze,
    order.delivery.reason,
    order.lines
      .filter((l) => !l.done)
      .map((l) =>
        JSON.stringify([
          l.key,
          l.url,
          l.price,
          l.amount,
          l.unit,
          l.quantity,
          l.conflict,
          l.entered,
          l.outsideOffer,
        ])
      )
      .sort(),
  ]);
}

export function changedOrders(base: RoomOrders, settings: OrderSettings, now: number) {
  if (settings.pickup || !localZone(settings.postcode, settings.area) || base.orders.some((o) => o.withdrawn))
    return;
  const old = new Map(base.orders.filter((o) => o.pending).map((o) => [group(o), signature(o)]));
  return (next: RoomOrders) => {
    if ((base.final != null && next.final != null) || next.orders.some((o) => o.withdrawn)) return;
    const unchanged = new Set<string>();
    const added = next.orders.filter((o) => {
      if (!o.pending) return false;
      const key = group(o);
      if (!old.has(key) || old.get(key) !== signature(o)) return true;
      unchanged.add(key);
      return false;
    });
    const removed = base.orders.filter((o) => o.pending && !unchanged.has(group(o)));
    if (!removed.length || !added.length) return;
    const before = side(removed, now);
    const after = side(added, now);
    if (!before || !after) return;
    const change = compare(before, after, unchanged.size);
    if (
      !Number.isSafeInteger(change.difference) ||
      change.difference !== base.total + base.shipping - next.total - next.shipping
    )
      return;
    return change;
  };
}
