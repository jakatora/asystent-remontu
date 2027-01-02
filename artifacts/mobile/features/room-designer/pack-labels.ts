import { BRICO_ARCHIVED, BRICO_PAINT_PRICES } from '@/data/designer-brico-review';
import { PACK_LABELS, type PackLabel } from '@/data/designer-pack-labels';
import type { FinishProduct } from './finish-catalog';
import { cabinetLabels } from './catalog-references';
import { validGtin } from './product-barcode';
import { parseProductLink } from './product-link';

const reviewed = new Map<string, PackLabel>();
for (const label of PACK_LABELS) {
  if (!validGtin(label.ean) || (label.other && !validGtin(label.other))) continue;
  reviewed.set(label.sourceUrl, label);
  if (!label.other && label.castUrl && parseProductLink(label.castUrl)?.sku === label.ean)
    reviewed.set(label.castUrl, label);
}

// Match the reviewed product page and the measured sale unit. An article number,
// the name of a collection or a similar slug are insufficient to pair two offers.
export function labelFinish(p: FinishProduct): FinishProduct {
  const fact = reviewed.get(p.sourceUrl);
  if (!fact || p.soldByPiece || p.roll || (p.tileEan && p.tileEan !== fact.ean)) return p;
  if ('liters' in fact) {
    if (p.wallFinish !== 'paint' || p.canLiters !== fact.liters) return p;
  } else if (p.canLiters || p.packageM2 !== fact.pack || p.piecesPerPack !== fact.count) return p;
  const { ean, other } = fact;
  return {
    ...p,
    packEan: ean,
    otherEan: other,
    ...('liters' in fact && fact.ceiling ? { ceiling: true } : {}),
    searchKeywords: [
      p.searchKeywords,
      ean,
      other,
      'liters' in fact && fact.ceiling && !p.ceiling ? 'sufit sufity sufitowa' : '',
    ]
      .filter(Boolean)
      .join(' '),
    ...(other
      ? {
          tileEan: undefined,
          formatNote: [p.formatNote, checkPackCodes(p.sourceUrl)].filter(Boolean).join(' · '),
        }
      : {}),
  };
}

export function reviewFinish(p: FinishProduct): FinishProduct {
  if (BRICO_ARCHIVED.has(p.sourceUrl)) return { ...p, formatNote: 'Produkt wycofany. Wybierz zamiennik.' };
  if (!p.packEan || p.otherEan || p.packagePricePLN != null || p.wallFinish !== 'paint') return p;
  const price = BRICO_PAINT_PRICES.find((row) => row.sourceUrl === p.sourceUrl);
  if (
    !price ||
    price.fetchedAt < p.fetchedAt ||
    price.ean !== p.packEan ||
    price.liters !== p.canLiters ||
    p.packageM2 <= 0 ||
    parseProductLink(p.sourceUrl)?.sku !== price.sku
  )
    return p;
  return {
    ...p,
    priceKind: 'zweryfikowana',
    packagePricePLN: price.value,
    pricePerM2: price.value / p.packageM2,
    fetchedAt: price.fetchedAt,
  };
}

// A shared listing can refer to two different labels. Never guess which box is on the shelf.
export function checkPackCodes(url?: string) {
  const codes = cabinetLabels(url);
  if (codes.length > 1) return 'Sprawdź na paczce · EAN ' + codes.join(' lub ');
  const fact = url ? reviewed.get(url) : undefined;
  return fact?.other ? 'Sprawdź na paczce · EAN ' + fact.ean + ' lub ' + fact.other : undefined;
}
