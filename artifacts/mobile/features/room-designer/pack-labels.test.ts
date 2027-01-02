import { describe, it, expect } from 'vitest';
import { PACK_LABELS, MATCHED_SURFACES } from '@/data/designer-pack-labels';
import { HANDLES } from '@/data/designer-handles';
import { WORKTOPS } from '@/data/designer-worktops';
import { createRoomDesign } from './factory';
import { BRICO_ARCHIVED, BRICO_PAINT_PRICES } from '@/data/designer-brico-review';
import { isWithdrawn } from './withdrawn-products';
import { needsStockCheck } from './cartons';
import { getFinishProduct, FINISH_CATALOG, filterFinishCatalog, saleUnit } from './finish-catalog';
import { barcode, supplementalHits, asShopGood } from './local-shop';
import { matchingPack, packAlternative } from './pack-alternative';
import { labelFinish, reviewFinish } from './pack-labels';
import { barcodeSvg, validGtin } from './product-barcode';
import { looksLikeLink, parseProductLink } from './product-link';
import { purchaseFacts } from './purchase-report';
import { buildOrders } from './room-orders';
import { localCodeOffers, searchLocalGoods } from './shop-browser';
import { parseDesign, serializeDesign } from './serialize';
import { searchTerms } from './search';
import { estimateRoomCost } from './room-cost';
import { printShoppingOnly } from './estimate-print';

const at = Date.parse('2027-01-02T09:00:00Z');
const room = {
  ...createRoomDesign({
    roomType: 'kuchnia',
    lengthM: 3.6,
    widthM: 3,
    heightM: 2.6,
    withStarterLayout: false,
  }),
  openings: [],
  items: [],
};
const source = (ean: string) =>
  FINISH_CATALOG.find((p) => p.packEan === ean && p.sourceUrl.includes('bricomarche.pl'))!;
const twin = (ean: string) =>
  FINISH_CATALOG.find((p) => p.packEan === ean && p.sourceUrl.includes('castorama.pl'))!;
const floor = source('4003992570830');
const paint = source('5902829026870');
const kitchen = {
  ...room,
  floorMaterialId: floor.id,
  floorFinish: floor.floorFinish!,
  wallMaterialId: paint.id,
  wallFinish: paint.wallFinish!,
};

describe('Reviewed pack labels and supplier comparison', () => {
  it('keeps a traceable specification separate from the price of each offer', () => {
    expect(new Set(PACK_LABELS.map((p) => p.sourceUrl)).size).toBe(30);
    expect(PACK_LABELS.filter((p) => p.castUrl)).toHaveLength(7);
    for (const fact of PACK_LABELS) {
      if (BRICO_ARCHIVED.has(fact.sourceUrl)) {
        expect(source(fact.ean)).toBeUndefined();
        continue;
      }
      const p = source(fact.ean);
      expect(p.sourceUrl).toBe(fact.sourceUrl);
      expect(fact.fetchedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(validGtin(fact.ean)).toBe(true);
      expect(p.otherEan).toBe(fact.other);
      expect(barcode(fact.sourceUrl)).toBe(fact.other ? undefined : fact.ean);
      if (fact.castUrl) {
        const second = twin(fact.ean);
        expect(second.sourceUrl).toBe(fact.castUrl);
        expect(parseProductLink(fact.castUrl)).toMatchObject({ store: 'castorama', sku: fact.ean });
        expect(matchingPack(p, second)).toBe(true);
        expect(second.color).toBe(p.color);
        expect(second.ceiling).toBe(p.ceiling);
        expect(second.packagePricePLN).toBeGreaterThan(0);
        const result = packAlternative(
          { ...kitchen, wallMaterialId: p.id },
          p,
          p.canLiters ? 'wall' : 'floor',
          'all'
        );
        expect(result?.product.id).toBe(second.id);
      }
    }
    for (const f of MATCHED_SURFACES) {
      expect(f).toMatchObject({ currency: 'PLN', store: 'castorama', fetchedAt: '2027-01-02' });
      expect(f.image).toMatch(/^https:\/\/media2\.castorama\.pl\//);
      expect(twin(f.sku).packagePricePLN).toBe(f.value);
    }
    const products = FINISH_CATALOG.filter((p) => p.sourceUrl.includes('bricomarche.pl'));
    expect(products.length + BRICO_ARCHIVED.size).toBeGreaterThanOrEqual(164);
    expect(
      products.filter(
        (p) => !purchaseFacts({ url: p.sourceUrl, unit: saleUnit(p), quantity: 2, finishId: p.id }).code
      )
    ).toEqual([]);
  });

  it('finds labels copied from packaging in both local searches, including the EAN colon', () => {
    for (const query of [
      '4003992570830',
      '4 003992 570830',
      'EAN: 4 003992 570830',
      'gtin-13: 4003992570830',
    ]) {
      expect(looksLikeLink(query)).toBe(false);
      expect(searchTerms(query)).toEqual(['4003992570830']);
      expect(
        filterFinishCatalog({ query })
          .map((p) => p.id)
          .sort()
      ).toEqual([floor.id, twin('4003992570830').id].sort());
    }
  });

  it('finds both suppliers in the whole department catalog', () => {
    expect(
      searchLocalGoods('EAN: 4 003992 570830')
        .map((p) => p.url)
        .sort()
    ).toEqual([floor.sourceUrl, twin('4003992570830').sourceUrl].sort());
  });

  it('finds pasted codes in supplemental cards without treating them as links', () => {
    expect(supplementalHits('EAN: 5 902829 026870').map((p) => p.url)).toContain(paint.sourceUrl);
    expect(looksLikeLink('https://www.castorama.pl/')).toBe(true);
    expect(looksLikeLink('ean:javascript:1')).toBe(true);
    expect(searchTerms('płytki 30 x 120 cm')).toContain('30x120');
  });

  it.each([
    ['5901503218693', '5901503230848'],
    ['2050003104272', '5901771051565'],
    ['5901503230442', '5905427710493'],
  ])('offers both codes for %s without printing or comparing a guessed barcode', (first, other) => {
    const tile = source(first);
    for (const query of [first, other]) {
      expect(localCodeOffers(query, ['bricomarche']).map((g) => g.url)).toContain(tile.sourceUrl);
      expect(filterFinishCatalog({ query })).toContain(tile);
      expect(supplementalHits(query).map((h) => h.url)).toContain(tile.sourceUrl);
    }
    const facts = purchaseFacts({ url: tile.sourceUrl, quantity: 1, unit: 'opak.', finishId: tile.id });
    expect(facts.code).toContain(first + ' lub ' + other);
    expect(barcodeSvg(facts.ean)).toBe('');
    expect(barcode(tile.sourceUrl)).toBeUndefined();
    expect(tile.tileEan).toBeUndefined();
    expect(packAlternative(kitchen, tile, 'floor', 'all')).toBeUndefined();
    expect(purchaseFacts({ url: tile.sourceUrl, quantity: 1, unit: 'opak.' }).code).toBe(facts.code);
  });

  it('rejects different pack sizes, quantities, units, shops, incompatible uses and unrelated pages', () => {
    const panel = twin(floor.packEan!);
    for (const changes of [
      { tileWM: 0.21 },
      { tileHM: 0.98 },
      { piecesPerPack: 9 },
      { packageM2: 1.93 },
      { soldByPiece: true },
      { sourceUrl: floor.sourceUrl },
      { otherEan: '5901503230848' },
    ]) {
      expect(matchingPack(floor, { ...panel, ...changes })).toBe(false);
    }
    for (const changes of [
      { coats: 1 },
      { canLiters: 5 },
      { coverageM2PerLiter: 12 },
      { packEan: undefined },
    ]) {
      expect(matchingPack(paint, { ...twin(paint.packEan!), ...changes })).toBe(false);
    }
    const raw = { ...paint, packEan: undefined };
    expect(labelFinish({ ...raw, canLiters: 5 }).packEan).toBeUndefined();
    expect(labelFinish({ ...raw, sourceUrl: raw.sourceUrl + '-new' }).packEan).toBeUndefined();
    expect(packAlternative({ ...kitchen, roomType: 'lazienka' }, paint, 'wall', 'all')).toBeUndefined();
    expect(packAlternative(kitchen, paint, 'floor', 'all')).toBeUndefined();
    expect(packAlternative(kitchen, source('5902829029208'), 'wall', 'all')).toBeUndefined();
    const separate = asShopGood(parseProductLink(panel.sourceUrl)!);
    expect(packAlternative({ ...kitchen, goods: [separate] }, floor, 'floor', 'all')).toBeUndefined();
  });

  it('charges whole boxes and keeps the price estimate distinct from a dated retail price and delivery', () => {
    const destination = { postcode: '30-001', now: at };
    const offer = packAlternative(kitchen, floor, 'floor', 'all', destination)!;
    expect(offer.line).toMatchObject({ unitPricePLN: 98.61, quantity: 7, totalPLN: 690.27 });
    expect(offer.delta).toBe(-69.23);
    expect(offer.estimated).toBe(true);
    expect(offer.shippedDelta).toBeUndefined();
    expect(offer.order?.cart.final).toBeUndefined();
    expect(offer.order?.cart).toEqual(
      buildOrders([offer.preview], { postcode: '30-001', pickup: false, shareTools: false }, [], [], at)
    );
    expect(parseDesign(serializeDesign(offer.preview))?.floorMaterialId).toBe(offer.product.id);
    expect(kitchen.floorMaterialId).toBe(floor.id);
    const manual = packAlternative(
      { ...kitchen, priceOverrides: { [floor.id]: 86 } },
      floor,
      'floor',
      'all'
    )!;
    expect(manual.manual).toBe(false);
    expect(manual.delta).toBe(88.27);
    expect(manual.estimated).toBe(false);
    const back = packAlternative(manual.preview, manual.product, 'floor', 'all')!;
    expect(back.line.unitPricePLN).toBe(86);
    expect(back.manual).toBe(true);
  });

  it('keeps checked paint prices by pack and never transfers them to a different or newer offer', () => {
    expect(BRICO_PAINT_PRICES.map((p) => p.value)).toEqual([107, 94.99, 167]);
    for (const price of BRICO_PAINT_PRICES) {
      const p = source(price.ean);
      expect(p).toMatchObject({
        packagePricePLN: price.value,
        sourceUrl: price.sourceUrl,
        priceKind: 'zweryfikowana',
        canLiters: price.liters,
        fetchedAt: price.fetchedAt,
      });
      const article = localCodeOffers(price.ean, ['bricomarche']).find((g) => g.url === price.sourceUrl);
      expect(article).toMatchObject({ price: price.value, unit: price.unit });
      const raw = { ...p, packagePricePLN: undefined };
      for (const change of [
        { otherEan: '5901503230848' },
        { packEan: '5901503230848' },
        { canLiters: 1 },
        { fetchedAt: '2027-01-03' },
        { packagePricePLN: 101 },
        { sourceUrl: p.sourceUrl + '-other' },
      ]) {
        const input = { ...raw, ...change };
        expect(reviewFinish(input)).toBe(input);
      }
    }
  });

  it('keeps the measurements of old rooms but blocks discontinued offers even for pickup', () => {
    expect(BRICO_ARCHIVED.size).toBe(3);
    for (const url of BRICO_ARCHIVED) {
      const id = url.includes('/gres-')
        ? 'brico-tweed-grey'
        : 'finish:store:bricomarche:' + parseProductLink(url)!.sku;
      const p = getFinishProduct(id)!;
      expect(p.sourceUrl).toBe(url);
      expect(isWithdrawn(url)).toBe(true);
      expect(FINISH_CATALOG).not.toContain(p);
      expect(p.formatNote).toMatch(/wycofany/);
      const old = p.canLiters
        ? { ...kitchen, wallMaterialId: p.id }
        : { ...kitchen, floorMaterialId: p.id, floorFinish: p.floorFinish! };
      const saved = parseDesign(serializeDesign(old))!;
      const cart = buildOrders([saved], { postcode: '', pickup: true, shareTools: false }, [], [], at);
      expect(cart.lines.some((l) => l.url === url && l.quantity > 0)).toBe(true);
      expect(cart.orders.some((o) => o.withdrawn)).toBe(true);
      expect(cart.final).toBeUndefined();
    }
    const check = 'https://www.bricomarche.pl/gres-szkliwiony-blonze-grey-60-x-60-cm-egen';
    expect(needsStockCheck(check)).toBe(true);
    expect(isWithdrawn(check)).toBe(false);
  });

  it('compares paint by whole cans including any shared ceiling and skips unpriced selections', () => {
    const cast = twin(paint.packEan!);
    const offer = packAlternative(kitchen, paint, 'wall', 'all')!;
    expect(offer.delta).toBe(34);
    const unpriced = source('5902829027709');
    const unknown = packAlternative({ ...kitchen, wallMaterialId: unpriced.id }, unpriced, 'wall', 'all');
    expect(unknown?.line.unitPricePLN).toBeGreaterThan(0);
    expect(unknown?.delta).toBeUndefined();
    expect(offer.line).toMatchObject({ unitPricePLN: 124, quantity: 2, totalPLN: 248 });
    expect(packAlternative(offer.preview, cast, 'wall', 'all')?.delta).toBe(-34);
    const partial = packAlternative({ ...kitchen, ceilingPaintId: cast.id }, paint, 'wall', 'north')!;
    expect(partial.preview.wallMaterialOverrides?.north).toBe(cast.id);
    expect(partial.preview.wallMaterialId).toBe(paint.id);
    expect(partial.line.name).toContain('ściany i sufit');
    expect(partial.delta).toBe(124);
    const result = printShoppingOnly(estimateRoomCost(partial.preview), room.name);
    expect(result).toContain('EAN 5902829026870');
    expect(result).toContain('2,5 l w puszce');
  });

  it('uses the worktop EAN and keeps a retailer article distinct from a barcode', () => {
    const tops = [...WORKTOPS, ...HANDLES].filter(
      (p) => p.store === 'bricomarche' || p.store === 'castorama'
    );
    expect(tops.length).toBeGreaterThan(0);
    for (const top of tops) {
      const row = purchaseFacts({ url: top.sourceUrl, quantity: 1, unit: top.unit });
      expect(validGtin(row.ean)).toBe(true);
      expect(row.ean).toBe(top.store === 'castorama' ? top.sku : top.article);
      expect(barcodeSvg(row.ean)).toContain('<svg');
    }
    const handle = HANDLES.find((p) => p.store === 'merkurymarket' && p.sku === '231600')!;
    const row = purchaseFacts({ url: handle.sourceUrl, quantity: 1, unit: handle.unit });
    expect(row.code).toBe('Kod 5001014');
    expect(row.ean).toBeUndefined();
  });

  it('prints only a validated code for tools and furniture, never an arbitrary numeric reference', () => {
    for (const query of ['5901878209944', '5902115748943']) {
      const goods = searchLocalGoods('EAN: ' + query);
      expect(goods.length).toBeGreaterThan(0);
      for (const good of goods) {
        const facts = purchaseFacts(good);
        expect(facts.ean).toBe(query);
        expect(barcodeSvg(facts.ean)).toContain('<svg');
        expect(printShoppingOnly(estimateRoomCost({ ...room, goods: [good] }), room.name)).toContain(
          'EAN ' + query
        );
      }
    }
    expect(
      purchaseFacts({ url: floor.sourceUrl, unit: 'szt.', quantity: 1, finishId: floor.id }).ean
    ).toBeUndefined();
    for (const code of ['0000000000000', '5901878209945', '12345', 'foo'])
      expect(validGtin(code)).toBe(false);
    expect(
      purchaseFacts({
        url: 'https://www.castorama.pl/test/5901878209944_CAPL.prd',
        unit: 'szt.',
        quantity: 2,
      }).ean
    ).toBeUndefined();
  });
});
