import { createWallTexture } from './textures';
import { labelRate } from './grout';
import { readTileGrid, INITIAL_GRID } from './tile-layout';
import { estimateRoomCost } from './room-cost';
import { describe, it, expect } from 'vitest';
import { ALL_TILES } from './retail-tiles';
import { ALL_CARTONS } from './cartons';
import { CAST_IN_STORE, CAST_PARTIAL, CAST_RETIRED, CAST_TILES } from '@/data/designer-cast-tiles';
import { additionalTiles, searchLocalGoods } from './shop-browser';
import { isWithdrawn, asShopGood } from './local-shop';
import { tileHint, priceForArea } from './tile-hints';
import { tileRequest } from './tile-query';
import { createRoomDesign } from './factory';
import { getFinishProduct, quantityForFinish, saleUnit } from './finish-catalog';
import { serializeDesign, parseDesign } from './serialize';
import { buildOrders, shoppingText } from './room-orders';
import { currentDesign, createEditorState, reduceEditor } from './reducer';
import { cartonIssue, inStoreOnly } from './cartons';
import { parseProductLink } from './product-link';
import { buildSurface, validSurface } from './surface-input';
import { asFinish } from './store-finishes';

describe('Tile hints from a shop title', () => {
  it('only suggests the pack if the unit, size, area and count agree', () => {
    const title =
      'Cerames – płytki Iznik 20×20 cm "Timur" – opakowanie 12 szt. (0,48 m²) – płytki ceramiczne z orientalnymi motywami.';
    expect(tileHint(title)).toEqual({ width: 20, height: 20, pack: 0.48, assumeCm: false });
    expect(tileHint(title.replace('12 szt.', '24 sztuki'))?.pack).toBeUndefined();
    expect(tileHint(title + ' i 0,48 m2')?.pack).toBeUndefined();
    expect(tileHint(title.replace(' cm', ''))).toMatchObject({ assumeCm: true, pack: undefined });
    expect(tileHint('Gres 600x1200mm')).toMatchObject({ width: 60, height: 120, assumeCm: false });
    expect(tileHint('Gres szkliwiony 59,8x119,8 gat. I')).toMatchObject({
      width: 59.8,
      height: 119.8,
      assumeCm: true,
    });
    // Include every store when entries move from title-only to verified cards.
    const titles = new Map(additionalTiles().map(({good})=>[good.url,good.name]));
    for(const c of [...ALL_TILES,...ALL_CARTONS]) titles.set(c.sourceUrl,c.name);
    const hints = [...titles.values()].map(tileHint).filter(Boolean);
    expect(hints.length).toBeGreaterThan(1800);
    expect(hints.filter((h) => h?.pack).length).toBeGreaterThan(30);
  });
  it('does not silently repair lost decimals, read three dimensions or quote cleaning products', () => {
    for (const text of [
      'Glazura 29 8 x 89 8 cm',
      'Gres 60 x 59 7 cm',
      'Mozaika 20 x 20 x 2 cm',
      'Gres 60x60 i 30x60 cm',
      'Koncentrat do czyszczenia gresu 20x20 cm',
      'Pilnik do płytek 20x20 cm',
      'Szafka płytka 40x40 cm',
      'Tynk mozaika 20x20 cm',
      'Stolik 60x60',
    ])
      expect(tileHint(text), text).toBeUndefined();
    expect(tileRequest('czarna płytka 60 na 120 cm')?.size).toBe('60x120');
  });
  it('converts only a valid per-metre price in whole grosze', () => {
    expect(priceForArea('124,99', '0.48')).toBe(60);
    expect(priceForArea('2,01', '0,5')).toBe(1.01);
    for (const n of ['-2', '0', '0,009', '13zł', '1e4', '1,2.3', ''])
      expect(priceForArea(n, '1')).toBeUndefined();
    expect(priceForArea('12', '')).toBeUndefined();
    expect(priceForArea('100000', '50')).toBeUndefined();
  });
});

const settings = { postcode: '00-001', shareTools: true, pickup: false };
const floor = (sku: string) => {
  const room = createRoomDesign({ roomType: 'kuchnia', widthM: 3, lengthM: 3.6 });
  return currentDesign(
    reduceEditor(createEditorState(room), {
      type: 'setFloorMaterial',
      materialId: 'tile:store:castorama:' + sku,
    })
  );
};
describe('Castorama retail units', () => {
  it('preserves the displayed rate, charges whole mosaic sheets and restores the room', () => {
    const id = 'tile:store:castorama:3663602238423';
    const p = getFinishProduct(id)!;
    expect(p).toMatchObject({
      pricePerM2: 317.95,
      packagePricePLN: 27.98,
      look: 'mozaika',
      packageM2: 0.088804,
    });
    expect(getFinishProduct('tile:store:castorama:5900199215627')).toMatchObject({
      colorFamily: 'ciemny',
      packageM2: 1.77,
      packagePricePLN: 261.96,
    });
    expect(saleUnit(p)).toBe('szt.');
    expect(quantityForFinish(p, 10.8)).toMatchObject({ packages: 134, totalPLN: 3749.32 });
    const room = parseDesign(serializeDesign(floor('3663602238423')))!;
    expect(room.floorMaterialId).toBe(id);
    const order = buildOrders([room], settings);
    expect(order.lines.find((l) => l.url === p.sourceUrl)).toMatchObject({
      unit: 'szt.',
      quantity: 134,
      amount: 374932,
    });
  });
  it('keeps individual tesserae inside their sheets and filters them at a distance', () => {
    const visual = {
      tileWM: 0.3,
      tileHM: 0.3,
      look: 'mozaika',
      surface: 'mat',
      surfaceWM: 3,
      surfaceHM: 2.4,
    };
    const mosaic = createWallTexture('tiles', '#202020', visual);
    const plain = createWallTexture('tiles', '#202020', { ...visual, look: 'gladka' });
    expect(mosaic.generateMipmaps).toBe(true);
    expect(plain.generateMipmaps).toBe(true);
    expect(plain.anisotropy).toBeGreaterThanOrEqual(4);
    const colors = (data: ArrayLike<number>) =>
      new Set(Array.from({ length: 40 }, (_, i) => data[4 * (i + 4 + 512 * 12)]));
    expect(colors(mosaic.image.data).size).toBeGreaterThan(colors(plain.image.data).size);
  });
  it('does not use the outer size of a mosaic sheet to estimate inner joints', () => {
    const base = floor('3663602238423');
    const id = base.floorMaterialId!;
    const grid = { ...INITIAL_GRID, jointMm: 2, grout: 'graphite' as const };
    const lines = estimateRoomCost({ ...base, floorTileGrid: grid }).lines;
    expect(lines.find((l) => l.id === 'mosaic-grout-' + id)).toMatchObject({
      quantity: 10.8,
      missing: true,
      unit: 'm²',
    });
    expect(lines.some((l) => l.id === 'supply-grout-graphite')).toBe(false);
    const rate = { ...grid, mosaicRates: { [id]: 1.2 } };
    const next = parseDesign(serializeDesign({ ...base, floorTileGrid: rate }))!;
    const complete = estimateRoomCost(next).lines;
    expect(complete.some((l) => l.id === 'mosaic-grout-' + id)).toBe(false);
    expect(complete.find((l) => l.id === 'supply-grout-graphite')).toMatchObject({
      quantity: 7,
      unit: 'opak.',
    });
    expect(buildOrders([next], settings).lines.find((l) => l.name.includes('037 grafitowy'))?.quantity).toBe(
      7
    );
    expect(
      readTileGrid({
        ...grid,
        mosaicRates: { [id]: 1.2, 'bad!!': 1, negative: -1, tooBig: 1000, invalid: 'hi' },
      })
    ).toEqual(rate);
    expect(labelRate('1,250')).toBe(1.25);
    for (const n of ['-2', '3.2kg', '0', '0,0006', '100', 'Infinity', ''])
      expect(labelRate(n)).toBeUndefined();
  });
  it('keeps in-store sales out of a delivered total and names them on the shopping list', () => {
    const room = floor('5036581064594');
    const order = buildOrders([room], settings);
    const ca = order.orders.find((o) => o.store === 'castorama')!;
    expect(ca.delivery).toEqual({ reason: 'stationary' });
    expect(order.final).toBeUndefined();
    expect(shoppingText(order, settings)).toContain('Tylko w sklepie stacjonarnym');
    const pickup = buildOrders([room], { ...settings, pickup: true });
    expect(pickup.orders.find((o) => o.store === 'castorama')?.delivery.grosze).toBe(0);
    expect(CAST_IN_STORE.every(inStoreOnly)).toBe(true);
  });
  it('excludes retired pages by code and reads all checked prices in their actual sale unit', () => {
    // Older index editions still carry the short Anatolia slug.
    const earlier = parseProductLink(
      'https://www.castorama.pl/mozaika-szklana-anatolia-28-x-28-cm/3663602321996_CAPL.prd'
    )!;
    const current = asShopGood(earlier);
    expect(current.url).toContain('anatolia-wielokolorowy');
    expect(current.image).toContain('~3663602321996_');
    expect(current.price).toBe(43.98);
    expect(CAST_RETIRED.every(isWithdrawn)).toBe(true);
    expect(isWithdrawn('https://www.castorama.pl/inny-slug/5900199232327_CAPL.prd')).toBe(true);
    expect(searchLocalGoods('5900199232327')).toHaveLength(0);
    for (const row of [...CAST_TILES, ...CAST_PARTIAL]) {
      const good = asShopGood(parseProductLink(row.sourceUrl)!);
      expect(good.unit).toBe(row.soldByPiece ? 'szt.' : 'opak.');
      expect(good.price).toBe(row.value);
      expect(good.store?.includes('stacjonarnym')).toBe(inStoreOnly(row.sourceUrl));
      if (good.image) expect(good.image).toContain('~' + row.sku + '_');
    }
    for (const row of CAST_PARTIAL.filter((c) => c.conflicting))
      expect(cartonIssue(row.sourceUrl, 'kuchnia')).toBeTruthy();
  });
  it('keeps user-confirmed sheet coverage local and refuses a non-tile sheet flag', () => {
    const row = CAST_PARTIAL.find((r) => r.soldByPiece && !r.conflicting)!;
    const good = asShopGood(parseProductLink(row.sourceUrl)!);
    const result = buildSurface(good, 'tile', ['25', '30', '0,075'], '25,99', '#222222', true);
    if ('error' in result) throw Error(result.error);
    expect(result.product.checkedOn).toBeUndefined();
    expect(saleUnit(asFinish(result.product)!)).toBe('szt.');
    expect(validSurface({ ...result.product, kind: 'floor-panel' })).toBe(false);
  });
});
