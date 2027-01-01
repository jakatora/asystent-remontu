import type { PartialFixtureCard } from './fixture-products';
// source: https://www.merkurymarket.pl/dywany/ and the per-product sourceUrl fields.
// See scripts/designer-rugs.mjs for SKU, unit, recency and variant checks.
const data: { cards: PartialFixtureCard[]; retired: string[] } = require('../../data/designer-rugs.json');
export const RUG_CARDS = data.cards;
export const RETIRED_RUGS = data.retired;
// Only first-party cards pass the LM importer. The search index also includes
// third-party listings, for which the retailer's pickup is not established.
const lm = new Set(RUG_CARDS.filter((c) => c.store === 'leroymerlin').map((c) => c.sku));
export function checkRugSeller(store: string | undefined, sku: string | undefined, name: string) {
  return store === 'leroymerlin' && !!sku && !lm.has(sku) && /\bdywan\b/i.test(name);
}
export function rugTerms(c?: PartialFixtureCard) {
  if (!c || c.kind !== 'rug') return '';
  const shape = c.rug?.shape;
  const w = c.widthCm,
    d = c.depthCm;
  return [
    shape === 'round'
      ? 'okrągły koło'
      : shape === 'rectangle'
        ? 'prostokątny'
        : shape === 'oval'
          ? 'owalny'
          : '',
    c.rug?.antiSlip ? 'antypoślizgowy' : '',
    w && d ? w + 'x' + d + ' ' + d + 'x' + w : '',
  ].join(' ');
}
