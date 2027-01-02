import { appliances, applianceSpec, applianceCurrent } from './appliance-catalog';

const partners = new Map(
  appliances.filter((c) => c.store === 'castorama' && applianceSpec(c)?.seller).map((c) => [c.sku, c])
);

function appliancePartner(store?: string, sku?: string) {
  return store === 'castorama' && sku ? partners.get(sku) : undefined;
}

export function applianceSeller(store?: string, sku?: string) {
  return applianceSpec(appliancePartner(store, sku))?.seller;
}

// A badge on a single listing is not a tariff for this seller's entire basket.
export function applianceShippingDate(
  url: string | undefined,
  sku: string | undefined,
  amount: number | undefined,
  now: number
) {
  const c = appliancePartner('castorama', sku);
  if (!c || !applianceSpec(c)?.freeShipping || c.sourceUrl !== url || amount !== Math.round(c.value * 100))
    return;
  if (applianceCurrent(c, now)) return c.fetchedAt;
}

export function applianceShippingNote(
  card: { store: string; sku: string; sourceUrl: string },
  price?: number | null,
  now = Date.now()
) {
  if (!appliancePartner(card.store, card.sku)) return;
  const at = applianceShippingDate(
    card.sourceUrl,
    card.sku,
    price == null ? undefined : Math.round(price * 100),
    now
  );
  return at
    ? 'Darmowa wysyłka 1 szt. wg oferty z ' + at.split('-').reverse().join('.')
    : 'Koszt dostawy do potwierdzenia u sprzedawcy.';
}
