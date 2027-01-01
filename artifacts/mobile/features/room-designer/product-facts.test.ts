import { describe, expect, it } from 'vitest';
import { modelFields, usableFacts, type ProductFacts } from './product-facts';

// source: https://www.merkurymarket.pl/produkt/gres-solace-black-high-glossy-rekt-6060,151995.html
const url = 'https://www.merkurymarket.pl/produkt/gres-solace-black-high-glossy-rekt-6060,151995.html';
const tile: ProductFacts = {
  sourceUrl: url,
  name: 'Gres Solace Black',
  store: 'merkurymarket',
  sku: '151995',
  currency: 'PLN',
  checkedAt: '2027-01-01',
  dimensions: { widthCm: 60, lengthCm: 60, depthCm: null, heightCm: null },
  tile: { appliesTo: 'both', packM2: 1.44, count: 4, priceM2: 109, calculated: false },
  packagePLN: 156.96,
};

describe('Matching a store response to a design', () => {
  it('only accepts the requested shop and card', () => {
    expect(usableFacts(tile, url + '?ref=app')).toBe(true);
    expect(usableFacts({ ...tile, sourceUrl: url.replace('151995', '123456') }, url)).toBe(false);
    expect(usableFacts({ ...tile, sourceUrl: 2 as unknown as string }, url)).toBe(false);
    expect(usableFacts(tile, url.replace('merkurymarket', 'castorama'))).toBe(false);
  });
  it('rejects mixed units, empty dimensions, or contradictory pack sizes or prices', () => {
    for (const bad of [
      { piecePLN: 10 },
      { dimensions: {} },
      { packagePLN: 150 },
      { tile: { ...tile.tile, count: 3 } },
      { tile: { ...tile.tile, count: 3.99 } },
      { dimensions: { ...tile.dimensions, lengthCm: -30 } },
    ]) {
      expect(usableFacts({ ...tile, ...bad } as ProductFacts, url)).toBe(false);
    }
  });
  it('respects direction and full measurements', () => {
    const shower = {
      ...tile,
      packagePLN: undefined,
      tile: undefined,
      piecePLN: 1,
      dimensions: { widthCm: 80, lengthCm: 100, depthCm: null, heightCm: 190 },
    };
    expect(modelFields('shower', shower)).toEqual([100, 80, 190]);
    expect(modelFields('bed', shower)).toEqual([80, 100, 190]);
    expect(modelFields('shower', tile)).toBeUndefined();
  });
});
