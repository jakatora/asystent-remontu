import { describe, expect, it } from 'vitest';
import { RETAIL_TILES } from '@/data/designer-finishes';
import { TILE_OFFERS, TILE_PRICE_CHECKS, TILE_STORE_ONLY, TILE_WITHDRAWN } from '@/data/designer-tile-offers';
import { refreshCarton, tilePriceChange, withTileOffer } from './tile-offers';
import { inStoreOnly, sellerFor } from './cartons';
import {
  getFinishProduct,
  filterFinishCatalog,
  FINISH_CATALOG,
  quantityForFinish,
  saleUnit,
} from './finish-catalog';
import { createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { buildOrders, pickupNotice, shoppingText } from './room-orders';
import { isWithdrawn } from './local-shop';
import { localDepartment } from './shop-browser';
import { parseProductLink } from './product-link';

const cfg = { shareTools: false, pickup: false, postcode: '30-001' };
function order(materialId: string) {
  const room = createRoomDesign({ roomType: 'lazienka', lengthM: 3.2, widthM: 2.2 });
  const applied = currentDesign(
    reduceEditor(createEditorState(room), { type: 'setFloorMaterial', materialId })
  );
  return buildOrders([applied], cfg).orders;
}

describe('primary tile offers and sales restrictions', () => {
  it('updates carton prices across the store list and the room without confusing suppliers or manual prices', () => {
    const rows = new Map(localDepartment().map((entry) => [entry.good.url, entry.good]));
    const movements = new Map([
      ['5901750727344', 1299],
      ['5901750723216', 1152],
    ]);
    expect(TILE_PRICE_CHECKS).toHaveLength(6);
    for (const quote of TILE_PRICE_CHECKS) {
      const current = getFinishProduct('tile:store:' + quote.store + ':' + quote.sku)!;
      expect(current).toMatchObject({
        sourceUrl: quote.sourceUrl,
        packagePricePLN: quote.value,
        pricePerM2: quote.priceM2,
        fetchedAt: quote.fetchedAt,
      });
      expect(rows.get(quote.sourceUrl)).toMatchObject({ price: quote.value, unit: 'opak.' });
      const delta = movements.get(quote.sku);
      const change = tilePriceChange(quote.sourceUrl, quote.unit, quote.value, 9);
      if (delta)
        expect(change).toMatchObject({ sku: quote.sku, priorAt: '2027-01-01', delta, total: delta * 9 });
      else expect(change).toBeUndefined();
      const brico = FINISH_CATALOG.find(
        (p) => p.sourceUrl.includes('bricomarche.pl/') && p.tileEan === quote.sku
      )!;
      expect(brico.packagePricePLN).toBeUndefined();
      expect(tilePriceChange(brico.sourceUrl, quote.unit, quote.value, 9)).toBeUndefined();
      expect(tilePriceChange(quote.sourceUrl, quote.unit, 10, 9)).toBeUndefined();
      expect(tilePriceChange(quote.sourceUrl, 'szt.', quote.value, 9)).toBeUndefined();
      for (const qty of [NaN, -1, 0, 1.3, Infinity])
        expect(tilePriceChange(quote.sourceUrl, quote.unit, quote.value, qty)).toBeUndefined();
    }
  });

  it('ignores a change of package, SKU, merchant or selling unit and preserves newer observations', () => {
    const quote = TILE_PRICE_CHECKS.find((q) => q.sku === '5901750727344')!;
    const prior = RETAIL_TILES.find((r) => r.sourceUrl === quote.sourceUrl)!;
    for (const bad of [
      { sku: 'other' },
      { count: 3 },
      { pack: 1.43 },
      { unit: 'szt.' as const },
      { onlineSeller: 'Other' },
      { priceM2: undefined },
      { priceM2: 98.98 },
      { fetchedAt: prior.fetchedAt },
      { fetchedAt: '2026-12-01' },
    ])
      expect(refreshCarton(prior, { ...quote, ...bad })).toBe(prior);
    for (const bad of [
      { ...prior, calculated: true },
      { ...prior, soldByPiece: true as const },
      { ...prior, value: null },
      { ...prior, fetchedAt: '2027-01-03' },
    ])
      expect(refreshCarton(bad, quote)).toBe(bad);
    expect(refreshCarton(prior, { ...quote, priceM2: 80, value: 115.2 }).value).toBe(115.2);
    expect(prior.value).toBe(142.53);
  });

  it('matches each reviewed SKU to a single product, its selling unit, seller and pack price', () => {
    const rows = new Map(localDepartment().map((entry) => [entry.good.url, entry.good]));
    const tiles = new Map(FINISH_CATALOG.map((t) => [t.sourceUrl, t]));
    expect(new Set(TILE_OFFERS.map((t) => t.sourceUrl)).size).toBe(TILE_OFFERS.length);
    for (const t of TILE_OFFERS) {
      expect(parseProductLink(t.sourceUrl)).toMatchObject({ store: t.store, sku: t.sku });
      const product = tiles.get(t.sourceUrl)!;
      expect(product).toMatchObject({
        fetchedAt: t.fetchedAt,
        packageM2: t.pack,
        piecesPerPack: t.count,
        packagePricePLN: t.value,
        priceKind: 'zweryfikowana',
      });
      expect(saleUnit(product)).toBe(t.unit);
      expect(rows.get(t.sourceUrl)).toMatchObject({ price: t.value, unit: t.unit });
      expect(sellerFor(t.sourceUrl)).toBe(t.onlineSeller);
    }
    expect(TILE_STORE_ONLY.every(inStoreOnly)).toBe(true);
  });

  it('ignores a stale observation, mismatched variant, inconsistent unit and conflicting pack total', () => {
    const t = TILE_OFFERS.find((t) => t.sku === '92719971')!;
    const row = RETAIL_TILES.find((r) => r.sourceUrl === t.sourceUrl)!;
    for (const change of [
      { sku: '92719968' },
      { store: 'castorama' } as const,
      { sourceUrl: t.sourceUrl + '?other' },
      { count: 1 },
      { pack: 1.42 },
      { unit: 'szt.' } as const,
      { value: 0 },
      { priceM2: 95.99 },
      { fetchedAt: '2026-12-30' },
      { fetchedAt: 'brak' },
    ]) {
      expect(withTileOffer(row, { ...t, ...change })).toBe(row);
    }
    for (const change of [{ fetchedAt: '2027-01-02' }, { value: 141.9 }, { onlineSeller: 'Other' }]) {
      const fact = { ...row, ...change };
      expect(withTileOffer(fact, t)).toBe(fact);
    }
    expect(getFinishProduct('tile:store:castorama:5902767924603')!.packagePricePLN).toBeUndefined();
    expect(getFinishProduct('tile:store:leroymerlin:82667279')!.packagePricePLN).toBeUndefined();
  });

  it('uses the selected variant rather than a cheaper card from the same series', () => {
    const p = getFinishProduct('tile:store:leroymerlin:94728177')!;
    expect(p).toMatchObject({ pricePerM2: 59.88, packagePricePLN: 83.83 });
    expect(
      filterFinishCatalog({ query: 'czarna płytka', appliesTo: 'wall', roomType: 'lazienka' })
    ).toContain(p);
    expect(quantityForFinish(p, 2.4)).toMatchObject({ packages: 2, totalPLN: 167.66 });
    expect(quantityForFinish(p, 2.4, 80)).toMatchObject({ packages: 2, totalPLN: 160 });
  });

  it('keeps a marketplace shipment separate and does not infer a delivery charge', () => {
    const id = 'tile:store:leroymerlin:92719971';
    const p = getFinishProduct(id)!;
    expect(
      filterFinishCatalog({ query: 'czarna płytka', appliesTo: 'floor', roomType: 'lazienka' })
    ).toContain(p);
    const group = order(id).find((o) => o.seller === 'HISATU')!;
    expect(group.subtotal).toBe(83154);
    expect(group.lines[0]).toMatchObject({ quantity: 6, unit: 'opak.' });
    expect(group.delivery).toEqual({ reason: 'marketplace' });
  });

  it('quotes pieces as pieces and excludes pickup-only items from delivery', () => {
    const p = getFinishProduct('tile:store:castorama:5063022515674')!;
    expect(saleUnit(p)).toBe('szt.');
    expect(quantityForFinish(p, 1.2)).toMatchObject({ packages: 2, totalPLN: 356 });
    const group = order('tile:store:castorama:5063022515681').find((o) => o.store === 'castorama')!;
    expect(group.delivery).toEqual({ reason: 'stationary' });
  });

  it('keeps saved budgets but never promises pickup or delivery for discontinued products', () => {
    const room = {
      ...createRoomDesign({ roomType: 'kuchnia', lengthM: 3.2, widthM: 2.2, withStarterLayout: false }),
      floorMaterialId: 'tile:store:castorama:5063022022509',
      floorFinish: 'tiles' as const,
    };
    const lines = buildOrders([room], cfg).lines;
    const tile = lines.find((line) => line.sku === '5063022022509')!;
    const online = lines.filter(l=>l.sku==='5903649007612').map(l=>l.key);
    const prices = Object.fromEntries(lines.map((line) => [line.key, 4498]));
    for (const pickup of [true, false]) {
      const settings = { ...cfg, pickup, prices };
      const cart = buildOrders([room], settings, [], online);
      expect(cart.missing).toBe(0);
      expect(cart.final).toBeUndefined();
      expect(cart.orders.find((g) => g.store === 'castorama')).toMatchObject({
        withdrawn: true,
        delivery: { reason: pickup ? 'pickup' : 'stock' },
      });
      expect(cart.orders.find((g) => g.store === 'castorama')?.delivery.grosze).toBeUndefined();
      expect(cart.lines.find((l) => l.key === tile.key)).toMatchObject({
        quantity: 9,
        entered: true,
        amount: 40482,
      });
      expect(pickupNotice(cart)).toContain('Zamień wycofane produkty');
      const exported = shoppingText(cart, settings);
      expect(exported).toContain('Oferta wycofana');
      expect(exported).not.toContain(tile.url!);
      if (pickup) {
        expect(cart.unknown).toBe(0);
        expect(exported).not.toMatch(/Koszt transportu|Wysyłka do potwierdzenia/);
      }
      const marked = buildOrders([room], settings, [], [...online, tile.key]);
      expect(marked.orders.some((o) => o.withdrawn)).toBe(false);
      expect(shoppingText(marked, settings)).not.toContain('wycofan');
      if (pickup) expect(marked.final).toBe(marked.total);
    }
  });

  it('removes withdrawn cards while preserving the original geometry in saved rooms', () => {
    for (const url of TILE_WITHDRAWN) {
      const row = RETAIL_TILES.find((t) => t.sourceUrl === url)!;
      const prev = getFinishProduct('tile:store:castorama:' + row.sku)!;
      expect(isWithdrawn(url)).toBe(true);
      expect(isWithdrawn('https://www.castorama.pl/inny-slug/' + row.sku + '_CAPL.prd')).toBe(true);
      expect(prev.packageM2).toBe(row.pack);
      expect(prev.packagePricePLN).toBeUndefined();
      expect(prev.formatNote).toMatch(/wycofany/);
      expect(FINISH_CATALOG.some((t) => t.sourceUrl === url)).toBe(false);
      expect(localDepartment().some((t) => t.good.url === url)).toBe(false);
    }
  });
});
