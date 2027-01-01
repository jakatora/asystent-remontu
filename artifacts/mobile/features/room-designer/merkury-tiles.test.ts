import { describe, expect, it } from 'vitest';
import { MK_TILES, MK_PARTIAL } from '@/data/designer-merkury-tiles';
import {
  FINISH_CATALOG,
  filterFinishCatalog,
  getFinishProduct,
  quantityForFinish,
  saleUnit,
} from './finish-catalog';
import { asFinish } from './store-finishes';
import { parseProductLink } from './product-link';
import { cartonFor, cartonIssue, cartonContents } from './cartons';
import { searchLocalGoods, additionalTiles } from './shop-browser';
import { buildSurface } from './surface-input';
import { coverageFromSize } from './tile-hints';
import { usableFacts, comparablePrice, type ProductFacts } from './product-facts';

describe('Merkury checkout and shop article codes', () => {
  const id = 'store:merkurymarket:';
  it('keeps checked products unique and maps each image and article to its own SKU', () => {
    const seen = new Set<string>();
    for (const c of [...MK_TILES, ...MK_PARTIAL]) {
      expect(seen.has(c.sku)).toBe(false);
      seen.add(c.sku);
      expect(parseProductLink(c.sourceUrl)).toMatchObject({ store: c.store, sku: c.sku });
      expect(c.article).toMatch(/^\d{5,10}$/);
      if (c.image) expect(c.image).toContain('/sklep_oferta/' + c.sku + '/');
      if (c.unitsPerCarton) {
        expect(c.value).toBeCloseTo(c.unitsPerCarton * c.perPiecePLN!, 2);
        expect(c.soldByPiece).toBeUndefined();
      }
    }
    expect(seen.size).toBeGreaterThanOrEqual(791);
    expect(additionalTiles('merkurymarket')).toHaveLength(0);
  });
  it('uses the area from the checkout without fabricating a count', () => {
    const [wall] = filterFinishCatalog({ roomType: 'lazienka', appliesTo: 'wall', query: '3512784' });
    expect(wall).toMatchObject({
      id: 'tile:' + id + '138237',
      appliesTo: 'wall',
      packagePricePLN: 134.82,
      packageM2: 1.8,
    });
    expect(wall.piecesPerPack).toBeUndefined();
    expect(quantityForFinish(wall, 32.12)).toMatchObject({ packages: 20, totalPLN: 2696.4 });
    expect(
      filterFinishCatalog({ appliesTo: 'floor', query: 'czarna płytka', roomType: 'lazienka' }).some((t) =>
        t.sourceUrl.endsWith(',114459.html')
      )
    ).toBe(true);
  });
  it('requires manual confirmation for sheet area and charges only for full boxes of 22', () => {
    const [good] = searchLocalGoods('3513431');
    expect(good).toMatchObject({ id: id + '163338', price: 371.8, unit: 'opak.' });
    const c = cartonFor(good.id)!;
    expect(c.pack).toBeUndefined();
    expect(cartonIssue(good.id, 'lazienka')).toMatch(/wilgotnych/);
    expect(cartonIssue(good.id, 'kuchnia', 'floor')).toMatch(/ścianie/);
    expect(coverageFromSize(good.name, ['30', '30'], c.unitsPerCarton)).toBe(1.98);
    const draft = buildSurface(good, 'tile', ['30', '30', '1,98'], '371,80', '#222225');
    if (!('product' in draft)) throw Error('missing sheet');
    const product = asFinish(draft.product)!;
    expect(product).toMatchObject({
      wallFinish: 'tiles',
      appliesTo: 'wall',
      piecesPerPack: 22,
      dryOnly: true,
      look: 'mozaika',
    });
    expect(saleUnit(product)).toEqual('opak.');
    expect(quantityForFinish(product, 32.12)).toMatchObject({ packages: 18, totalPLN: 6692.4 });
    expect(cartonContents(good.url, 18)).toBe('18 opak. × 22 szt. = 396 szt.');
    expect(cartonContents(good.url, 1.3)).toBeUndefined();
    expect(draft.product.checkedOn).toBeUndefined();
  });
  it('uses exact sheet area without rounding early and skips irregular shapes', () => {
    const [good] = searchLocalGoods('224440');
    expect(good).toMatchObject({ unit: 'szt.', price: 34.9 });
    expect(coverageFromSize(good.name, ['29', '29,5'])).toBe(0.08555);
    for (const name of [
      'Mozaika heksagon',
      'Big Chevron',
      'Mozaika Triangle',
      'Arabeska',
      'Płytka Romb',
      'Octagon',
    ])
      expect(coverageFromSize(name, ['30', '30'])).toBeUndefined();
    for (const n of [0, 2.1, 1001, NaN]) expect(coverageFromSize('Piano', ['30', '30'], n)).toBeUndefined();
    for (const w of ['400,01', '-1', '1e2', '', '0'])
      expect(coverageFromSize('Piano', [w, '30'])).toBeUndefined();
  });
  it('reports both quantities on a contradiction and preserves unpriced legacy geometry outside the picker', () => {
    const issue = cartonIssue(id + '225979', 'kuchnia');
    expect(issue).toMatch(/1,42 m².+1,44 m²/);
    expect(cartonFor(id + '225979')?.pack).toBeUndefined();
    const archived = getFinishProduct('tile:' + id + '211455')!;
    expect(archived.packagePricePLN).toBeUndefined();
    expect(archived.packageM2).toBe(1.44);
    expect(FINISH_CATALOG).not.toContain(archived);
    expect(FINISH_CATALOG.some((t) => t.sourceUrl.endsWith(',211455.html'))).toBe(false);
  });
  it('matches only the same sale unit, quantity and fully validated amount on refresh', () => {
    const card = cartonFor(id + '163338')!;
    const data: ProductFacts = {
      store: 'merkurymarket',
      name: card.name,
      sku: card.sku,
      sourceUrl: card.sourceUrl,
      checkedAt: '2027-01-01',
      currency: 'PLN',
      dimensions: { widthCm: 30, lengthCm: 30, depthCm: null, heightCm: null },
      carton: { pieces: 22, priceEach: 16.9 },
      packagePLN: 371.8,
    };
    expect(usableFacts(data, card.sourceUrl)).toBe(true);
    expect(comparablePrice(data, 'opak.', 1.98, 22)).toBe(371.8);
    expect(comparablePrice(data, 'opak.', 1.98, 20)).toBeUndefined();
    expect(comparablePrice(data, 'szt.')).toBeUndefined();
    for (const carton of [
      { pieces: 22.5, priceEach: 16.9 },
      { pieces: 22, priceEach: 16.901 },
      { pieces: 22 },
      { pieces: 22, priceEach: 16.9, packM2: 1.98 },
      { pieces: 21, priceEach: 16.9 },
      { packM2: 1.8, priceM2: 74.9 },
      { packM2: 0, priceM2: 0 },
    ])
      expect(usableFacts({ ...data, carton }, card.sourceUrl)).toBe(false);
    const packet = { ...data, packagePLN: 134.82, carton: { packM2: 1.8, priceM2: 74.9 } };
    expect(usableFacts(packet, card.sourceUrl)).toBe(true);
    expect(comparablePrice(packet, 'opak.', 1.8)).toBe(134.82);
    expect(comparablePrice(packet, 'opak.', 1.81)).toBeUndefined();
    expect(comparablePrice({ ...packet, conflicting: true }, 'opak.', 1.8)).toBeUndefined();
    expect(
      comparablePrice({ ...data, carton: undefined, packagePLN: undefined, piecePLN: 34.9 }, 'szt.', 0.08555)
    ).toBe(34.9);
  });
});
