import type { KitchenPreview } from './kitchen-rows';
import { deliveryLabel } from './cabinet-delivery';
import { cabinetRetail } from './retail-cabinets';
import { marketCabinet } from './reviewed-cabinets';
import { groupDelivery, type Destination } from './designer-delivery';
import type { FixtureCard } from './fixture-products';

type Purchase = Pick<KitchenPreview['units'][number], 'card' | 'price' | 'owned'>;
export function kitchenDelivery(units: readonly Purchase[], destination?: Destination) {
  if (!destination || !units.length) return;
  const paid = units.filter((u) => !u.owned);
  if (!paid.length) return;
  type Group = { store: 'merkurymarket' | 'castorama'; seller?: string; items: Purchase[] };
  const groups = new Map<string, Group>();
  for (const u of paid) {
    const { card, price } = u;
    if (price == null || !Number.isFinite(price) || price <= 0 || card.kitUnit) return;
    if (card.store === 'merkurymarket') {
      if (marketCabinet(card.sku)?.sourceUrl !== card.sourceUrl) return;
      const group = groups.get(card.store) ?? { store: card.store, items: [] as Purchase[] };
      group.items.push(u);
      groups.set(card.store, group);
    } else if (card.store === 'castorama') {
      const offer = cabinetRetail(card.sourceUrl);
      if (!offer?.seller || offer.sku !== card.sku || !offer.freeShipping) return;
      const key = card.store + ':' + offer.seller;
      const group = groups.get(key) ?? { store: card.store, seller: offer.seller, items: [] as Purchase[] };
      group.items.push(u);
      groups.set(key, group);
    } else return;
  }
  let subtotal = 0,
    delivery = 0,
    orders = 0;
  let jointTotal: number | undefined;
  const labels: string[] = [];
  for (const g of groups.values()) {
    const parcels = g.items.map((u) => ({
      sku: u.card.sku,
      unit: 'szt.',
      quantity: 1,
      amount: Math.round(u.price! * 100),
    }));
    const sum = parcels.reduce((s, p) => s + p.amount, 0);
    const fee = groupDelivery(g.store, sum, false, destination, parcels, destination.now, g.seller);
    if (fee.grosze == null) return;
    const label = deliveryLabel(fee);
    if (g.seller) labels.push(g.seller + ' · bezpłatna dostawa wg oferty');
    else if (groups.size > 1) labels.push('Merkury Market' + (label ? ' · ' + label : ''));
    else if (label) labels.push(label);
    if (groups.size === 1 && fee.comparedCheckout != null) jointTotal = sum + fee.comparedCheckout;
    subtotal += sum;
    delivery += fee.grosze;
    orders += fee.orders ?? 1;
  }
  return {
    subtotal,
    delivery,
    total: subtotal + delivery,
    jointTotal,
    label: labels.length ? labels.join(' / ') : undefined,
    postcode: destination.postcode,
    orders,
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
