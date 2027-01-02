import { describe, it, expect, vi } from 'vitest';
import { SURFACE_FACTS } from '@/data/designer-surfaces';
import { createRoomDesign, createOpening } from './factory';
import { estimateRoomCost } from './room-cost';
import { buildMaterialSuggestions } from './materials-bridge';
import { shoppingLinesFromCost } from './cost-export';
import { getFinishProduct, FINISH_CATALOG, filterFinishCatalog, resolveWallMaterial, resolveFloorMaterial } from './finish-catalog';
import { finishAreas, quoteSelection } from './surface-measure';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { buildSurface, kindFor } from './surface-input';
import { parseProductLink } from './product-link';
import { searchShops, shopQuery, toGood } from './products';
import { estimateSupplies } from './supplies';
import { isTileTitle } from './search';

import { supplementalHits, asShopGood, linkedHit, barcode, cheaperOffer, isWithdrawn } from './local-shop';
import { MATCHED_CARDS, WITHDRAWN } from '@/data/designer-compared';
import { candidateForGood, suggestKind } from './store-furniture';
import { SHOP_PRICES } from '@/data/designer-shop-prices';
import links from '@/data/designer-links.json';

const room = () => ({
  ...createRoomDesign({ roomType: 'salon', lengthM: 4, widthM: 3, heightM: 2.6 }),
  openings: [],
});
const link = 'https://www.bricomarche.pl/tapeta-dynamics-3d-bez-0-53-x-10-05-m-s506424';
const good = toGood(parseProductLink(link)!);
describe('Non-ceramic products from shop cards', () => {
  it('checks product identifiers, dimensions, units and sources across the whole set', () => {
    const keys = new Set<string>();
    for (const entry of SURFACE_FACTS) {
      expect(parseProductLink(entry.sourceUrl)).toMatchObject({ sku: entry.sku, store: entry.store });
      const key = entry.store + ':' + entry.sku;
      expect(keys.has(key)).toBe(false);
      keys.add(key);
      if (entry.value != null) expect(entry.value).toBeGreaterThan(0);
      expect(entry.fetchedAt).toMatch(/^\d{4}-\d\d-\d\d$/);
      const active = FINISH_CATALOG.find((x) => x.sourceUrl === entry.sourceUrl);
      if (isWithdrawn(entry.sourceUrl)) expect(active).toBeUndefined();
      else expect(active).toBeDefined();
      const p = active ?? getFinishProduct('finish:store:' + entry.store + ':' + entry.sku);
      expect(p?.packageM2).toBeGreaterThan(0);
      if (entry.kind === 'paint') expect(p?.packageM2).toBeCloseTo((entry.liters * entry.coverage) / entry.coats, 5);
      if (entry.kind === 'wallpaper') expect(entry.shiftCm === 0 || entry.shiftCm < entry.repeatCm).toBe(true);
      if ((entry.kind === 'floor-panel' || entry.kind === 'wall-panel') && entry.priceM2 && entry.value)
        expect(Math.abs(entry.priceM2 * entry.pack - entry.value)).toBeLessThan(0.026);
    }
    for (const store of ['castorama', 'leroymerlin', 'merkurymarket', 'bricomarche'] as const) {
      expect(filterFinishCatalog({ store, query: 'panele podłogowe', appliesTo: 'floor' }).length).toBeGreaterThan(0);
      expect(filterFinishCatalog({ store, category: 'farby', appliesTo: 'wall' }).length).toBeGreaterThan(0);
    }
  });
  it('validates offline store links, matching pasted cards and tool searches with shop names', () => {
    expect(new Set(Object.values(links).map((c) => c.category)).size).toBeGreaterThanOrEqual(62);
    for (const [url, card] of Object.entries(links)) {
      expect(parseProductLink(url)?.store).toBe('bricomarche');
      expect(card.category).toMatch(/^https:\/\/www\.bricomarche\.pl\//);
      expect(card.name.trim()).not.toBe('');
      if ('ean' in card) {
        expect(card.ean).toMatch(/^(?:\d{8}|\d{12,14})$/);
        const check = [...card.ean].reverse().reduce((sum, digit, n) => sum + Number(digit) * (n % 2 ? 3 : 1), 0);
        expect(check % 10).toBe(0);
      }
      if ('image' in card) expect(card.image).toMatch(/^https:\/\/api\.bricomarche\.pl\/api\/images\//);
    }
    const brush = supplementalHits('pędzelek płaski Brico')[0];
    expect(brush.name).toBe('Pędzel płaski 1" GO/ON!');
    expect(linkedHit(parseProductLink(brush.url)!)).toMatchObject(brush);
    expect(asShopGood(brush, true)).toMatchObject({ kind: 'tool', quantity: 1, unit: 'szt.' });
    const castBrushes = supplementalHits('pędzel Castorama');
    expect(castBrushes.some(p=>p.sku==='5903479135011')).toBe(true);
    expect(castBrushes.every(p=>p.store==='castorama' && p.url!==brush.url)).toBe(true);
  });
  it('searches by barcode and Polish plurals, keeping tile tools out of the tile list', () => {
    const [wedges] = supplementalHits('5901878209944');
    expect(wedges.name).toBe('Kliny do glazury Spec');
    expect(supplementalHits('5901878209944', 'castorama')).toEqual([]);
    expect(asShopGood(wedges)).toMatchObject({ price: 24.99, unit: 'szt.' });
    expect(supplementalHits('przyssawki do szyb MAAN Brico').length).toBeGreaterThan(1);
    expect(supplementalHits('płytki Brico').every((hit) => isTileTitle(hit.name))).toBe(true);
    expect(supplementalHits('płytki Calacata Brico').length).toBeGreaterThan(0);
  });
  it('keeps the dated per-piece and per-pack prices tied to their own shop cards', () => {
    const seen = new Set<string>();
    for (const fact of SHOP_PRICES) {
      const ref = parseProductLink(fact.sourceUrl)!;
      expect(ref).toMatchObject({ store: fact.store, sku: fact.sku });
      expect(linkedHit(ref)?.name).toBeTruthy();
      expect(fact.value).toBeGreaterThan(0);
      expect(fact.fetchedAt).toMatch(/^\d{4}-\d\d-\d\d$/);
      expect(seen.has(fact.sourceUrl)).toBe(false);
      seen.add(fact.sourceUrl);
    }
    const hit = supplementalHits('klej do płytek Glazurnik Brico')[0];
    const good = asShopGood(hit);
    const observed = SHOP_PRICES.find((p) => p.sourceUrl === hit.url)!;
    expect(good).toMatchObject({ price: observed.value, unit: 'opak.' });
    const design = { ...room(), goods: [{ ...good, quantity: 2 }] };
    expect(estimateRoomCost(design).lines.find((l) => l.url === hit.url)?.totalPLN).toBeCloseTo(2 * observed.value);
  });
  it('links only matching product codes, keeps store and price units, and excludes withdrawn cards', () => {
    for (const row of MATCHED_CARDS) {
      expect(parseProductLink(row.sourceUrl)).toMatchObject({ store: row.store, sku: row.sku });
      expect(row.image).toContain('~' + row.sku + '_');
      const offers = supplementalHits(row.sku);
      expect(new Set(offers.map((hit) => hit.store))).toEqual(new Set(['castorama', 'bricomarche']));
      expect(offers.every((hit) => barcode(hit.url) === row.sku)).toBe(true);
      expect(row.value).toBeGreaterThan(0);
    }
    for (const url of WITHDRAWN) {
      expect(isWithdrawn(url)).toBe(true);
      expect(isWithdrawn(url.replace('castorama.pl/', 'castorama.pl/departments/') + '?ref=test')).toBe(true);
      expect(supplementalHits(parseProductLink(url)!.sku, 'castorama')).toHaveLength(0);
    }
    const [claso] = supplementalHits('Słupek Claso Brico');
    const cabinet = asShopGood(claso);
    expect(cheaperOffer(cabinet, cabinet.price)).toEqual({ store: 'Castorama', amount: 498, delta: 23 });
    expect(cheaperOffer(cabinet, 490)).toBeUndefined();
    expect(cheaperOffer({ ...cabinet, unit: 'opak.' }, cabinet.price)).toBeUndefined();
    const [pencil] = supplementalHits('rysik do glazury Castorama');
    const tool = asShopGood(pencil, true);
    expect(cheaperOffer(tool, tool.price)).toEqual({ store: 'Bricomarché', amount: 8.99, delta: 0.01 });
    expect(suggestKind('Plafon LED Pirius')).toBe('ceiling-lamp');
    const [lamp] = supplementalHits('lampy podłogowe Magical Castorama');
    expect(candidateForGood(asShopGood(lamp))).toMatchObject({
      kind: 'floor-lamp',
      model: { price: 77.48, fetchedAt: '2027-01-01' },
    });
  });
  it('replaces loose packs with a measured surface once, retaining a matching price and undo history', () => {
    for (const target of ['floor', 'wall'] as const) {
      const p = filterFinishCatalog({ query: target === 'floor' ? '236094' : '82648374' })[0];
      const good = { ...asShopGood(parseProductLink(p.sourceUrl)!), quantity: 2 };
      const nextState = createEditorState({ ...room(), goods: [good], priceOverrides: { [good.id]: 43.12 } });
      const quote = quoteSelection(currentDesign(nextState), target, 'all', [p], true)[0];
      expect(quote.qty.unitPricePLN).toBe(43.12);
      const state = reduceEditor(
        nextState,
        target === 'floor'
          ? { type: 'setFloorMaterial', materialId: p.id }
          : { type: 'setWallMaterial', materialId: p.id }
      );
      const applied = currentDesign(state);
      expect(applied.goods).toEqual([]);
      expect(applied.priceOverrides).toEqual({ [p.id]: 43.12 });
      const lines = estimateRoomCost(applied).lines.filter((l) => l.url === p.sourceUrl);
      expect(lines).toHaveLength(1);
      expect(lines[0].totalPLN).toBe(quote.qty.totalPLN);
      const restored = currentDesign(reduceEditor(state, { type: 'undo' }));
      expect(restored.goods).toEqual([good]);
      expect(restored.priceOverrides).toEqual({ [good.id]: 43.12 });
    }
  });
  it('paginates across older index spellings without losing or repeating a product', async () => {
    const signal = new AbortController().signal;
    const page = async (url: string) => {
      const q = new URL(url).searchParams;
      const original = q.get('terms') === 'panel winylowe';
      const after = Number(q.get('after'));
      const rows = Array.from({ length: 44 }, (_, i) => i + 1).filter(
        (id) => id > after && (original ? id % 3 !== 0 : id % 2 === 0)
      );
      const items = rows
        .slice(0, 20)
        .map((cursor) => ({ ...parseProductLink('https://www.bricomarche.pl/panel-' + cursor)!, cursor }));
      return {
        ok: true,
        json: async () => ({ items, sources: [], after: rows.length > 20 ? items[19].cursor : null }),
      };
    };
    vi.stubGlobal('fetch', page);
    try {
      const get = (after = 0) => searchShops('https://example.test/', 'panele winylowe', signal, undefined, after);
      const first = await get();
      const next = await get(first.after!);
      expect(first.items).toHaveLength(20);
      expect(next.after).toBeNull();
      expect([...first.items, ...next.items].map((x) => x.cursor)).toEqual(
        Array.from({ length: 44 }, (_, i) => i + 1).filter((id) => id % 3 !== 0 || id % 2 === 0)
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('recognises Polish use cases and keeps adhesives out of the tile-only filter', () => {
    expect(kindFor('Panele podłogowe AC4', 'floor')).toBe('floor-panel');
    expect(kindFor('Farba do ścian', 'wall')).toBe('paint');
    expect(kindFor('Klej do tapet', 'wall')).toBeUndefined();
    expect(isTileTitle('klej do płytek')).toBe(false);
    expect(shopQuery('pędzelek Brico')).toEqual({ store: 'bricomarche', tokens: ['pedzel'] });
    expect(shopQuery('czarna płytka Leroy Merlin')).toEqual({ store: 'leroymerlin', tokens: ['czarn', 'plytka'] });
    expect(filterFinishCatalog({ query: 'farba do ścian 10l biała' }).length).toBeGreaterThan(0);
  });
  it('sums full wallpaper drops, rounding at each corner and keeping pattern allowance at openings', () => {
    const p = filterFinishCatalog({ query: '234144', category: 'tapety' })[0];
    const start = { ...room(), openings: [createOpening('window', 'north', 0.5)] };
    const state = reduceEditor(createEditorState(start), { type: 'setWallMaterial', materialId: p.id });
    const design = parseDesign(serializeDesign(currentDesign(state)))!;
    const qty = quoteSelection(design, 'wall', 'all', [p], false)[0].qty;
    expect(qty).toMatchObject({ strips: 28, stripsPerRoll: 3, packages: 10 });
    expect(qty.areaM2).toBeLessThan(14 * 2.6);
    const cost = estimateRoomCost(design).lines.find((l) => l.editableKey === p.id)!;
    expect(cost).toMatchObject({ unit: 'rol.', quantity: 10, totalPLN: qty.totalPLN });
    expect(buildMaterialSuggestions(design).find((l) => l.name === p.namePl)).toMatchObject({
      unit: 'rol.',
      quantity: 10,
    });
    expect(shoppingLinesFromCost(design).find((l) => l.name === p.namePl)).toMatchObject({
      unit: 'rol.',
      quantity: 10,
    });
    expect(quoteSelection(design, 'wall', 'north', [p], false)[0].qty).toMatchObject({ strips: 8, packages: 3 });
  });
  it('calculates wallpaper per segment of a niche and keeps an accent distinct from the painted walls', () => {
    const paper = filterFinishCatalog({ query: '234144' })[0];
    const paint = filterFinishCatalog({ query: '82648374' })[0];
    let state = reduceEditor(createEditorState(room()), {
      type: 'setRoomShape',
      shape: 'niche',
      niche: { wall: 'north', offsetM: 0.7, widthM: 0.8, depthM: 0.6 },
    });
    state = reduceEditor(state, { type: 'setWallMaterial', materialId: paint.id });
    state = reduceEditor(state, { type: 'setWallMaterial', materialId: paper.id, wall: 'north' });
    const design = currentDesign(state);
    expect(resolveWallMaterial(design, 'north')?.id).toBe(paper.id);
    expect(resolveWallMaterial(design, 'west')?.id).toBe(paint.id);
    expect(quoteSelection(design, 'wall', 'north', [paper], false)[0].qty.strips).toBe(9);
    expect(finishAreas(design).filter((g) => g.product?.id === paint.id)[0].sides.length).toBe(3);
    expect(estimateRoomCost(design).lines.find((l) => l.editableKey === paint.id)?.unit).toBe('pusz.');
  });
  it('does not charge for separate underlay on an integrated floor and still lists the skirting', () => {
    const p = filterFinishCatalog({ query: 'panele winylowe Verde' })[0];
    const design = currentDesign(
      reduceEditor(createEditorState(room()), { type: 'setFloorMaterial', materialId: p.id })
    );
    expect(resolveFloorMaterial(design)?.namePl).toMatch(/Verde/);
    const supplies = estimateSupplies(design);
    expect(supplies.some((s) => s.id.startsWith('supply-underlay'))).toBe(false);
    expect(supplies.some((s) => s.id === 'supply-skirting')).toBe(true);
  });
  it('validates manually supplied prices, pattern repeats and coverage, including after reload', () => {
    expect(buildSurface(good, 'wallpaper', ['53', '10,05', '53', '60'], '69,99', '#ABCDEF')).toHaveProperty('error');
    expect(buildSurface(good, 'paint', ['5', '12', '2,5'], '', '#ABCDEF')).toHaveProperty('error');
    expect(buildSurface(good, 'paint', ['5', '12', '2'], '9.999', '#ABCDEF')).toHaveProperty('error');
    const result = buildSurface(good, 'wallpaper', ['53', '10,05', '53', '26,5'], '69,99', '#ABCDEF');
    if ('error' in result) throw Error(result.error);
    const start = createEditorState(room());
    expect(reduceEditor(start, { type: 'applyTile', tile: result.product, target: 'floor' })).toBe(start);
    const changed = reduceEditor(start, { type: 'applyTile', tile: result.product, target: 'wall' });
    const design = parseDesign(serializeDesign(currentDesign(changed)))!;
    expect(resolveWallMaterial(design)?.roll?.shiftCm).toBe(26.5);
    expect(estimateRoomCost(design).lines.find((l) => l.url === link)).toMatchObject({
      quantity: 10,
      totalPLN: 699.9,
    });
    expect(
      parseDesign(serializeDesign({ ...design, tiles: [{ ...result.product, widthCm: 0 }] }))!.tiles
    ).toHaveLength(0);
  });
});
