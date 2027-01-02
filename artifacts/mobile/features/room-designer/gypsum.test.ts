import { describe, expect, it } from 'vitest';
import { STEGU_SUPPLIES, STEGU_WALLS } from '@/data/designer-stegu';
import type { RoomDesign } from '@/types/room-designer';
import { previewFinishes } from './compare-finishes';
import { shoppingLinesFromCost } from './cost-export';
import { fillEstimate, gapProducts, gapSurface, gypsumPreview, wallOptionForQuery } from './estimate-gaps';
import { createRoomDesign } from './factory';
import { filterFinishCatalog, getFinishProduct, isBrickTile } from './finish-catalog';
import { quoteFinishShipment } from './finish-delivery';
import { gypsumCard, fixedJointNote, GYPSUM_TILES } from './gypsum';
import { asShopGood, supplementalHits } from './local-shop';
import { parseProductLink } from './product-link';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { estimateRoomCost } from './room-cost';
import { buildOrders } from './room-orders';
import { parseDesign, serializeDesign } from './serialize';
import { searchLocalGoods } from './shop-browser';
import { cutPlan, layoutLabel } from './tile-cuts';
import { toolKit } from './tool-kit';
import { INITIAL_GRID } from './tile-layout';
import { isSteguSupply, steguEligible } from './wall-supplies';

const room = () => createRoomDesign({ roomType: 'pokoj', withStarterLayout: true });
const tile = (sku: string) => getFinishProduct('tile:store:leroymerlin:' + sku)!;
const parma = tile('63167394'),
  city = tile('64809311');
const paint = 'legacy-sciany-paint',
  glue = 'supply-stegu-glue',
  primer = 'supply-stegu-primer',
  seal = 'supply-stegu-seal';
const mount = 'wall-mount-' + parma.id;
const apply = (d: RoomDesign, p = parma) => fillEstimate(d, [{ lineId: paint, materialId: p.id }])!;
const surface = (d: RoomDesign) => gapSurface(d, estimateRoomCost(d).lines.find((l) => l.id === paint)!)!;
const preview = (d: RoomDesign) => gypsumPreview(d, surface(d), parma);
const supplies = (d: RoomDesign) => estimateRoomCost(d).lines.filter((l) => isSteguSupply(l.id));
const shipping = { pickup: false, postcode: '30-001', shareTools: false };
const prior = asShopGood(parseProductLink(STEGU_SUPPLIES.find((c) => c.part === 'glue')!.sourceUrl)!);
const saved = (d: RoomDesign) => parseDesign(serializeDesign(d))!;

describe('Ściana z płytek gipsowych Stegu', () => {
  it('łączy zweryfikowane fotografie i ceny właściwego opakowania bez zmiany sprzedawcy', () => {
    expect(GYPSUM_TILES).toHaveLength(7);
    expect(GYPSUM_TILES.filter(isBrickTile)).toHaveLength(4);
    for (const c of [...STEGU_WALLS, ...STEGU_SUPPLIES]) {
      const good = asShopGood(parseProductLink(c.sourceUrl)!);
      expect(good).toMatchObject({
        name: expect.stringMatching(/Stegu/),
        url: c.sourceUrl,
        price: c.value,
        image: c.image,
        unit: 'part' in c ? 'szt.' : 'opak.',
      });
      if (!('part' in c)) {
        expect(gypsumCard(tile(c.sku))).toEqual(c);
        expect(Math.abs((c.widthMm * c.heightMm * c.pieces) / 1e6 - c.pack)).toBeLessThan(0.01);
      }
    }
    expect(gypsumCard({ ...parma, packageM2: 0.49 })).toBeUndefined();
    expect(gypsumCard({ ...parma, sourceUrl: city.sourceUrl })).toBeUndefined();
    expect(gypsumCard({ ...parma, tileWM: 0.25 })).toBeUndefined();
  });
  it('odróżnia gotową fugę od płytek bez fugowania we wszystkich wyszukiwarkach', () => {
    const d = room(),
      s = surface(d);
    for (const [q, n] of [
      ['biała cegiełka z fugą', 2],
      ['cegła bez fugi', 1],
      ['plytka gipsowa z fuga', 3],
      ['kamień dekoracyjny', 3],
      ['Parma 1', 1],
      ['63167394', 1],
    ] as const) {
      const results = gapProducts(d, s, q, 'leroymerlin', undefined, wallOptionForQuery(q));
      expect(results, q).toHaveLength(n);
      const urls = new Set(results.map((r) => r.product.sourceUrl));
      for (const rows of [searchLocalGoods(q), supplementalHits(q)]) {
        const matched = rows.filter((g) => STEGU_WALLS.some((c) => c.sourceUrl === g.url));
        expect(matched, q).toHaveLength(n);
        expect(new Set(matched.map((g) => g.url)), q).toEqual(urls);
      }
    }
    expect(gapProducts(d, s, '', 'leroymerlin', undefined, 'gypsum')).toHaveLength(7);
    expect(searchLocalGoods('klej do cegiełek').filter((g) => g.url === prior.url)).toHaveLength(1);
    expect(wallOptionForQuery('kamien gipsowy')).toBe('gypsum');
    const slats = wallOptionForQuery('Stegu Linea');
    expect(slats).toBe('slats');
    expect(gapProducts(d, s, 'Stegu Linea', undefined, undefined, slats)).toHaveLength(4);
    expect(wallOptionForQuery('cegiełka')).toBe('brick');
  }, 20000);
  it('chroni posadzki oraz łazienkę także przy edycji pojedynczej ściany', () => {
    const bath = createRoomDesign({ roomType: 'lazienka' });
    expect(filterFinishCatalog({ roomType: 'lazienka', appliesTo: 'wall' }).some((p) => gypsumCard(p))).toBe(
      false
    );
    expect(filterFinishCatalog({ appliesTo: 'floor' }).some((p) => gypsumCard(p))).toBe(false);
    for (const p of GYPSUM_TILES) {
      expect(steguEligible(bath, p)).toBe(false);
      const start = createEditorState(bath);
      expect(reduceEditor(start, { type: 'setWallMaterial', wall: 'north', materialId: p.id })).toBe(start);
      const dry = createEditorState(room());
      expect(reduceEditor(dry, { type: 'setFloorMaterial', materialId: p.id })).toBe(dry);
    }
  });
  it('stosuje zapas do okładziny, chemia korzysta z powierzchni netto i pomija glazurę', () => {
    const d = { ...room(), includeLabor: true };
    const plan = apply(d);
    expect(plan.changes[0].line).toMatchObject({ quantity: 76, totalPLN: 4271.96 });
    const lines = supplies(plan.design);
    expect(lines).toMatchObject([
      { id: glue, quantity: 23, totalPLN: 1402.54 },
      { id: primer, quantity: 1, totalPLN: 30.48 },
      { id: seal, quantity: 5, totalPLN: 220.45 },
    ]);
    expect(lines[0].note).toMatch(/34,28 m².*1,5 m².*2,5 m²/);
    expect(preview(d)?.delta).toBe(1653.47);
    expect(
      plan.cost.lines.some(
        (l) => l.id === mount || l.id === 'robocizna-sciany-tiles' || /Fuga do|Klej Atlas/i.test(l.name)
      )
    ).toBe(false);
    expect(supplies(saved(plan.design))).toEqual(lines);
    const shopping = shoppingLinesFromCost(plan.design);
    for (const l of lines) expect(shopping.filter((i) => i.notes.includes(l.url!))).toHaveLength(1);
    expect(buildOrders([plan.design], shipping).orders.find((o) => o.seller === 'Stegu')).toMatchObject({
      subtotal: 592543,
      delivery: { reason: 'marketplace' },
    });
  });
  it('po zmianie z ceramiki nie powiększa modułu o poprzednią fugę i zachowuje ustawienia innych ścian', () => {
    const grid = { ...INITIAL_GRID, jointMm: 8, grout: 'graphite' as const };
    for (const p of [parma, city]) {
      const chosen = apply({ ...room(), wallTileGrid: grid }, p).design;
      const plan = cutPlan(chosen, 'north')!;
      expect(plan.total).toBeGreaterThan(0);
      expect(plan.total).toEqual(cutPlan({ ...chosen, wallTileGrid: INITIAL_GRID }, 'north')!.total);
      expect(layoutLabel(chosen, 'north')).toMatch(p === parma ? /Gotowa fuga/ : /Bez fugowania/);
      expect(layoutLabel(chosen, 'north')).not.toMatch(/8 mm/);
      expect(fixedJointNote(p)).toBeTruthy();
      expect(chosen.wallTileGrid).toEqual(grid);
    }
    expect(fixedJointNote(getFinishProduct('solace-black-60'))).toBeUndefined();
  });
  it('sumuje różne okładziny w jednym pokoju i nie zaokrągla oddzielnie każdej ściany lub pokoju', () => {
    const a = previewFinishes(room(), 'wall', 'north', [parma])[0].preview;
    const b = previewFinishes(room(), 'wall', 'east', [city])[0].preview;
    const both = currentDesign(
      reduceEditor(createEditorState(a), { type: 'setWallMaterial', wall: 'east', materialId: city.id })
    );
    expect(supplies(a).map((l) => l.quantity)).toEqual([6, 1, 2]);
    expect(supplies(both).map((l) => l.quantity)).toEqual([12, 1, 3]);
    const cart = buildOrders([a, b], shipping);
    for (const [id, quantity, separate, saving] of [
      [primer, 1, 2, 3048],
      [seal, 3, 4, 4409],
    ] as const) {
      const url = supplies(a).find((l) => l.id === id)!.url;
      expect(cart.lines.filter((l) => l.url === url)).toMatchObject([{ quantity, separate, saving }]);
    }
    expect(cart.final).toBeUndefined();
  });
  it('własna stawka i niezgodne jednostki mają pierwszeństwo, także po ponownym otwarciu', () => {
    for (const rate of [0, 4.2]) {
      const d = saved(apply({ ...room(), priceOverrides: { [mount]: rate } }).design);
      expect(supplies(d)).toHaveLength(0);
      expect(estimateRoomCost(d).lines.find((l) => l.id === mount)).toMatchObject({
        missing: false,
        unitPricePLN: rate,
        totalPLN: rate ? 143.98 : 0,
      });
    }
    const wrong = { ...room(), goods: [{ ...prior, unit: 'kg' }] };
    expect(preview(wrong)).toBeUndefined();
    expect(apply(wrong).cost.lines.find((l) => l.id === mount)?.missing).toBe(true);
    expect(preview({ ...room(), goods: [prior], ownedItemIds: [prior.id] })).toBeUndefined();
  });
  it('wycenia dopłatę, zachowuje cenę i liczbę opakowań użytkownika oraz pomija posiadany grunt', () => {
    const d = { ...room(), goods: [{ ...prior, quantity: 3 }] };
    expect(preview(d)?.delta).toBe(1470.53);
    const many = {
      ...room(),
      goods: [{ ...prior, quantity: 27, price: 49 }],
      ownedItemIds: [primer],
      priceOverrides: { [seal]: 22 },
    };
    expect(preview(many)?.delta).toBe(110);
    const savedRoom = saved(apply(many).design);
    expect(supplies(savedRoom)).toMatchObject([
      { quantity: 27, totalPLN: 1323 },
      { owned: true, totalPLN: 0 },
      { totalPLN: 110 },
    ]);
    expect(buildOrders([savedRoom], shipping).lines.filter((l) => l.url === prior.url)).toMatchObject([
      { amount: 132300 },
    ]);
  });
  it('proponuje piły do drewna i pędzel, bez automatycznego zakupu i narzędzi do fugowania', () => {
    const d = apply(room()).design;
    const groups = toolKit(d);
    expect(groups.some((g) => g.id === 'grout')).toBe(false);
    expect(groups.find((g) => g.id === 'roll')?.products[0].name).toMatch(/Pędzel/);
    const saws = groups.find((g) => g.id === 'gypsum')!.products;
    expect(saws).toMatchObject([
      { price: 14.98, kind: 'tool' },
      { price: 39.98, kind: 'tool' },
    ]);
    expect(saws.every((p) => p.image && p.url?.includes('castorama.pl'))).toBe(true);
    expect(estimateRoomCost(d).lines.some((l) => saws.some((s) => s.url === l.url))).toBe(false);
    expect(toolKit(room()).some((g) => g.id === 'gypsum')).toBe(false);
  });
  it('pokazuje próg dostawy przez 30 dni, bez doliczania go do sumy i bez uznawania za wycenę dla kodu', () => {
    const quote = (date: string) =>
      quoteFinishShipment(parma, 76, 4271.96, { postcode: '30-001', now: Date.parse(date) });
    const fee = quote('2027-01-02T10:00:00Z');
    expect(fee).toMatchObject({
      seller: 'Stegu',
      from: { value: 99.9 },
      delivery: { reason: 'marketplace' },
    });
    expect(fee.total).toBeUndefined();
    expect(quote('2027-02-02T10:00:00Z').from).toBeUndefined();
  });
});
