import { FRIDGES } from '@/data/designer-fridges';

const partners = new Map(
  FRIDGES.filter((c) => c.store === 'castorama' && c.fridge.seller).map((c) => [c.sku, c])
);

export function fridgePartner(store?: string, sku?: string) {
  return store === 'castorama' && sku ? partners.get(sku) : undefined;
}

// A badge on a single listing is not a tariff for this seller's entire basket.
export function fridgeShippingDate(
  url: string | undefined,
  sku: string | undefined,
  amount: number | undefined,
  now: number
) {
  const c = fridgePartner('castorama', sku);
  if (!c?.fridge.freeShipping || c.sourceUrl !== url || amount !== Math.round(c.value * 100)) return;
  const from = Date.parse(c.fetchedAt + 'T00:00:00+01:00');
  if (now >= from && now < from + 30 * 86400000) return c.fetchedAt;
}

export function fridgeShippingNote(
  card: { store: string; sku: string; sourceUrl: string },
  price?: number | null,
  now = Date.now()
) {
  if (!fridgePartner(card.store, card.sku)) return;
  const at = fridgeShippingDate(
    card.sourceUrl,
    card.sku,
    price == null ? undefined : Math.round(price * 100),
    now
  );
  return at
    ? 'Darmowa wysyłka 1 szt. wg oferty z ' + at.split('-').reverse().join('.')
    : 'Koszt dostawy do potwierdzenia u sprzedawcy.';
}
