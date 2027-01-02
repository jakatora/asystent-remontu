import { BRICO_ARCHIVED } from '@/data/designer-brico-review';
import { CAST_RETIRED } from '@/data/designer-cast-tiles';
import { WITHDRAWN } from '@/data/designer-compared';
import { RETIRED_RUGS } from './rug-cards';
import { withdrawnTiles } from './tile-offers';
import { retiredBathTaps } from './reviewed-bath-taps';
import { parseProductLink } from './product-link';

// Retired product pages may remain in an older sitemap.
const withdrawn = new Set<string>([
  ...BRICO_ARCHIVED,
  ...WITHDRAWN,
  ...CAST_RETIRED,
  ...withdrawnTiles,
  ...retiredBathTaps.map(t => t.sourceUrl),
  ...RETIRED_RUGS,
  // Leroy Merlin explicitly marks this item as no longer available on 2027-01-01.
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-hiszpanski-el-molino-betera-black-white-mat-58x58-gat-i-78156284.html
  'https://www.leroymerlin.pl/produkty/gres-szkliwiony-hiszpanski-el-molino-betera-black-white-mat-58x58-gat-i-78156284.html',
  // HTTP 404 on 2027-01-01.
  // source: https://www.merkurymarket.pl/produkt/zlew-danton-750x420-beton-bateria,31499.html
  'https://www.merkurymarket.pl/produkt/zlew-danton-750x420-beton-bateria,31499.html',
  // source: https://www.merkurymarket.pl/produkt/zlew-danton-750x420-czarny-bateria,31498.html
  'https://www.merkurymarket.pl/produkt/zlew-danton-750x420-czarny-bateria,31498.html',
  // source: https://www.merkurymarket.pl/produkt/zlew-danton-750x420-bateria,31497.html
  'https://www.merkurymarket.pl/produkt/zlew-danton-750x420-bateria,31497.html',
]);
const withdrawnCodes = new Set(
  [...withdrawn]
    .map((url) => parseProductLink(url))
    .filter(Boolean)
    .map((p) => p!.store + ':' + p!.sku)
);
export function isWithdrawnCard(card: { sourceUrl: string; store: string; sku: string }) {
  return withdrawn.has(card.sourceUrl) || withdrawnCodes.has(card.store + ':' + card.sku);
}
export function isWithdrawn(url?: string) {
  if (!url) return false;
  if (withdrawn.has(url)) return true;
  const ref = parseProductLink(url);
  return !!ref && withdrawnCodes.has(ref.store + ':' + ref.sku);
}
