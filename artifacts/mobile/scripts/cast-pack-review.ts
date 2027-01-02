import { filterFinishCatalog } from '@/features/room-designer/finish-catalog';
import { patternStore } from '@/features/room-designer/tile-kit-selection';
import { parseProductLink } from '@/features/room-designer/product-link';
import { packOffers } from '@/features/room-designer/supply-range';

export type CastWeight = {
  sourceUrl: string;
  store: 'castorama';
  sku: string;
  fetchedAt: string;
  unit: 'opak.' | 'worek';
  grams: number;
  pack?: number;
};

export type WeightEvidence = {
  shop: string;
  ready: boolean;
  unit: string;
  url: string;
  sku: string;
  fetchedAt: string;
  kg: number;
  pack?: number;
  count?: number;
};

export function castCatalogue() {
  const cards = new Map<string, { pack?: number; count?: number; bag?: number }>();
  for (const surface of ['floor', 'wall'] as const) {
    for (const p of filterFinishCatalog({ roomType: 'lazienka', appliesTo: surface, query: '' })) {
      if (patternStore(p, surface) !== 'castorama') continue;
      cards.set(p.sourceUrl, { pack: p.packageM2, count: p.piecesPerPack });
    }
  }
  for (const p of packOffers) {
    if (p.store === 'castorama' && p.family === 'adhesive' && p.unit === 'worek')
      cards.set(p.sourceUrl, { bag: p.size });
  }
  return cards;
}

export function reviewWeights(evidence: readonly WeightEvidence[], cards = castCatalogue()) {
  const result: CastWeight[] = [],
    seen = new Set<string>();
  const skipped: { sku: string; reason: string }[] = [];
  for (const item of evidence) {
    const { url, sku, fetchedAt, kg, pack, count } = item;
    const ref = parseProductLink(url);
    if (
      item.shop !== 'Castorama Polska' ||
      item.ready !== true ||
      item.unit !== (pack != null ? 'opak.' : 'worek')
    )
      throw Error('Sprawdź sprzedawcę lub jednostkę ' + sku);
    if (
      !ref ||
      ref.store !== 'castorama' ||
      ref.sku !== sku ||
      !/^https:\/\/www\.castorama\.pl\/[a-z\d-]+\/\d{13}_CAPL\.prd$/.test(url) ||
      !cards.has(url)
    )
      throw Error('Sprawdź adres i kod produktu ' + sku);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(fetchedAt) ||
      !Number.isFinite(Date.parse(fetchedAt)) ||
      new Date(fetchedAt).toISOString().slice(0, 10) !== fetchedAt
    )
      throw Error('Sprawdź datę ' + sku);
    if (seen.has(sku)) throw Error('Powtórzony kod ' + sku);
    seen.add(sku);
    const p = cards.get(url)!;
    const grams = Math.round(kg * 1000);
    if (!Number.isSafeInteger(grams) || grams <= 0 || grams / 1000 !== kg) throw Error('Sprawdź masę ' + sku);
    if (p.bag != null) {
      if (p.bag !== kg || pack != null || count != null) throw Error('Sprawdź worek ' + sku);
    } else {
      if (!pack || pack !== p.pack) {
        skipped.push({ sku, reason: 'pokrycie' });
        continue;
      }
      if (
        (count != null && (!Number.isSafeInteger(count) || count <= 0)) ||
        (count != null && p.count != null && count !== p.count)
      ) {
        skipped.push({ sku, reason: 'liczba sztuk' });
        continue;
      }
      // Quarantine implausible weights for manual review. Never multiply a
      // one-piece weight by a guessed number of pieces per carton.
      if (kg / pack < 11 || kg / pack > 28) {
        skipped.push({ sku, reason: 'masa do sprawdzenia' });
        continue;
      }
    }
    result.push({
      sourceUrl: url,
      store: 'castorama',
      sku,
      fetchedAt,
      unit: p.bag != null ? 'worek' : 'opak.',
      grams,
      pack,
    });
  }
  return { result: result.sort((a, b) => a.sku.localeCompare(b.sku)), skipped };
}
