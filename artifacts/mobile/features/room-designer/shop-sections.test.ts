import { describe, it, expect } from 'vitest';
import { browseHit, filterDepartment, localDepartment, searchLocalGoods } from './shop-browser';
import { parseProductLink } from './product-link';
import { buildOrders } from './room-orders';
import { createRoomDesign } from './factory';
import { cheaperPurchase, comparableOffer, linkedCards, roomComparison } from './local-shop';
import { createEditorState, currentDesign, reduceEditor } from './reducer';

const catalog = localDepartment('bricomarche');
const get = (sku: string) => browseHit(parseProductLink('https://www.bricomarche.pl/' + sku)!);
const level = get('poziomica-rs-3-libelle-600-mm-maan');
const tape = get('tasma-tynkarska-38-mm-x-50-m-blue-dolphin');

describe('Shop departments and purchases in multiple rooms', () => {
  it('switches stores for one purchase in one undo step, without losing the requested quantity', () => {
    const costly = browseHit(
      parseProductLink(
        'https://www.castorama.pl/slupek-lazienkowy-wysoki-cersanit-claso-bialy/5902115748943_CAPL.prd'
      )!
    );
    const purchase = { ...costly, quantity: 3 };
    const design = { ...createRoomDesign({ roomType: 'lazienka' }), goods: [tape, purchase] };
    const state = createEditorState(design);
    const cheaper = cheaperPurchase(design, purchase)!;
    expect(roomComparison(design, cheaper)?.count).toBe(3);
    expect(roomComparison({ ...design, priceOverrides: { [purchase.id]: 1 } }, cheaper)).toBeUndefined();
    expect(comparableOffer({ ...purchase, store: 'Castorama · 31.12.2026' }, purchase.price)).toBeUndefined();
    expect(cheaper).toMatchObject({ quantity: 3, price: 475, kind: purchase.kind });
    expect(comparableOffer(purchase, purchase.price)).toMatchObject({ store: 'Bricomarché', delta: -23 });
    const swapped = reduceEditor(state, { type: 'setGood', good: cheaper, replaceId: purchase.id });
    expect(currentDesign(swapped).goods).toEqual([tape, cheaper]);
    expect(currentDesign(reduceEditor(swapped, { type: 'undo' })).goods).toEqual(design.goods);
    expect(reduceEditor(state, { type: 'setGood', good: level, replaceId: purchase.id })).toBe(state);
    expect(cheaperPurchase({ ...design, priceOverrides: { [purchase.id]: 500 } }, purchase)).toBeUndefined();
    expect(cheaperPurchase({ ...design, goods: [purchase, cheaper] }, purchase)).toBeUndefined();
    expect(cheaperPurchase(design, { ...purchase, unit: 'opak.' })).toBeUndefined();
    expect(cheaperPurchase(design, { ...purchase, packM2: 2 })).toBeUndefined();
  });
  it('retains the retailer, image, amount and correct type across query, direct link and department', () => {
    expect(level).toMatchObject({ kind: 'tool', price: 79.99, unit: 'szt.' });
    expect(tape).toMatchObject({ kind: 'material', price: 26.99, unit: 'szt.' });
    for (const query of ['5907776919527', 'poziomice 600 mm MAAN', 'poziomnica MAAN brico']) {
      const { items } = filterDepartment(catalog, 'tools', query, 'Pomiary', true, false);
      expect(items.map((row) => row.good.id)).toContain(level.id);
    }
    expect(searchLocalGoods('5907758522936', 'bricomarche', true)).toEqual([]);
    expect(searchLocalGoods('5907758522936', 'bricomarche')[0]).toEqual(tape);
    expect(searchLocalGoods('wiertarki brico', undefined, true).length).toBeGreaterThan(3);
    expect(searchLocalGoods('poziomice 600 MAAN', 'leroymerlin')).not.toContainEqual(level);
  });
  it('keeps new verified cards separate from tile finishes and identifies installation products', () => {
    expect(Object.keys(linkedCards).filter((url) => url.includes('bricomarche.pl/')).length).toBeGreaterThan(
      2400
    );
    expect(catalog.filter((r) => r.group === 'tools').length).toBeGreaterThan(450);
    expect(catalog.filter((r) => r.group === 'systems').length).toBeGreaterThan(60);
    expect(catalog.filter((r) => r.group === 'decor').length).toBeGreaterThan(40);
    expect(catalog.find((r) => r.good.url?.endsWith('/stelaz-podtynkowy-solido-start-grohe'))).toMatchObject({
      group: 'bath',
      section: 'Toalety',
      good: { price: 599 },
    });
    expect(catalog.filter((r) => r.group === 'tools').every((r) => r.good.kind === 'tool')).toBe(true);
    expect(catalog.filter((r) => r.group === 'supplies').every((r) => r.good.kind === 'material')).toBe(true);
    expect(filterDepartment(catalog, 'tools', 'wiertarka', 'Pomiary', false, false).items.length).toBe(0);
  });
  it('sorts a single unit, leaves unknowns at the end and preserves default display order', () => {
    const first = catalog.find((row) => row.good.id === level.id)!;
    const entries = [
      first,
      { ...first, good: { ...level, price: undefined } },
      { ...first, good: { ...level, price: 20 } },
    ];
    const sorted = filterDepartment(entries, 'tools', '', '', false, true);
    expect(sorted.items.map((row) => row.good.price)).toEqual([20, 79.99, undefined]);
    expect(sorted.unit).toBe('szt.');
    expect(entries[0]).toBe(first);
    expect(filterDepartment(entries, 'tools', '', '', true, true).counts.get('Pomiary')).toBe(2);
    expect(
      filterDepartment(
        [...entries, { ...first, good: { ...level, unit: 'opak.' } }],
        'tools',
        '',
        '',
        false,
        true
      ).unit
    ).toBeUndefined();
  });
  it('shares a tool only by request and adds consumables from both rooms', () => {
    const rooms = [1, 2].map((n) => ({
      ...createRoomDesign({ roomType: 'lazienka' }),
      id: 'room' + n,
      goods: [
        { ...level, quantity: n },
        { ...tape, quantity: n },
      ],
    }));
    const lines = (shareTools: boolean) =>
      buildOrders(
        rooms,
        { shareTools, pickup: true, postcode: '' },
        [],
        [],
        Date.parse('2027-01-01T10:00:00Z')
      ).lines;
    expect(lines(true).find((l) => l.sku === level.id.split(':').pop())).toMatchObject({
      quantity: 2,
      sharedTool: true,
      amount: 15998,
    });
    expect(lines(false).find((l) => l.sku === level.id.split(':').pop())).toMatchObject({
      quantity: 3,
      sharedTool: false,
      amount: 23997,
    });
    expect(lines(true).find((l) => l.sku === tape.id.split(':').pop())).toMatchObject({
      quantity: 3,
      sharedTool: false,
      amount: 8097,
    });
  });
});
