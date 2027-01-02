import { SINKS } from '@/data/designer-sinks';
import { SINK_OFFERS } from '@/data/designer-sink-offers';
import type { SinkCard } from './sink-products';

export type SinkOffer = Pick<SinkCard, 'sourceUrl' | 'store' | 'sku' | 'fetchedAt' | 'currency' | 'value'> & {
  unit: 'szt.' | 'kpl.';
  article?: string;
  includedTap?: string;
  priorValue?: number;
  priorAt?: string;
  seller?: string;
  verifyStock?: true;
  verifySeller?: true;
  leadDays?: number;
  onRequest?: boolean;
  fromPLN?: number;
  singlePLN?: number;
  bulkyPLN?: number;
  regional?: boolean;
};
const observed = new Map(SINK_OFFERS.map((o) => [o.sourceUrl, o]));
export const sinkOffers = new Map<string, SinkOffer>();
const byId = new Map<string, SinkOffer>();
export function sinkOffer(store?: string, sku?: string) {
  return store && sku ? byId.get(store + ':' + sku) : undefined;
}
export function currentSinkOffer(o: SinkOffer, now: number) {
  const age = now - Date.parse(o.fetchedAt + 'T00:00:00+01:00');
  return age >= 0 && age < 30 * 86400000;
}
// Join only a verified offer for the same product and sale unit. Keep all
// existing cabinet dimensions and project keys, including unpriced models.
export const activeSinks: readonly SinkCard[] = SINKS.map((c) => {
  const o = observed.get(c.sourceUrl);
  if (
    !o ||
    o.sku !== c.sku ||
    o.store !== c.store ||
    o.currency !== c.currency ||
    o.fetchedAt < c.fetchedAt ||
    o.unit !== (c.kit ? 'kpl.' : 'szt.')
  )
    return c;
  byId.set(c.store + ':' + c.sku, o);
  sinkOffers.set(c.sourceUrl, o);
  return { ...c, ...(o.includedTap ? { tap: true } : {}), value: o.value, fetchedAt: o.fetchedAt };
});
