import { WHITE_PAINTS } from '@/data/designer-white-paints';
import { PAINT_CARDS } from '@/data/designer-paint-tools';
import { PRICED_TRIMS } from '@/data/designer-linerio-trims';
import { SLAT_CARDS } from '@/data/designer-slat-panels';
import { OPENING_MODELS } from '@/data/designer-openings';
import { RETAIL_CABINETS } from '@/data/designer-retail-cabinets';
import { BATH_MANUAL } from '@/data/designer-bath-manual';
import { BATH_TAPS } from '@/data/designer-bath-taps';
import { BED_MANUAL, BED_MODELS, BED_PARTS } from '@/data/designer-bedroom';
import { CABINET_OFFERS } from '@/data/designer-cabinet-offers';
import { FIXTURE_DELIVERY } from '@/data/designer-fixture-delivery';
import { HANDLES } from '@/data/designer-handles';
import { MK_PARTIAL, MK_TILES } from '@/data/designer-merkury-tiles';
import { HEAT_CARDS } from '@/data/designer-radiators';
import { SINK_OFFERS } from '@/data/designer-sink-offers';
import { KITCHEN_TAPS } from '@/data/designer-taps';
import { SHOWER_TRAYS } from '@/data/designer-trays';
import { WORKTOPS } from '@/data/designer-worktops';
import { validGtin } from './product-barcode';
import { parseProductLink } from './product-link';

type Card = { store: string; sourceUrl: string; sku: string; article?: string };

// Product sheets and delivery quotes have the number printed on the shelf.
// The last digits of a Merkury URL identify the page, not the article.
export function reviewedReferences(groups: readonly (readonly Card[])[]) {
  const values = new Map<string, string>();
  for (const group of groups)
    for (const p of group) {
      if (!p.article) continue;
      if (
        p.store === 'merkurymarket'
          ? !/^\d{6,7}$/.test(p.article)
          : p.store !== 'bricomarche' || p.article.length !== 13 || !validGtin(p.article)
      )
        continue;
      const link = parseProductLink(p.sourceUrl);
      if (!link || link.store !== p.store || link.sku !== p.sku || link.url !== p.sourceUrl) continue;
      const old = values.get(p.sourceUrl);
      values.set(p.sourceUrl, old !== undefined && old !== p.article ? '' : p.article);
    }
  return (url?: string) => (url ? values.get(url) || undefined : undefined);
}

const reference = reviewedReferences([
  WHITE_PAINTS,
  PAINT_CARDS,
  BATH_MANUAL,
  BATH_TAPS,
  BED_MANUAL,
  BED_MODELS,
  BED_PARTS,
  CABINET_OFFERS,
  FIXTURE_DELIVERY,
  HANDLES,
  MK_PARTIAL,
  MK_TILES,
  PRICED_TRIMS,
  SLAT_CARDS,
  OPENING_MODELS.filter((o) => o.store === 'merkurymarket' && o.code).map((o) => ({ ...o, article: o.code })),
  HEAT_CARDS,
  SINK_OFFERS,
  KITCHEN_TAPS,
  SHOWER_TRAYS,
  WORKTOPS,
]);

export const storeArticle = (url?: string) =>
  url?.startsWith('https://www.merkurymarket.pl/') ? reference(url) : undefined;
// The Brico importers for worktops, handles and radiators read article from the EAN field.
export const bricoLabel = (url?: string) =>
  url?.startsWith('https://www.bricomarche.pl/') ? reference(url) : undefined;

// Brico sometimes lists several pack labels for the same cabinet. Preserve
// all of them for lookups, but never print one of them as the sole barcode.
const cabinetCodes = new Map<string, readonly string[]>();
for (const offer of RETAIL_CABINETS) {
  if (offer.store !== 'bricomarche' || !offer.codes?.length || !offer.codes.every(validGtin)) continue;
  const ref = parseProductLink(offer.sourceUrl);
  if (ref?.store === offer.store && ref.sku === offer.sku && ref.url === offer.sourceUrl)
    cabinetCodes.set(offer.sourceUrl, offer.codes);
}
export const cabinetLabels = (url?: string) => (url && cabinetCodes.get(url)) || [];
