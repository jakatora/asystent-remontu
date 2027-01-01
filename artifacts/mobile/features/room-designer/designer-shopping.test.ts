import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { shoppingCommands } from './sync-shopping';
import { knownTile, packedResults } from './products';
import { parseProductLink, looksLikeLink } from './product-link';
import { isTileTitle } from './search';
import { createRoomDesign, createOpening } from './factory';
import { computeRoomAreas, findClearanceIssues, wallNetM2 } from './geometry';
import {
  filterFinishCatalog,
  getFinishProduct,
  quantityForFinish,
  resolveFloorMaterial,
  resolveWallMaterial,
} from './finish-catalog';
import { createEditorState, currentDesign, reduceEditor, type EditorAction } from './reducer';
import { finishAreas } from './surface-measure';
import { openingStart } from './room-shape';
import { tiledWallProductAreaM2 } from './supplies';
import { buildRoomCostHtml, shoppingLinesFromCost } from './cost-export';
import { estimateRoomCost } from './room-cost';
import { storeFor } from './store-finishes';
import { parseDecimal, toGood, validHit } from './products';
import { parseDesign, serializeDesign } from './serialize';
import { buildMaterialSuggestions } from './materials-bridge';
import type { RoomDesign } from '@/types/room-designer';

describe('product links', () => {
  it('recognises all four store paths and drops tracking fields before using a link', () => {
    for (const [url, store, sku] of [
      ['https://www.castorama.pl/gres-maldo-opp-60-x-60-cm-anthracite-1-44-m2/5063022655943_CAPL.prd', 'castorama', '5063022655943'],
      ['https://www.leroymerlin.pl/produkty/gres-szkliwiony-toronto-super-black-60x60-egen-82800797.html', 'leroymerlin', '82800797'],
      ['https://www.merkurymarket.pl/produkt/gres-solace-black-high-glossy-rekt-6060,151995.html', 'merkurymarket', '151995'],
      ['https://www.bricomarche.pl/gres-szkliwiony-calacata-gold-mat-60-x-60-cm', 'bricomarche', 'gres-szkliwiony-calacata-gold-mat-60-x-60-cm'],
    ]) {
      expect(looksLikeLink(url)).toBe(true);
      const hit = parseProductLink(url + '?campaign=private#detail')!;
      expect(hit).toMatchObject({ url, store, sku });
      expect(parseProductLink(url.replace('https://www.', ''))).toEqual(hit);
      expect(toGood(hit).price).toBeUndefined();
      if (store === 'bricomarche') expect(knownTile(hit)?.name).toContain('Calacata Gold');
    }
  });
  it('rejects category pages, unknown domains, misleading URLs and malformed paths', () => {
    expect(looksLikeLink('czarna płytka')).toBe(false);
    for (const url of ['https://www.castorama.pl/', 'https://www.bricomarche.pl/konto',
      'https://www.bricomarche.pl.other.pl/gres-szkliwiony', 'https://www.bricomarche.pl@other.pl/gres-12',
      'https://www.leroymerlin.pl/produkty/%2e%2e/example-1234567.html', 'https://www.leroymerlin.pl/produkty/%X-1234567.html',
      'javascript:example()', 'https://example.pl/product']) {
      expect(looksLikeLink(url)).toBe(true);
      expect(parseProductLink(url)).toBeUndefined();
    }
  });
});

function room(): RoomDesign {
  return {
    ...createRoomDesign({ roomType: 'lazienka', lengthM: 4, widthM: 2, heightM: 2.5 }),
    openings: [],
    items: [],
  };
}
function apply(design: RoomDesign, ...actions: EditorAction[]) {
  return currentDesign(actions.reduce(reduceEditor, createEditorState(design)));
}
const materialId = 'solace-black-60';

describe('Polish search and shop cards', () => {
  it('can find black tiles from all stores offline, excluding mats and accessories', () => {
    for (const store of ['castorama', 'leroymerlin', 'bricomarche', 'merkurymarket'] as const) {
      const { items } = packedResults('czarna płytka', store);
      expect(items.length).toBeGreaterThan(0);
      expect(items.every((hit) => validHit(hit) && hit.store === store)).toBe(true);
    }
    expect(isTileTitle('Mata grzewcza pod płytki')).toBe(false);
    expect(isTileTitle('Chodnik czarny płytki lizbońskie')).toBe(false);
    expect(isTileTitle('Klej do płytek')).toBe(false);
    expect(isTileTitle('Walmer Urządzenie do cięcia płytek MGM 600')).toBe(false);
    expect(isTileTitle('Doniczka płytka biała')).toBe(false);
  });
  it('handles word order, inflection, store aliases, diacritics and tile sizes', () => {
    for (const query of ['czarna płytka', 'plytki czarne', 'kafelki black', 'czarna plytka 60 x 60']) {
      const tiles = filterFinishCatalog({ query, appliesTo: 'floor' });
      expect(new Set(tiles.map((p) => storeFor(p.sourceUrl)))).toEqual(
        new Set(['castorama', 'leroymerlin', 'bricomarche', 'merkurymarket'])
      );
      expect(tiles.every((p) => p.floorFinish === 'tiles')).toBe(true);
    }
    expect(filterFinishCatalog({ query: 'Brico 5901750709920' })[0]?.id).toBe('brico-toronto-60');
    const walls = filterFinishCatalog({ query: 'czarna plytka', store: 'leroymerlin', appliesTo: 'wall' });
    expect(walls.every(tile => tile.appliesTo !== 'floor')).toBe(true);
    expect(walls.some(tile => tile.id === 'leroy-toronto-60')).toBe(false);
    expect(filterFinishCatalog({ query: 'nic-zzz' })).toHaveLength(0);
  });
  it('rejects invalid numbers and out of range values', () => {
    expect(parseDecimal('2,45', 1.2, 20)).toBe(2.45);
    for (const bad of ['2abc', '0', 'Infinity', '20.1', '-2', '1e2', ''])
      expect(parseDecimal(bad, 1.2, 20)).toBeUndefined();
  });
  it('rejects a shop link with a mismatched domain', () => {
    expect(
      validHit({ store: 'castorama', sku: '12', name: 'Płytka', url: 'https://www.castorama.pl.example/12' })
    ).toBeFalsy();
  });
});

describe('Measurements, ordering and editing', () => {
  it('anchors an opening to the long run after changing the outline and reloading', () => {
    const design = apply(
      { ...room(), openings: [createOpening('window', 'north', 0.5)] },
      { type: 'setRoomShape', shape: 'niche', niche: { wall: 'north', offsetM: 0.5, widthM: 0.8, depthM: 0.6 } }
    );
    const saved = parseDesign(serializeDesign(design))!;
    expect(openingStart(saved, saved.openings[0]).x).toBeCloseTo(1.8);
    expect(computeRoomAreas(saved).floorM2).toBeCloseTo(8.48);
  });
  it('syncs two rooms independently, removing stale rows but preserving the user’s purchases', () => {
    const db = new DatabaseSync(':memory:');
    db.exec(
      'CREATE TABLE shopping_items(id TEXT PRIMARY KEY,project_id,material_id,name,quantity,unit,estimated_price,purchased,notes,created_at,owned,item_type,tier,custom_quantity,custom_price)'
    );
    let id = 0;
    const sync = (design: RoomDesign) => {
      for (const { sql, params } of shoppingCommands(design, () => String(++id), '2027-01-01')) {
        db.prepare(sql).run(...(params as (string | number)[]));
      }
    };
    const a = apply({ ...room(), projectId: 'p' }, { type: 'setFloorMaterial', materialId });
    const b = { ...a, id: 'other' };
    sync(a);
    sync(a);
    sync(b);
    const count = () => db.prepare("SELECT count(*) n FROM shopping_items WHERE name LIKE '%Solace%'").get()!.n;
    expect(count()).toBe(2);
    db.exec("UPDATE shopping_items SET purchased=1 WHERE material_id LIKE 'designer:other:%'");
    sync(apply(a, { type: 'setFloorMaterial', materialId: 'brico-toronto-60' }));
    sync(apply(b, { type: 'setFloorMaterial', materialId: 'galactic-black-60' }));
    expect(count()).toBe(1);
    expect(db.prepare("SELECT purchased FROM shopping_items WHERE name LIKE '%Solace%'").get()!.purchased).toBe(1);
    db.close();
  });
  it('measures a tiled band on its own wall and subtracts only intersecting parts of openings', () => {
    const low = { ...createOpening('window', 'north', 1), widthM: 1.2, heightM: 1, sillM: 0.9 };
    const high = { ...createOpening('window', 'north', 2.4), widthM: 1.2, heightM: 1, sillM: 1.4 };
    const design = apply(
      { ...room(), openings: [low, high, low], wallTileHeightM: 1.2 },
      { type: 'setWallMaterial', wall: 'north', materialId }
    );
    expect(wallNetM2(design, 'north', 1.2)).toBeCloseTo(4 * 1.2 - 0.3 * 1.2);
    expect(wallNetM2(design, 'east')).toBe(5);
    expect(computeRoomAreas(design).openingM2).toBe(2.4);
    expect(tiledWallProductAreaM2(design)).toBe(4.44);
  });
  it('counts internal returns and alcoves in the corresponding wall groups', () => {
    for (const shape of ['l', 'niche'] as const) {
      const design = apply(
        { ...createRoomDesign({ roomType: 'kuchnia', shape }), openings: [] },
        { type: 'setWallMaterial', materialId }
      );
      expect(tiledWallProductAreaM2(design)).toBeCloseTo(computeRoomAreas(design).grossWallM2, 1);
    }
  });
  it('orders whole packs once across the floor and one wall, even in the shopping list', () => {
    const design = apply(
      { ...room(), wallTileHeightM: 1.2 },
      { type: 'setFloorMaterial', materialId },
      { type: 'setWallMaterial', materialId, wall: 'east' }
    );
    const line = estimateRoomCost(design).lines.filter((l) => l.editableKey === materialId);
    expect(line).toHaveLength(1);
    expect(line[0].quantity).toBe(Math.ceil(((8 + 2.4) * 1.1) / 1.44));
    expect(shoppingLinesFromCost(design).find((l) => l.materialId.endsWith(materialId))?.quantity).toBe(8);
    expect(buildMaterialSuggestions(design).find((l) => l.materialId.endsWith(materialId))?.quantity).toBe(8);
  });
  it('does not silently inherit the same product on a manually repainted wall', () => {
    const design = apply(
      room(),
      { type: 'setWallMaterial', materialId },
      { type: 'setWallFinish', wall: 'north', wallFinish: 'paint' }
    );
    expect(resolveWallMaterial(design, 'north')).toBeUndefined();
    expect(tiledWallProductAreaM2(design)).toBe(20);
    expect(finishAreas(design).find((g) => g.finish === 'paint')?.wall).toBe(10);
  });
  it('keeps unpriced tools, excludes labor and owned items, and persists manual prices', () => {
    const good = { id: 'tool:123', name: 'Pędzel <A>', kind: 'tool' as const, unit: 'szt.', quantity: 2 };
    const d = apply(
      room(),
      { type: 'addItem', kind: 'washer' },
      { type: 'setGood', good },
      { type: 'setIncludeLabor', enabled: true }
    );
    const design = apply(d, { type: 'toggleItemOwned', id: d.items[0].id });
    expect(shoppingLinesFromCost(design).some((l) => l.name === good.name && l.notes.includes('Brak ceny'))).toBe(true);
    expect(
      shoppingLinesFromCost(design).some(
        (l) => l.materialId.includes('robocizna') || l.materialId.endsWith(d.items[0].id)
      )
    ).toBe(false);
    expect(buildRoomCostHtml(design)).toContain('Pędzel &lt;A&gt;');
    expect(buildRoomCostHtml(design)).toContain('Suma częściowa');
    const saved = parseDesign(
      serializeDesign(apply(design, { type: 'setPriceOverride', key: good.id, pricePLN: 11.2 }))
    )!;
    expect(estimateRoomCost(saved).lines.find((l) => l.id === good.id)?.totalPLN).toBe(22.4);
    expect(apply(saved, { type: 'setGood', good: { ...good, quantity: 0 } }).goods).toHaveLength(0);
  });
  it('restores a user-configured product without inferring price from the store name', () => {
    const good = toGood({
      store: 'merkurymarket',
      name: 'Gres',
      sku: '151995',
      url: getFinishProduct(materialId)!.sourceUrl,
    });
    const tile = {
      id: 'tile:' + good.id,
      name: good.name,
      url: good.url!,
      color: '#232426',
      widthCm: 60,
      heightCm: 60,
      packageM2: 1.44,
    };
    const design = parseDesign(serializeDesign(apply(room(), { type: 'applyTile', tile, target: 'floor' })))!;
    expect(resolveFloorMaterial(design)?.tileWM).toBe(0.6);
    expect(estimateRoomCost(design).lines.find((l) => l.editableKey === tile.id)?.missing).toBe(true);
  });
  it('calculates paint in cans even when demand is stated in litres', () => {
    const product = filterFinishCatalog({ category: 'farby' }).find((p) => p.canLiters)!;
    const design = apply(room(), { type: 'setWallMaterial', materialId: product.id });
    const line = estimateRoomCost(design).lines.find((l) => l.editableKey === product.id)!;
    expect(line.unit).toBe('pusz.');
    expect(line.quantity).toBe(quantityForFinish(product, 30).packages);
    expect(line.totalPLN).toBeCloseTo(line.quantity * line.unitPricePLN, 2);
  });
  it('faces the fixtures toward usable space in the default bathroom', () => {
    expect(findClearanceIssues(createRoomDesign({ roomType: 'lazienka', withStarterLayout: true }))).toEqual([]);
  });
});
