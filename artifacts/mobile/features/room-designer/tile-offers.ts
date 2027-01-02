import { CAST_AVAILABILITY, CAST_PRICE_CHECKS } from '@/data/designer-cast-availability';
import { RETAIL_TILES } from '@/data/designer-finishes';
import {
  TILE_OFFERS,
  TILE_PRICE_CHECKS,
  TILE_REVIEW_DATE,
  TILE_STORE_ONLY,
  TILE_WITHDRAWN,
} from '@/data/designer-tile-offers';
import type { TileFact } from './retail-tiles';

export type TileOffer = {
  sourceUrl: string;
  fetchedAt: string;
  currency: 'PLN';
  store: 'castorama' | 'leroymerlin';
  sku: string;
  pack: number;
  count: number;
  unit: 'szt.' | 'opak.';
  value: number;
  priceM2?: number;
  onlineSeller?: string;
};

const positive = (n: number) => Number.isFinite(n) && n > 0;
const cents = (n: number) => Math.round(n * 100 + 1e-8);

// Fill a missing price only. A later import or a different pack must never inherit an old offer.
export function withTileOffer(fact: TileFact, offer: TileOffer): TileFact {
  return fact.value == null ? applyOffer(fact, offer) : fact;
}

function applyOffer(fact: TileFact, offer: TileOffer): TileFact {
  const piece = offer.unit === 'szt.';
  const rate = offer.priceM2;
  if (
    (!piece && offer.unit !== 'opak.') ||
    fact.fetchedAt > offer.fetchedAt ||
    offer.currency !== fact.currency ||
    !/^\d{4}-\d{2}-\d{2}$/.test(offer.fetchedAt) ||
    fact.store !== offer.store ||
    fact.sku !== offer.sku ||
    fact.sourceUrl !== offer.sourceUrl ||
    fact.pack !== offer.pack ||
    !positive(offer.pack) ||
    fact.count !== offer.count ||
    !Number.isInteger(offer.count) ||
    offer.count < 1 ||
    (piece && offer.count !== 1) ||
    (fact.soldByPiece && !piece) ||
    (fact.onlineSeller && fact.onlineSeller !== offer.onlineSeller) ||
    !positive(offer.value) ||
    (rate != null && (!positive(rate) || cents(rate * offer.pack) !== cents(offer.value)))
  )
    return fact;
  return {
    ...fact,
    fetchedAt: offer.fetchedAt,
    value: offer.value,
    priceM2: rate ?? cents(offer.value / offer.pack) / 100,
    soldByPiece: piece || undefined,
    onlineSeller: offer.onlineSeller,
  };
}

// Only compare two explicit, dated amounts from the same seller, for the
// very same carton. A regenerated catalog wins over older or same-day checks.
export function refreshCarton(fact: TileFact, offer: TileOffer): TileFact {
  if (
    !fact.value ||
    !positive(fact.value) ||
    fact.calculated ||
    fact.listedPriceM2 != null ||
    fact.fetchedAt >= offer.fetchedAt ||
    fact.onlineSeller !== offer.onlineSeller ||
    fact.soldByPiece ||
    offer.unit !== 'opak.' ||
    offer.priceM2 == null
  )
    return fact;
  return applyOffer(fact, offer);
}

const checks = new Map([...TILE_PRICE_CHECKS, ...CAST_PRICE_CHECKS].map((t) => [t.sourceUrl, t]));
const changes = new Map<string, { sku: string; priorAt: string; priorValue: number; value: number }>();

export function tilePriceChange(
  url: string | undefined,
  unit: string,
  value: number | null | undefined,
  packages: number
) {
  const row = url && changes.get(url);
  if (!row || row.value !== value || unit !== 'opak.' || !Number.isSafeInteger(packages) || packages < 1)
    return;
  const delta = cents(row.value) - cents(row.priorValue);
  if (!delta || !Number.isSafeInteger(delta * packages)) return;
  return { ...row, delta, total: delta * packages };
}

const offers = new Map(TILE_OFFERS.map((t) => [t.sourceUrl, t]));
const reviewed = RETAIL_TILES.filter((t) => t.fetchedAt <= TILE_REVIEW_DATE);
const urls = new Set(reviewed.map((t) => t.sourceUrl));
const retailDate = new Map(RETAIL_TILES.map((t) => [t.sourceUrl, t.fetchedAt]));
const recent = CAST_AVAILABILITY.filter((c) => c.fetchedAt >= (retailDate.get(c.sourceUrl) ?? ''));
export const storeOnlyTiles = [
  ...TILE_STORE_ONLY.filter((url) => urls.has(url)),
  ...recent.filter((c) => c.status === 'local').map((c) => c.sourceUrl),
];
export const checkCastStock = recent.filter((c) => c.status === 'check').map((c) => c.sku);
export const withdrawnTiles = new Set([
  ...TILE_WITHDRAWN.filter((url) => urls.has(url)),
  ...recent.filter((c) => c.status === 'retired' && retailDate.has(c.sourceUrl)).map((c) => c.sourceUrl),
]);

export const reviewedTiles = RETAIL_TILES.map((t) => {
  const offer = offers.get(t.sourceUrl);
  const previous = offer ? withTileOffer(t, offer) : t;
  const check = checks.get(t.sourceUrl);
  if (!check || withdrawnTiles.has(t.sourceUrl)) return previous;
  const current = refreshCarton(previous, check);
  if (previous.value && current.value && current.value !== previous.value) {
    changes.set(t.sourceUrl, {
      sku: t.sku,
      priorAt: previous.fetchedAt,
      priorValue: previous.value,
      value: current.value,
    });
  }
  return current;
});
