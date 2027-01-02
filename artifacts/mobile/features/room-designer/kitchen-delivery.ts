import type { KitchenPreview } from './kitchen-rows';
import { deliveryLabel } from './cabinet-delivery';
import { marketCabinet } from './reviewed-cabinets';
import { groupDelivery, type Destination } from './designer-delivery';
import type { FixtureCard } from './fixture-products';

type Purchase = Pick<KitchenPreview['units'][number], 'card' | 'price' | 'owned'>;
export function kitchenDelivery(units: readonly Purchase[], destination?: Destination) {
  if (!destination || !units.length) return;
  const paid = units.filter((u) => !u.owned);
  if (!paid.length) return;
  if (
    paid.some(
      (u) =>
        u.card.store !== 'merkurymarket' ||
        !marketCabinet(u.card.sku) ||
        u.price == null ||
        !Number.isFinite(u.price) ||
        u.price <= 0
    )
  )
    return;
  const parcels = paid.map((u) => ({
    sku: u.card.sku,
    unit: 'szt.',
    quantity: 1,
    amount: Math.round(u.price! * 100),
  }));
  const subtotal = parcels.reduce((sum, p) => sum + p.amount, 0);
  const shipping = groupDelivery('merkurymarket', subtotal, false, destination, parcels, destination.now);
  if (shipping.grosze == null) return;
  return {
    subtotal,
    delivery: shipping.grosze,
    total: subtotal + shipping.grosze,
    jointTotal: shipping.comparedCheckout == null ? undefined : subtotal + shipping.comparedCheckout,
    label: deliveryLabel(shipping),
    postcode: destination.postcode,
    orders: shipping.orders ?? 1,
  };
}

export function priceCabinets(cards: readonly FixtureCard[], destination?: Destination) {
  const quotes = new Map<string, ReturnType<typeof kitchenDelivery>>();
  if (!destination) return { quotes, sorted: cards };
  for (const card of cards)
    quotes.set(card.sourceUrl, kitchenDelivery([{ card, price: card.value, owned: false }], destination));
  // Stable sort preserves product price order in ties and for incomplete quotes.
  const sorted = [...cards].sort(
    (a, b) => (quotes.get(a.sourceUrl)?.total ?? Infinity) - (quotes.get(b.sourceUrl)?.total ?? Infinity)
  );
  return { quotes, sorted };
}
