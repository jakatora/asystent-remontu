import type { RoomDesign } from '@/types/room-designer';
import { inStoreOnly, needsCardStockCheck, sellerFor } from './cartons';
import { groupDelivery, type DeliveryEstimate, type Destination } from './designer-delivery';
import type { PartialFixtureCard } from './fixture-products';
import { stores } from './store-finishes';
import { isWithdrawnCard } from './withdrawn-products';

type QuotedProduct = Pick<PartialFixtureCard, 'sourceUrl' | 'store' | 'sku' | 'value' | 'kitUnit'>;

export interface ModelQuote {
  price: number;
  ownPrice: boolean;
  owned: boolean;
  destination?: Destination;
  shipping?: number;
  deliveredTotal?: number;
  parcels?: { label: string; fee: DeliveryEstimate }[];
}

// This is the price of one model ordered on its own. Never store this fee on the
// model. The actual checkout combines pending items by shop and seller, once.
export function quoteModel(
  card: QuotedProduct,
  price: number,
  destination?: Destination,
  owned = false,
  manual = false
): ModelQuote {
  const quote: ModelQuote = { price, ownPrice: manual || price !== card.value, owned, destination };
  const subtotal = Math.round(price * 100);
  if (
    !destination ||
    owned ||
    !Number.isSafeInteger(subtotal) ||
    subtotal <= 0 ||
    isWithdrawnCard(card) ||
    needsCardStockCheck(card) ||
    (card.store === 'castorama' && inStoreOnly(card.sourceUrl))
  )
    return quote;
  // Merkury Market is the direct seller. The local index already contains
  // validated store and SKU pairs, so don't reparse thousands of product URLs.
  const seller = card.store === 'merkurymarket' ? undefined : sellerFor(card.sourceUrl);
  const parcel = {
    sku: card.sku,
    url: card.sourceUrl,
    quantity: 1,
    amount: subtotal,
    entered: quote.ownPrice,
    unit: card.kitUnit ? 'kpl.' : 'szt.',
  };
  const fee = groupDelivery(card.store, subtotal, false, destination, [parcel], destination.now, seller);
  if (fee.grosze != null) {
    quote.parcels = [{ label: stores[card.store] + (seller ? ' · ' + seller : ''), fee }];
    quote.shipping = fee.grosze / 100;
    quote.deliveredTotal = (subtotal + fee.grosze) / 100;
  }
  return quote;
}

export function priceModels<T extends QuotedProduct>(
  room: RoomDesign,
  cards: readonly T[],
  destination?: Destination,
  priceScope: 'listed' | 'sku' = 'listed'
) {
  const listed = new Map(room.goods?.map((g) => [g.id, g]));
  const owned = new Set(room.ownedItemIds);
  const quotes = new Map<string, ModelQuote>();
  for (const card of cards) {
    const id = 'store:' + card.store + ':' + card.sku;
    const good = listed.get(id);
    // A mixer's price belongs to its SKU even after moving it from goods
    // to the fixture or temporarily detaching it to compare another model.
    const useSaved = !!good || priceScope === 'sku';
    const price = useSaved ? (room.priceOverrides?.[id] ?? good?.price ?? card.value) : card.value;
    if (price == null) continue;
    const q = quoteModel(
      card,
      price,
      destination,
      useSaved && owned.has(id),
      useSaved && room.priceOverrides?.[id] != null
    );
    quotes.set(card.sourceUrl, q);
  }
  return rankModels(cards, quotes);
}

export function rankModels<T extends QuotedProduct>(cards: readonly T[], quotes: Map<string, ModelQuote>) {
  let complete = 0;
  const sorted = cards
    .map((card) => {
      const q = quotes.get(card.sourceUrl);
      if (q?.deliveredTotal != null) complete++;
      return {
        card,
        priority: q?.owned ? 2 : q?.deliveredTotal != null ? 0 : 1,
        amount: q?.deliveredTotal ?? q?.price ?? Infinity,
        price: q?.price ?? Infinity,
      };
    })
    .sort((a, b) => a.priority - b.priority || a.amount - b.amount || a.price - b.price)
    .map((entry) => entry.card);
  return { sorted, quotes, complete };
}
