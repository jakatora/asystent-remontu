import { describe, it, expect } from 'vitest';
import type { RoomDesign } from '@/types/room-designer';
import { SLAT_CARDS } from '@/data/designer-slat-panels';
import { createRoomDesign } from './factory';
import { fillEstimate, gapProducts, gapSurface, wallOptionForQuery } from './estimate-gaps';
import {
  filterFinishCatalog,
  getFinishProduct,
  saleUnit,
  isBrickTile,
  FINISH_CATALOG,
} from './finish-catalog';
import { estimateRoomCost } from './room-cost';
import { buildOrders } from './room-orders';
import { shoppingLinesFromCost } from './cost-export';
import { serializeDesign, parseDesign } from './serialize';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseProductLink } from './product-link';
import { asShopGood, barcode, supplementalHits } from './local-shop';
import { quoteSelection, usageLabel } from './surface-measure';
import { compareSampleOrders } from './finish-delivery';
import { previewFinishes } from './compare-finishes';
import { adhesiveNeed } from './adhesive';
import { estimateSupplies } from './supplies';
import { filterDepartment, localDepartment } from './shop-browser';
import { SLAT_PANELS } from './slat-panels';

const room = (shape: RoomDesign['shape'] = 'rect') =>
  createRoomDesign({
    roomType: 'pokoj',
    shape,
    withStarterLayout: true,
    lengthM: 3.8,
    widthM: 3.2,
    heightM: 2.7,
  });
const panel = getFinishProduct('finish:store:leroymerlin:98733932')!;
const brick = getFinishProduct('tile:store:merkurymarket:9963')!;
const paint = 'legacy-sciany-paint';
const mount = 'wall-mount-' + panel.id;
const apply = { lineId: paint, materialId: panel.id };
function gap(d: RoomDesign, line = paint) {
  return gapSurface(d, estimateRoomCost(d).lines.find((l) => l.id === line)!)!;
}
describe('Lamele i cegiełki', () => {
  it('każda karta ma jednostkę i zdjęcie, a oferty bez ceny nie trafiają do wyników z ceną', () => {
    const results = new Set(supplementalHits('lamele').map((h) => h.url));
    const dept = filterDepartment(localDepartment(), undefined, 'lamele', '', true, false).items;
    const all = filterDepartment(localDepartment(), undefined, 'lamele', '', false, false).items;
    const urls = new Set(SLAT_CARDS.map((c) => c.sourceUrl));
    expect(urls.size).toBe(SLAT_CARDS.length);
    expect(FINISH_CATALOG.filter((p) => urls.has(p.sourceUrl))).toHaveLength(SLAT_CARDS.length);
    for (const card of SLAT_CARDS) {
      const ref = parseProductLink(card.sourceUrl)!;
      expect(ref).toMatchObject({ store: card.store, sku: card.sku, url: card.sourceUrl });
      const product = getFinishProduct('finish:store:' + card.store + ':' + card.sku)!;
      expect(saleUnit(product)).toBe('szt.');
      expect(product.packageM2).toBeCloseTo((card.widthMm * card.lengthMm) / 1e6, 7);
      expect(product.packagePricePLN).toBe(card.value);
      expect(card.currency).toBe('PLN');
      expect(card.image).toMatch(/^https:\/\//);
      expect(card.fetchedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (card.ean) expect(barcode(ref.url)).toBe(card.ean);
      expect(asShopGood(ref)).toMatchObject({ image: card.image, price: card.value, unit: 'szt.' });
      expect(results.has(ref.url)).toBe(true);
      expect(all.filter((entry) => entry.good.url === ref.url)).toHaveLength(1);
      expect(dept.filter((entry) => entry.good.url === ref.url)).toHaveLength(card.value == null ? 0 : 1);
    }
  }, 15000);
  it('rozpoznaje rodzaj wykończenia po słowie, kodzie sklepu i kodzie EAN', () => {
    for (const q of ['LAMELE', '98733932', '5906295190073']) expect(wallOptionForQuery(q)).toBe('slats');
    for (const q of ['cegiełka', 'cegla', 'loft brick', '9963']) expect(wallOptionForQuery(q)).toBe('brick');
    expect(wallOptionForQuery('98733932', 'castorama')).toBeUndefined();
    expect(wallOptionForQuery('farby')).toBe('paint');
    expect(wallOptionForQuery('jasny')).toBeUndefined();
    expect(filterFinishCatalog({ query: '9963' })).toContain(brick);
  });
  it('zachowuje farby na początku, znajduje wszystkie cztery sklepy oraz odmiany nazw', () => {
    const d = room(),
      s = gap(d);
    expect(gapProducts(d, s, '').every((r) => r.product.wallFinish === 'paint')).toBe(true);
    for (const name of ['czarne lamele', 'lamele dębowe', 'lamele na filcu']) {
      const list = gapProducts(d, s, name, undefined, undefined, 'slats');
      expect(list.length).toBeGreaterThan(5);
      expect(
        list.every(
          (r, i) => r.product.wallFinish === 'slats' && (!i || r.additionalPLN >= list[i - 1].additionalPLN)
        )
      ).toBe(true);
    }
    for (const store of ['castorama', 'leroymerlin', 'merkurymarket', 'bricomarche'] as const)
      expect(gapProducts(d, s, '', store, undefined, 'slats').length).toBeGreaterThan(0);
    expect(gapProducts(d, s, 'cegiełka', undefined, undefined, 'brick').map((r) => r.product)).toContain(
      brick
    );
    expect(filterFinishCatalog({ query: 'cegła' })).toContain(brick);
    expect(gapProducts(d, s, '', undefined, undefined, 'brick').every((r) => isBrickTile(r.product))).toBe(
      true
    );
  });
  it('liczy pełne pasy dla każdej ściany, bez odejmowania okna i drzwi ani ponownego zapasu', () => {
    const d = room();
    const each = (r: RoomDesign) => quoteSelection(r, 'wall', 'all', [panel], false)[0].qty;
    const total = each(d);
    expect(total).toMatchObject({
      slats: { runs: [13, 11, 13, 11], columns: 48, insertCount: 0, insertMm: 0 },
      packDemand: 48,
      packages: 48,
      totalPLN: 3503.52,
    });
    expect(each({ ...d, openings: [] }).packages).toBe(48);
    expect(each({ ...d, heightM: 2.35 }).packages).toBe(48);
    expect(each({ ...d, lengthM: 3.6, widthM: 3 }).packages).toBe(44);
    expect(each({ ...d, heightM: 2.8 })).toMatchObject({
      slats: { insertMm: 100, insertCount: 2 },
      packages: 50,
    });
    expect(each({ ...d, heightM: 5.4 })).toMatchObject({
      slats: { fullRows: 2, insertCount: 0 },
      packages: 96,
    });
    for (const shape of ['l', 'niche'] as const) {
      const qty = each(room(shape));
      expect(qty.slats!.runs.length).toBeGreaterThan(4);
      expect(qty.slats!.runs.reduce((sum, n) => sum + n, 0)).toBe(qty.packages);
    }
  });
  it('zaokrągla docinki z uwzględnieniem rzazu i ostrzega o łączeniu', () => {
    const d = room(),
      s = gap(d);
    const x = gapProducts(d, s, '', 'bricomarche', undefined, 'slats').find((r) =>
      r.product.namePl.includes('Linea Slim')
    )!;
    expect(x.qty).toMatchObject({
      slats: { runs: [26, 22, 26, 22], columns: 96, insertMm: 50, insertCount: 2 },
      packages: 98,
    });
    expect(usageLabel(x.qty)).toMatch(/łączenie na wysokości.*5 cm/);
    const q = quoteSelection({ ...d, lengthM: 7.65 }, 'wall', 'north', [x.product], false)[0].qty;
    expect(q).toMatchObject({ slats: { columns: 51, insertCount: 2 }, packages: 53 });
  });
  it('przelicza porównanie i zakup z listy dla jednej ściany, bez duplikatu i bez dopasowania ceny innych jednostek', () => {
    const saved = { ...asShopGood(parseProductLink(panel.sourceUrl)!), price: 85 };
    const d = { ...room(), goods: [saved] };
    const options = previewFinishes(d, 'wall', 'north', [panel, SLAT_PANELS[0]]);
    expect(options[0].line).toMatchObject({ quantity: 13, totalPLN: 1105 });
    expect(options[0].preview.goods).toHaveLength(0);
    expect(d.goods).toHaveLength(1);
    expect(options[0].preview.wallOverrides?.north?.finish).toBe('slats');
    expect(options[0].preview.wallFinish).toBe('paint');
    const wrong = { ...d, goods: [{ ...saved, unit: 'opak.' }] };
    expect(quoteSelection(wrong, 'wall', 'north', [panel], false)[0].qty.unitPricePLN).toBe(
      panel.packagePricePLN
    );
    const comparison = compareSampleOrders(options, {
      postcode: '30-001',
      now: Date.parse('2027-01-02T10:00:00Z'),
    });
    expect(comparison.every((o) => o.extra == null)).toBe(true);
  });
  it('zachowuje sztuki po zapisie, cofnięciu, edycji stawki i po zsumowaniu dwóch pokoi', () => {
    const d = room();
    const base = createEditorState(d);
    const selection = fillEstimate(d, [apply])!;
    expect(selection.design.wallFinish).toBe('slats');
    expect(selection.cost.lines.find((l) => l.id === mount)).toMatchObject({
      quantity: 34.28,
      missing: true,
    });
    const choices = [apply, { lineId: mount, pricePLN: 4.2 }];
    const state = reduceEditor(base, { type: 'fillEstimate', base: d, choices });
    const r = parseDesign(serializeDesign(currentDesign(state)))!;
    expect(r.wallMaterialId).toBe(panel.id);
    expect(estimateRoomCost(r).lines.find((l) => l.id === mount)).toMatchObject({
      totalPLN: 143.98,
      missing: false,
    });
    expect(currentDesign(reduceEditor(state, { type: 'undo' })).wallMaterialId).toBeUndefined();
    expect(shoppingLinesFromCost(r).filter((row) => row.notes.includes(panel.sourceUrl))).toHaveLength(1);
    const cart = buildOrders([r, { ...r, id: room().id }], { pickup: true, postcode: '', shareTools: false });
    expect(cart.lines.filter((l) => l.url === panel.sourceUrl)).toHaveLength(1);
    expect(cart.lines.find((l) => l.url === panel.sourceUrl)).toMatchObject({ amount: 700704, quantity: 96 });
  });
  it('nie zakłada zgodności materiałów ceramicznych z płytkami cegłopodobnymi, zachowuje zapotrzebowanie podłogi', () => {
    const d = { ...room(), includeLabor: true, wallFinish: 'brick' as const };
    const plan = fillEstimate(d, [{ lineId: 'legacy-sciany-brick', materialId: brick.id }])!;
    expect(plan.design.wallFinish).toBe('tiles');
    expect(plan.changes[0].line).toMatchObject({ quantity: 63, totalPLN: 3136.77 });
    expect(plan.cost.lines.find((l) => l.id === 'wall-mount-' + brick.id)?.missing).toBe(true);
    expect(
      plan.cost.lines.some((l) => /supply-(adhesive|grout|silicone)|robocizna-sciany-tiles/.test(l.id))
    ).toBe(false);
    const floor = { ...d, floorFinish: 'tiles' as const };
    const mixed = { ...plan.design, floorFinish: 'tiles' as const };
    expect(adhesiveNeed(mixed).kg).toEqual(adhesiveNeed(floor).kg);
    expect(estimateSupplies(mixed)).toEqual(estimateSupplies(floor));
  });
  it('nie zamienia fragmentów ścian, akcentów ani łazienki', () => {
    const d = room();
    const blocked: RoomDesign[] = [
      createRoomDesign({ roomType: 'lazienka', withStarterLayout: true }),
      { ...d, wallFinish: 'tiles', wallTileHeightM: 1.2 },
      { ...d, wallOverrides: { north: { finish: 'paint', color: '#123456' } } },
      { ...d, wallTileZones: { east: { bottomM: 0, topM: 0.9 } } },
    ];
    for (const base of blocked) {
      expect(gap(base).canChange).toBe(false);
      expect(fillEstimate(base, [apply])).toBeUndefined();
      expect(fillEstimate(base, [{ ...apply, materialId: brick.id }])).toBeUndefined();
    }
    expect(
      filterFinishCatalog({ roomType: 'lazienka', query: 'lamele' }).some((p) => p.wallFinish === 'slats')
    ).toBe(false);
  });
});
