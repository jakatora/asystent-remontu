import { describe, expect, it } from 'vitest';
import { ALL_TILES as RETAIL_TILES } from './retail-tiles';
import { FINISH_CATALOG, filterFinishCatalog, getFinishProduct } from './finish-catalog';
import { finishScope, quoteSelection } from './surface-measure';
import { createRoomDesign } from './factory';
import { currentDesign, createEditorState, reduceEditor } from './reducer';
import { parseProductLink } from './product-link';
import { estimateRoomCost } from './room-cost';
import { isWithdrawn } from './local-shop';

describe('store specifications', () => {
  it('names all surfaces sharing a package instead of the active editor tab', () => {
    expect(finishScope({floor: 5, sides: []})).toBe('Podłoga');
    expect(finishScope({floor: 0, sides: ['north']})).toBe('Ściana · Północ');
    expect(finishScope({floor: 0, sides: ['north','east']})).toBe('Ściany · Północ, Wschód');
    expect(finishScope({floor: 6, sides: ['north','east']})).toBe('Podłoga i ściany · Północ, Wschód');
    expect(finishScope({floor: 6, sides: ['north','east','south','west']})).toBe('Podłoga i wszystkie ściany');
  });
  it('distinguishes a black wall tile from floor tiles and quotes whole cartons without a shop price', () => {
    const p = getFinishProduct('tile:store:bricomarche:plytka-scienna-metro-black-10-x-20-cm-gat-i')!;
    const params = { store: 'bricomarche', query: 'czarna płytka', roomType: 'kuchnia' } as const;
    expect(filterFinishCatalog({ ...params, appliesTo: 'wall' })).toContain(p);
    expect(filterFinishCatalog({ ...params, appliesTo: 'floor' })).not.toContain(p);
    expect(filterFinishCatalog({ ...params, roomType:'lazienka' })).not.toContain(p);
    expect(p).toMatchObject({ formatLabel: '10×20', piecesPerPack: 50, packageM2: 1 });
    const design = createRoomDesign({ roomType: 'kuchnia', lengthM: 3.2, widthM: 2.2 });
    const [offer] = quoteSelection(design,'wall','all',[p],true);
    expect(offer.qty).toMatchObject({ packages: 29, totalPLN: null });
  });
  it('retains the exact table size when the nominal title is rounded and displays both', () => {
    const items = RETAIL_TILES.filter(t=>t.titleFormatCm);
    expect(items.some(t=>t.ean==='5903313347426')).toBe(true);
    for (const tile of items) {
      expect(tile.count).toBeGreaterThan(0);
      expect(Math.abs(tile.pack - tile.count! * tile.widthCm * tile.lengthCm / 10000)).toBeLessThanOrEqual(.005001);
      const p=FINISH_CATALOG.find(t=>t.sourceUrl===tile.sourceUrl)!;
      expect(p.formatNote).toContain(p.formatLabel);
      expect(p.formatNote).toContain(tile.titleFormatCm!.map(v=>String(v).replace('.',',')).join('×'));
    }
    const store = RETAIL_TILES.filter(t=>t.store==='bricomarche');
    expect(store.some(t=>t.ean==='5901503217962'||t.ean==='5907518307711')).toBe(false);
  });
  it('uses the verified carton price and clearly differentiates the two stated tile formats', () => {
    const p = getFinishProduct('tile:store:leroymerlin:78158486')!;
    expect(p).toMatchObject({ packageM2: 1.43, packagePricePLN: 172.89, pricePerM2: 120.9 });
    expect(p.formatLabel).toBe('59,8×119,8');
    expect(p.formatNote).toContain('60×120');
    expect(p.piecesPerPack).toBeUndefined();
    const room = createRoomDesign({ roomType: 'lazienka', lengthM: 3.2, widthM: 2.2 });
    expect(filterFinishCatalog({ query: 'czarna płytka', appliesTo: 'floor', roomType: 'lazienka' })).toContain(p);
    const [offer] = quoteSelection(room, 'floor', 'all', [p], true);
    expect(offer.qty).toMatchObject({ packages: 6, totalPLN: 1037.34 });
    expect(isWithdrawn('https://www.leroymerlin.pl/produkty/gres-betera-78156284.html')).toBe(true);
  });
  it('allows a precise name format only when consistent with both the technical table and the carton', () => {
    for (const tile of RETAIL_TILES.filter(t => t.nominalFormatCm)) {
      expect(tile.count).toBeNull();
      const [w,h] = tile.nominalFormatCm!;
      expect(Math.abs(w - tile.widthCm)).toBeLessThanOrEqual(.5);
      expect(Math.abs(h - tile.lengthCm)).toBeLessThanOrEqual(.5);
      const pieces = Math.round(tile.pack * 10000 / (w*h));
      expect(Math.abs(tile.pack - pieces * tile.widthCm * tile.lengthCm / 10000)).toBeLessThanOrEqual(.005);
    }
  });
  it('uses the declared carton area without inferring the number of pieces from dimensions', () => {
    const product = getFinishProduct('tile:store:leroymerlin:79347809');
    expect(product).toMatchObject({ packageM2: 1.44, floorFinish: 'tiles', tileWM: 0.6, tileHM: 1.2 });
    expect(product?.piecesPerPack).toBeUndefined();
    expect(product?.notesPl).toContain('bez liczby sztuk');
    expect(filterFinishCatalog({roomType:'lazienka'})).toContain(product);
  });
  it('distinguishes missing wet-room information from explicit suitability and keeps it out of bathroom suggestions',()=>{
    const incomplete=RETAIL_TILES.filter(t=>t.wetUnknown);
    expect(incomplete.length).toBeGreaterThan(0);
    const wet = new Set(filterFinishCatalog({roomType:'lazienka'}).map(t=>t.sourceUrl));
    for (const tile of incomplete) {
      expect(tile.dryOnly).toBe(true);
      expect(wet.has(tile.sourceUrl)).toBe(false);
    }
  });
  it('only shows a Castorama photo for the matching product code', () => {
    for (const product of FINISH_CATALOG) {
      const ref = parseProductLink(product.sourceUrl);
      if (ref?.store !== 'castorama' || !product.image) continue;
      expect(product.image).toContain('~' + ref.sku + '_');
    }
  });

  it('only uses product pages with matching identities, positive dimensions and consistent coverage', () => {
    const ids = new Set<string>();
    for (const tile of RETAIL_TILES) {
      const match = parseProductLink(tile.sourceUrl);
      expect(match?.store).toBe(tile.store);
      expect(match?.sku).toBe(tile.sku);
      const key = tile.store + ':' + tile.sku;
      expect(ids.has(key)).toBe(false);
      ids.add(key);
      const piece = (tile.widthCm * tile.lengthCm) / 10000;
      const footprint = piece * (tile.count ?? Math.round(tile.pack / piece));
      if (tile.count == null) {
        expect(['leroymerlin','castorama','merkurymarket']).toContain(tile.store);
        expect(tile.value).toBeGreaterThan(0);
        expect(Math.abs(tile.pack - footprint)).toBeLessThanOrEqual(Math.min(0.01, tile.pack * 0.005));
      } else {
        expect(Number.isInteger(tile.count) && tile.count > 0).toBe(true);
      }
      expect(tile.pack).toBeGreaterThan(0);
      expect(Math.abs(tile.pack - footprint)).toBeLessThanOrEqual(Math.max(0.01, footprint * 0.045));
      if (tile.value == null) continue;
      expect(tile.currency).toBe('PLN');
      expect(tile.value).toBeGreaterThan(0);
      expect(Math.abs(tile.priceM2! * tile.pack - tile.value)).toBeLessThan(0.027);
      expect(tile.fetchedAt).toMatch(/^\d{4}-\d\d-\d\d$/);
    }
    expect(new Set(FINISH_CATALOG.map((p) => p.id)).size).toBe(FINISH_CATALOG.length);
  });
  it('retains the original tile identifier and marks products with explicit wet-room exclusions', () => {
    expect(getFinishProduct('solace-black-60')?.packageM2).toBe(1.44);
    const bathroom = createRoomDesign({ roomType: 'lazienka' });
    const listings = new Set(filterFinishCatalog({ roomType: bathroom.roomType }));
    const dry = FINISH_CATALOG.filter((p) => p.dryOnly);
    for (const product of dry) {
      expect(listings.has(product)).toBe(false);
      const initial = createEditorState(bathroom);
      for (const type of ['setWallMaterial', 'setFloorMaterial'] as const) {
        expect(reduceEditor(initial, { type, materialId: product.id })).toBe(initial);
      }
    }
  });
  it('ranks whole packs rather than nominal square metres and leaves unpriced items last', () => {
    const design = createRoomDesign({ roomType: 'kuchnia', lengthM: 2, widthM: 2 });
    const base = getFinishProduct('solace-black-60')!;
    const items = [
      { ...base, id: 'a', packageM2: 2, packagePricePLN: 120, pricePerM2: 60 },
      { ...base, id: 'b', packageM2: 1.5, packagePricePLN: 105, pricePerM2: 70 },
      { ...base, id: 'c', packagePricePLN: undefined, pricePerM2: undefined },
    ];
    const order = quoteSelection(design, 'floor', 'all', items, true);
    expect(order.map((x) => x.qty.totalPLN)).toEqual([315, 360, null]);
    expect(order[0].product.id).toBe('b');
    expect(quoteSelection({ ...design, priceOverrides: { c: 10 } }, 'floor', 'all', items, true)[0].product.id).toBe(
      'c'
    );
  });
  it('quotes the same wall area with openings as the resulting shopping line', () => {
    const room = createRoomDesign({ roomType: 'lazienka', lengthM: 3.2, widthM: 2.2 });
    const p = getFinishProduct('solace-black-60')!;
    const [{ qty }] = quoteSelection(room, 'wall', 'north', [p], true);
    const design = currentDesign(
      reduceEditor(createEditorState(room), { type: 'setWallMaterial', wall: 'north', materialId: p.id })
    );
    const cost = estimateRoomCost(design).lines.find((l) => l.editableKey === p.id)!;
    expect(qty.areaM2).toBeCloseTo(6.64);
    expect(cost.quantity).toBe(qty.packages);
    expect(cost.totalPLN).toBe(qty.totalPLN);
  });
});
