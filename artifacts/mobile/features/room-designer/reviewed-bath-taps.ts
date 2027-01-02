import { BATH_TAPS } from '@/data/designer-bath-taps';
import { KITCHEN_TAPS } from '@/data/designer-taps';
import type { TapCard } from './tap-products';
import { CAST_TAP_PRICES } from '@/data/designer-cast-tap-prices';
import { RETAIL_TAP_OFFERS } from '@/data/designer-tap-offers';
import type { BathTap } from './bath-tap-products';

type Evidence = {
  sourceUrl: string;
  store: 'castorama';
  sku: string;
  fetchedAt: string;
  currency: 'PLN';
  unit: 'szt.';
  image?: string;
};
export type TapOffer = Evidence &
  ({ state: 'cart' | 'shop' | 'verify'; value: number } | { state: 'retired'; value?: never });

export type TapCarton = { mm: readonly [number, number, number]; grams: number };
export type RetailTapOffer = Omit<Evidence, 'store'> & { priorValue?: number; priorAt?: string } & (
    | {
        store: 'merkurymarket';
        state: 'cart';
        value: number;
        singlePLN: number;
        onRequest?: true;
        leadDays?: number;
        carton?: TapCarton;
      }
    | { store: 'merkurymarket'; state: 'package'; pieces: number; referencePLN: number; value?: never }
    | { store: 'merkurymarket'; state: 'regional'; value: number }
    | { store: 'leroymerlin'; state: 'cart'; value: number; fromPLN: number; seller?: string }
    | {
        store: 'leroymerlin';
        state: 'partner';
        seller: string;
        fromPLN: number;
        referencePLN: number;
        value?: never;
      }
    | { store: 'leroymerlin' | 'merkurymarket'; state: 'verify'; value: number; noTransport?: true }
  );
export const tapOffers = new Map<string, RetailTapOffer>();
const retail = new Map(RETAIL_TAP_OFFERS.map((r) => [r.sourceUrl, r]));
const market = new Map<string, RetailTapOffer>();
export function marketTap(sku?: string) {
  return sku ? market.get(sku) : undefined;
}
export function currentTapOffer(row: RetailTapOffer, now: number) {
  const age = now - Date.parse(row.fetchedAt + 'T00:00:00+01:00');
  return age >= 0 && age < 30 * 86400000;
}
// A carton or an offer with no sale unit is useful for reference but cannot
// become an observed price per piece, even if the user later enters a price.
export function tapReference(url: string, now = Date.now()) {
  const row = tapOffers.get(url);
  if (row && (row.state === 'package' || row.state === 'partner') && currentTapOffer(row, now)) return row;
}

const reviews = new Map(CAST_TAP_PRICES.map((row) => [row.sourceUrl, row]));
export const retiredBathTaps: BathTap[] = [];
export const shopOnlyTapIds: string[] = [];
export const checkTapIds: string[] = [];

// Keep historical dimensions for installed mixers and suppress discontinued
// offers from the picker. A newer retailer import supersedes an older observation.
function reviewedOffer(tap: BathTap | TapCard) {
  const offer = retail.get(tap.sourceUrl);
  if (
    offer &&
    offer.store === tap.store &&
    offer.sku === tap.sku &&
    offer.currency === tap.currency &&
    offer.fetchedAt >= tap.fetchedAt &&
    offer.unit === 'szt.'
  ) {
    tapOffers.set(tap.sourceUrl, offer);
    if (offer.store === 'merkurymarket') market.set(offer.sku, offer);
    return offer;
  }
}
export const reviewedKitchenTaps: TapCard[] = KITCHEN_TAPS.map((tap) => {
  const offer = reviewedOffer(tap);
  return offer ? { ...tap, value: offer.value, fetchedAt: offer.fetchedAt } : tap;
});
export const activeBathTaps: BathTap[] = [];
for (const tap of BATH_TAPS) {
  const offer = reviewedOffer(tap);
  if (offer) {
    activeBathTaps.push({ ...tap, value: offer.value, fetchedAt: offer.fetchedAt });
    continue;
  }
  const row = reviews.get(tap.sourceUrl);
  if (
    !row ||
    row.store !== tap.store ||
    row.sku !== tap.sku ||
    row.fetchedAt < tap.fetchedAt ||
    row.currency !== tap.currency ||
    row.unit !== 'szt.'
  ) {
    activeBathTaps.push(tap);
  } else if (row.state === 'retired') {
    retiredBathTaps.push({ ...tap, value: undefined });
  } else {
    if (row.state === 'shop') shopOnlyTapIds.push(row.sku);
    if (row.state === 'verify') checkTapIds.push(row.sku);
    activeBathTaps.push({
      ...tap,
      image: tap.image ?? row.image,
      fetchedAt: row.fetchedAt,
      value: row.value,
    });
  }
}
