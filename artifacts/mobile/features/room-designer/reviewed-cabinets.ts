import { cabinetRetail } from './retail-cabinets';
import { CABINET_OFFERS, CABINET_BASKETS } from '@/data/designer-cabinet-offers';
import { FIXTURES } from '@/data/designer-models';
import type { FixtureCard } from './fixture-products';

type Evidence = {
  store: 'merkurymarket';
  currency: 'PLN';
  sourceUrl: string;
  value: number;
  fetchedAt: string;
};
export type CabinetOffer = Evidence & {
  sku: string;
  article: string;
  unit: 'szt.';
  bulkyPLN?: number;
  singlePLN?: number;
  regional: boolean;
  onRequest: boolean;
  leadDays: number;
  priorValue?: number;
  priorAt?: string;
};
export type RetailBasket = Evidence & {
  products: readonly { sku: string; quantity: number; unitPLN: number }[];
  mode: 'courier' | 'bulky' | 'panel';
  totalPLN: number;
};
export type CabinetBasket = RetailBasket;
const observed = new Map(CABINET_OFFERS.map((o) => [o.sourceUrl, o]));
export const cabinetOffers = new Map<string, CabinetOffer>();
const bySku = new Map<string, CabinetOffer>();
export function marketCabinet(sku?: string) {
  return sku ? bySku.get(sku) : undefined;
}
export function cabinetCurrent(row: Pick<Evidence, 'fetchedAt'>, now: number) {
  const age = now - Date.parse(row.fetchedAt + 'T00:00:00+01:00');
  return age >= 0 && age < 30 * 86400000;
}
// Only enrich the original product. Placed models and manually entered prices
// in saved rooms remain untouched.
export const reviewedFixtures: readonly FixtureCard[] = FIXTURES.map((c) => {
  if (!c.cabinet || c.kitUnit) return c;
  if (c.store !== 'merkurymarket') {
    const offer = cabinetRetail(c.sourceUrl);
    return offer ? { ...c, value: offer.value, fetchedAt: offer.fetchedAt } : c;
  }
  const row = observed.get(c.sourceUrl);
  if (!row || row.sku !== c.sku || row.fetchedAt < c.fetchedAt || row.unit !== 'szt.') return c;
  cabinetOffers.set(c.sourceUrl, row);
  bySku.set(c.sku, row);
  return { ...c, value: row.value, fetchedAt: row.fetchedAt };
});
export const cabinetBaskets = CABINET_BASKETS;
