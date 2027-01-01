import { RETAIL_TILES } from '@/data/designer-finishes';
import { TILE_OFFERS, TILE_REVIEW_DATE, TILE_STORE_ONLY, TILE_WITHDRAWN } from '@/data/designer-tile-offers';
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
  const piece = offer.unit === 'szt.';
  const rate = offer.priceM2;
  if (
    fact.value != null ||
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

const offers = new Map(TILE_OFFERS.map((t) => [t.sourceUrl, t]));
const reviewed = RETAIL_TILES.filter((t) => t.fetchedAt <= TILE_REVIEW_DATE);
const urls = new Set(reviewed.map((t) => t.sourceUrl));
export const storeOnlyTiles = TILE_STORE_ONLY.filter((url) => urls.has(url));
export const withdrawnTiles = new Set(TILE_WITHDRAWN.filter((url) => urls.has(url)));

export const reviewedTiles = RETAIL_TILES.map((t) => {
  const offer = offers.get(t.sourceUrl);
  return offer ? withTileOffer(t, offer) : t;
});
