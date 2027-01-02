import { describe, expect, it } from 'vitest';
import { productTerms, searchTerms } from './search';
import { tileRequest } from './tile-query';
import { FINISH_EVIDENCE } from '@/data/designer-finish-evidence';
import { FINISH_CATALOG, filterFinishCatalog, getFinishProduct } from './finish-catalog';
import {
  finishChoices,
  finishDescription,
  finishFacts,
  finishQuery,
  finishProperties,
  similarFinish,
} from './finish-properties';
import { asFinish } from './store-finishes';
import { searchLocalGoods } from './shop-browser';
import { ceilingChoices } from './ceiling';
import { parseProductLink } from './product-link';
import { createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { estimateRoomCost } from './room-cost';

const room = () => createRoomDesign({ roomType: 'salon', lengthM: 4, widthM: 3, heightM: 2.6 });
const floor = (query: string) => filterFinishCatalog({ query, appliesTo: 'floor' });
const paint = 'finish:store:leroymerlin:82164716';
const stone = 'finish:store:merkurymarket:187213';
const tile = (name: string, finish?: string, pattern?: string) =>
  finishProperties({ kind: 'tile', name, finish, pattern });

describe('Product finish evidence and search', () => {
  it('only attaches a supplement to a matching current card, never to a similar or newer item', () => {
    const active = new Map(FINISH_CATALOG.map((p) => [p.sourceUrl, p]));
    expect(new Set(FINISH_EVIDENCE.map((r) => r.sourceUrl)).size).toBe(FINISH_EVIDENCE.length);
    expect(FINISH_EVIDENCE.length).toBeGreaterThanOrEqual(56);
    for (const fact of FINISH_EVIDENCE) {
      expect(parseProductLink(fact.sourceUrl)).toMatchObject({ store: fact.store, sku: fact.sku });
      const product = fact.sku === 'farba-lateksowa-wewnetrzna-reflex-extra-10-l-franspol'
        ? getFinishProduct('finish:store:bricomarche:' + fact.sku)!
        : active.get(fact.sourceUrl)!;
      expect(product.sourceUrl).toBe(fact.sourceUrl);
      expect(product).toBeDefined();
      expect(finishFacts({ ...fact, fetchedAt: product.fetchedAt })).toBe(fact);
      expect(finishFacts({ ...fact, sku: fact.sku + 'x' })).toBeUndefined();
      expect(finishFacts({ ...fact, store: 'unknown' })).toBeUndefined();
      expect(finishFacts({ ...fact, fetchedAt: '2099-12-31' })).toBeUndefined();
      if (fact.finish) expect(product.surface).not.toBe('inna');
      if (fact.look) expect(product.look).not.toBe('gladka');
    }
  });

  it('distinguishes plain matt and polished surfaces from partial, mixed and proprietary finishes', () => {
    expect(tile('Gres High Glossy')).toMatchObject({ surface: 'polysk' });
    expect(tile('Czarna błyszcząca', 'Matowe')).toMatchObject({ surface: 'mat' });
    expect(tile('Gres niebieski', 'błyszczące i matowe')).toMatchObject({
      surface: 'inna',
      surfaceDetail: 'mat i połysk',
    });
    expect(tile('Lappato')).toMatchObject({ surface: 'satyna', surfaceDetail: 'lappato' });
    expect(tile('Półbłyszczące')).toMatchObject({ surface: 'satyna', surfaceDetail: 'półpołysk' });
    expect(tile('Gres Marmur', 'Carving')).toMatchObject({ surface: 'struktura', look: 'marmur' });
    expect(tile('Mozaika marmurowa', 'poler', 'marmur')).toMatchObject({
      surface: 'polysk',
      look: 'mozaika',
    });
    expect(tile('Płytka łupek')).toMatchObject({ look: 'kamien' });
    expect(tile('Dąb', 'mat', 'imitacja kamienia').look).toBe('kamien');
    expect(finishDescription(tile('Gres Sfumato wielkoformatowy'))).toBe('');
    expect(finishDescription(tile('Chromatic Paradyż'))).toBe('');
    expect(finishDescription(tile('Gres szkliwiony'))).toBe('');
    expect(finishDescription(tile('Gres czarny', 'sugar'))).toBe('sugar');
    expect(finishDescription(tile('Podłogowa MAT', 'Gładki'))).toBe('mat');
  });

  it('uses the decor, not the panel category or the name of a paint colour', () => {
    expect(finishProperties({ kind: 'paint', name: 'Farba Dąb Beton głęboki mat' })).toEqual({
      surface: 'mat',
      look: 'gladka',
    });
    expect(
      finishProperties({ kind: 'floor-panel', name: 'Panel White Granite', colour: 'beton jasne' })
    ).toEqual({ look: 'beton', surface: 'inna' });
    expect(
      finishProperties({ kind: 'wall-panel', name: 'Panel SPC', pattern: 'PCV · cegła · 4 mm' }).look
    ).toBe('cegielka');
    expect(finishProperties({ kind: 'floor-panel', name: 'Panele Patchwork White' })).toEqual({
      look: 'gladka',
      surface: 'inna',
    });
    expect(floor('matowe panele dębowe').map((p) => p.id)).toContain('finish:store:merkurymarket:225754');
    expect(getFinishProduct('finish:store:merkurymarket:187801')).toMatchObject({
      look: 'beton',
      surface: 'inna',
    });
    expect(getFinishProduct(stone)).toMatchObject({ look: 'kamien', surface: 'inna' });
    expect(getFinishProduct('finish:store:merkurymarket:107661')).toMatchObject({
      surface: 'mat',
      look: 'drewno',
    });
    expect(getFinishProduct('finish:store:merkurymarket:101600')).toMatchObject({ look: 'beton' });
    expect(floor('panele dąb kamienny').map((p) => p.id)).toContain('finish:store:leroymerlin:82379360');
    expect(floor('panele z efektem kamienia').map((p) => p.id)).toContain(stone);
    expect(floor('panele z efektem kamienia').every((p) => p.look === 'kamien')).toBe(true);
    expect(floor('panele dębowe').length).toBeGreaterThan(300);
  });

  it('does not present a private tile as matt or assume a wood grain on a private panel', () => {
    const custom = {
      id: 'a',
      url: '',
      name: 'Panel wzorzysty',
      color: '#ABABAB',
      widthCm: 60,
      heightCm: 60,
      packageM2: 1.44,
    };
    expect(asFinish({ ...custom, kind: 'floor-panel' })).toMatchObject({ surface: 'inna', look: 'gladka' });
    expect(asFinish({ ...custom, name: 'Płytka czarna' })).toMatchObject({ surface: 'inna', look: 'gladka' });
    expect(asFinish({ ...custom, name: 'Gres marmurowy polerowany' })).toMatchObject({
      surface: 'polysk',
      look: 'marmur',
    });
  });

  it('supports Polish trade phrases with a shade, format, shop, pattern and sheen', () => {
    const polish = floor('czarna płytka z połyskiem');
    expect(polish.length).toBeGreaterThan(20);
    expect(polish.every((p) => p.surface === 'polysk')).toBe(true);
    expect(floor('czarna plytka w polysku')).toEqual(polish);
    expect(floor('gres z efektem marmuru czarny 600x600 mm z połyskiem Merkury').map((p) => p.id)).toContain(
      'solace-black-60'
    );
    expect(floor('czarna płytka matowa').every((p) => p.surface === 'mat')).toBe(true);
    const mixed = floor('płytki mat i połysk');
    expect(mixed.length).toBeGreaterThan(0);
    expect(mixed.every((p) => p.surfaceDetail === 'mat i połysk')).toBe(true);
    expect(floor('płytka satynowa').every((p) => p.surface === 'satyna' && !p.surfaceDetail)).toBe(true);
    expect(floor('płytki półpoler').some((p) => p.surfaceDetail === 'lappato')).toBe(true);
    expect(floor('płytki strukturalne').some((p) => p.surfaceDetail?.includes('carving'))).toBe(true);
    expect(filterFinishCatalog({ look: 'kamien', category: 'podlogi' }).map((p) => p.id)).toContain(stone);
    expect(filterFinishCatalog({ query: 'farba półmatowa', category: 'farby' }).map((p) => p.id)).toEqual([
      paint,
    ]);
    expect(filterFinishCatalog({ query: 'farba matowa' }).some((p) => p.id === paint)).toBe(false);
    expect(
      filterFinishCatalog({ query: 'matowa farba', roomType: 'lazienka' }).every((p) => !p.dryOnly)
    ).toBe(true);
  });

  it('agrees across the shops, ceiling, and wall catalogues without broadening wet-room eligibility', () => {
    for (const store of ['castorama', 'leroymerlin', 'bricomarche', 'merkurymarket'] as const) {
      expect(filterFinishCatalog({ category: 'farby', store, query: 'farby matowe' }).length).toBeGreaterThan(
        0
      );
    }
    expect(
      searchLocalGoods('farba półmatowa', 'leroymerlin').some(
        (g) => g.url === getFinishProduct(paint)?.sourceUrl
      )
    ).toBe(true);
    expect(
      searchLocalGoods('panele z efektem kamienia', 'merkurymarket').some(
        (g) => g.url === getFinishProduct(stone)?.sourceUrl
      )
    ).toBe(true);
    const paints = ceilingChoices(room(), 'matowa farba 99381378');
    expect(paints.map((o) => o.product.id)).toEqual(['finish:store:leroymerlin:99381378']);
    expect(ceilingChoices(room(), 'farba półmatowa')).toEqual([]);
    expect(filterFinishCatalog({ query: 'farba półmatowa', roomType: 'lazienka' })).toEqual([]);
  });

  it('keeps pasted full names searchable even when a collection name differs from the technical pattern', () => {
    const missing = FINISH_CATALOG.filter((p) => {
      const phrase = p.namePl.toLowerCase().replace(/\s+/g, ' ');
      const query = searchTerms(tileRequest(phrase)?.query ?? phrase);
      return !finishQuery(query, phrase)(p, productTerms(p.namePl));
    });
    expect(missing.map((p) => p.id)).toEqual([]);
    const p = FINISH_CATALOG.find((t) => t.namePl.includes('Floral Stone Gold'))!;
    expect(filterFinishCatalog({ query: p.namePl })).toContain(p);
    expect(filterFinishCatalog({ query: p.namePl, look: 'kamien' })).not.toContain(p);
    expect(searchLocalGoods(p.namePl).some((g) => g.url === p.sourceUrl)).toBe(true);
  });

  it('facets count changing just one filter and allow clearing zero matches', () => {
    const all = floor('czarna płytka');
    const chosen = finishChoices(all, 'polysk', 'marmur');
    expect(chosen.matches).toEqual(floor('czarna płytka marmurowa z połyskiem'));
    for (const f of chosen.finishes) expect(f.count).toBe(finishChoices(all, f.id, 'marmur').matches.length);
    for (const f of chosen.patterns) expect(f.count).toBe(finishChoices(all, 'polysk', f.id).matches.length);
    const missing = finishChoices(floor('panele dębowe'), 'polysk', 'marmur');
    expect(missing.matches).toHaveLength(0);
    expect(missing.patterns).toContainEqual({ id: 'marmur', label: 'Marmur', count: 0 });
    expect(missing.finishes).toContainEqual({ id: 'polysk', label: 'Połysk', count: 0 });
    expect(finishChoices(all, 'polysk', 'marmur', (p) => p.id === 'solace-black-60').patterns).toEqual([
      { id: 'marmur', label: 'Marmur', count: 1 },
    ]);
    expect(finishChoices(FINISH_CATALOG, 'satyna', 'wszystkie').matches.some((p) => p.id === paint)).toBe(
      false
    );
    expect(finishChoices(FINISH_CATALOG, 'polmat', 'wszystkie').matches.some((p) => p.id === paint)).toBe(
      true
    );
  });

  it('keeps visually different substitutions separate, even in the same rendering group', () => {
    expect(similarFinish(tile('Gres półmat'), tile('Gres lappato'))).toBe(false);
    expect(similarFinish(tile('Gres matowy marmur'), tile('Gres matowy beton'))).toBe(false);
    expect(similarFinish(tile('Poler marmur'), tile('Marble Glossy'))).toBe(true);
    expect(similarFinish(tile('Gres'), tile('Gres'))).toBe(false);
  });

  it('keeps measured packs and prices intact after applying, saving and restoring finishes', () => {
    const initial = createEditorState(room());
    const floorState = reduceEditor(initial, { type: 'setFloorMaterial', materialId: stone });
    const design = currentDesign(reduceEditor(floorState, { type: 'setWallMaterial', materialId: paint }));
    const saved = parseDesign(serializeDesign(design))!;
    const quote = estimateRoomCost(saved);
    expect(quote.lines).toEqual(estimateRoomCost(design).lines);
    expect(quote.lines.find((l) => l.editableKey === stone)?.quantity).toBe(6);
    expect(quote.lines.find((l) => l.editableKey === paint)?.quantity).toBe(1);
    expect(finishDescription(getFinishProduct(saved.floorMaterialId)!)).toBe('efekt kamienia');
  });
});
