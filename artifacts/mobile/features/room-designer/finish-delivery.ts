import { finishTileCharge } from './tile-delivery';
import { homeDeliveryFrom, inStoreOnly, needsCardStockCheck, sellerFor } from './cartons';
import type { compareFinishes } from './compare-finishes';
import { groupDelivery, localZone, type DeliveryEstimate, type Destination } from './designer-delivery';
import { saleUnit, type FinishProduct } from './finish-catalog';
import { parseProductLink } from './product-link';
import { buildOrders } from './room-orders';
import type { quoteSelection } from './surface-measure';
import { isWithdrawnCard } from './withdrawn-products';

type FinishQuote = ReturnType<typeof quoteSelection>[number];
type Sample = ReturnType<typeof compareFinishes>[number];
export type FinishShipment = {
  delivery: DeliveryEstimate;
  seller?: string;
  from?: { value: number; fetchedAt: string };
  total?: number;
};

function identify(product: FinishProduct) {
  const ref = parseProductLink(product.sourceUrl);
  if (!ref) return;
  const { store, sku } = ref;
  const seller = store === 'merkurymarket' ? undefined : sellerFor(product.sourceUrl);
  const blocked =
    isWithdrawnCard({ sourceUrl: product.sourceUrl, store, sku }) || needsCardStockCheck(ref)
      ? ('stock' as const)
      : store === 'castorama' && inStoreOnly(product.sourceUrl)
        ? ('stationary' as const)
        : undefined;
  return { store, sku, seller, blocked };
}
// Cache only static card identity, never prices, quantity, time or destination.
const identity = new WeakMap<FinishProduct, ReturnType<typeof identify>>();
export function quoteFinishShipment(
  product: FinishProduct,
  quantity: number,
  materialPLN: number | null,
  destination: Destination,
  manual = false
): FinishShipment {
  if (!localZone(destination.postcode, destination.area)) return { delivery: { reason: 'unknown' } };
  if (!identity.has(product)) identity.set(product, identify(product));
  const card = identity.get(product);
  const subtotal = Math.round((materialPLN ?? 0) * 100);
  if (
    !card ||
    !Number.isSafeInteger(quantity) ||
    quantity <= 0 ||
    !Number.isSafeInteger(subtotal) ||
    subtotal <= 0
  )
    return { delivery: { reason: 'missing' } };
  const { store, sku, seller, blocked } = card;
  if (blocked) return { seller, delivery: { reason: blocked } };
  const delivery = groupDelivery(
    store,
    subtotal,
    false,
    destination,
    [
      {
        sku,
        url: product.sourceUrl,
        entered: manual,
        quantity,
        unit: saleUnit(product),
        amount: subtotal,
        tileCharge: manual ? undefined : finishTileCharge(product, quantity),
      },
    ],
    destination.now,
    seller
  );
  if (delivery.grosze != null) return { seller, delivery, total: subtotal + delivery.grosze };
  // A store's "od" amount is not a postcode-specific price. Do not rank it,
  // multiply it by cartons, or add it to the room's final amount.
  const offer = homeDeliveryFrom(product.sourceUrl, seller, destination.now);
  if (offer && offer.sku === sku) return { seller, delivery, from: offer };
  return { seller, delivery };
}

export function sortFinishDelivery<T extends FinishQuote>(quotes: readonly T[], destination: Destination) {
  const fees = new Map<string, FinishShipment>();
  let complete = 0;
  const ranked = quotes.map((quote) => {
    const { product, qty } = quote;
    const fee = quoteFinishShipment(product, qty.packages, qty.totalPLN, destination, quote.manual);
    if (fee.total != null) complete++;
    fees.set(product.id, fee);
    const price = qty.packages > 0 && qty.totalPLN != null ? qty.totalPLN : Infinity;
    return { quote, amount: fee.total ?? Infinity, price };
  });
  ranked.sort((a, b) => a.amount - b.amount || a.price - b.price);
  return { listing: ranked.map((o) => o.quote), fees, complete };
}

// Apply each sample to an isolated preview. Shared packs, coatings, owned goods
// and seller thresholds must match the order, even when the selected wall is small.
export function compareSampleOrders(choices: readonly Sample[], destination: Destination) {
  const orders = choices.map((choice) => {
    const cart = buildOrders(
      [choice.preview],
      { postcode: destination.postcode, area: destination.area, pickup: false, shareTools: false },
      [],
      [],
      destination.now
    );
    const line = choice.line;
    const shipment =
      choice.priced && line
        ? quoteFinishShipment(
            choice.product,
            line.quantity,
            line.totalPLN,
            destination,
            choice.manual || (!line.tileCharge && !!finishTileCharge(choice.product, line.quantity))
          )
        : undefined;
    return { cart, shipment };
  });
  const comparable =
    orders.length > 1 && choices.every((c) => c.priced) && orders.every((o) => o.cart.final != null);
  const lowest = comparable ? Math.min(...orders.map((o) => o.cart.final!)) : undefined;
  return orders.map((o) => ({ ...o, extra: lowest == null ? undefined : o.cart.final! - lowest }));
}
