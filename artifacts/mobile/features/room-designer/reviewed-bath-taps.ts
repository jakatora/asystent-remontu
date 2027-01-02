import { BATH_TAPS } from '@/data/designer-bath-taps';
import { CAST_TAP_PRICES } from '@/data/designer-cast-tap-prices';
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

const reviews = new Map(CAST_TAP_PRICES.map((row) => [row.sourceUrl, row]));
export const retiredBathTaps: BathTap[] = [];
export const shopOnlyTapIds: string[] = [];
export const checkTapIds: string[] = [];

// Keep historical dimensions for installed mixers and suppress discontinued
// offers from the picker. A newer retailer import supersedes an older observation.
export const activeBathTaps: BathTap[] = [];
for (const tap of BATH_TAPS) {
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
    activeBathTaps.push({ ...tap, image: tap.image ?? row.image, fetchedAt: row.fetchedAt, value: row.value });
  }
}
