import { describe, expect, it } from 'vitest';
import { createPlacedItem, createRoomDesign } from './factory';
import { checkFit } from './model-fit';
import { confirmedTop, fillModelFields, usableFacts, type ProductFacts } from './product-facts';
import { restoreModel } from './fixture-products';
import { browseFixtures, sizeLimits } from './store-furniture';

const room = {
  ...createRoomDesign({ roomType: 'salon', withStarterLayout: false, lengthM: 4, widthM: 3 }),
  openings: [],
};
const item = createPlacedItem('dining-table', 2, 1.5, { widthM: 1.6, depthM: 0.8, heightM: 0.77 });
const sizes = ['160', '80', '77', ''];
const table = { closedCm: 160, openCm: 200, depthCm: 80, heightCm: 77 };
// source: https://www.merkurymarket.pl/produkt/stol-rozkladany-st28-160200x80cm-dab-wotan,106564.html
const url = 'https://www.merkurymarket.pl/produkt/stol-rozkladany-st28-160200x80cm-dab-wotan,106564.html';
const values = { widthCm: 80, depthCm: null, lengthCm: 160, extendedLengthCm: 200, heightCm: 77 };
const facts: ProductFacts = {
  dimensions: values,
  sku: '106564',
  name: 'Stół rozkładany ST28',
  sourceUrl: url,
  store: 'merkurymarket',
  currency: 'PLN',
  checkedAt: '2027-01-01',
  onOrder: true,
  leadTime: 'do 28 dni roboczych',
};
describe('Preview of a model in the room', () => {
  it('checks decimal limits on requested axes only and excludes unknown measurements', () => {
    const card = browseFixtures('salon', '238186', 'merkurymarket')[0];
    expect(sizeLimits(['92', '82', '71']).allows(card)).toBe(true);
    expect(sizeLimits(['91,9', '', '']).allows(card)).toBe(false);
    expect(sizeLimits(['abc', '', '']).valid).toBe(false);
    expect(sizeLimits(['', '82', '']).allows({ ...card, depthCm: null })).toBe(false);
    expect(sizeLimits(['92', '', '']).allows({ ...card, depthCm: null })).toBe(true);
  });
  it('checks both sizes without changing the saved model', () => {
    const snapshot = JSON.stringify(room);
    expect(checkFit(room, item, sizes, undefined, undefined, table)).toMatchObject({
      state: 'placed',
      unfolds: true,
    });
    expect(checkFit(room, item, ['200', '80', '77'], undefined, undefined, table)).toMatchObject({
      state: 'placed',
      unfolds: undefined,
    });
    expect(JSON.stringify(room)).toBe(snapshot);
    expect(item.widthM).toBe(1.6);
  });
  it('does not silently relocate the footprint to make the extended top fit', () => {
    const chair = createPlacedItem('chair', 3.12, 1.5, { widthM: 0.4, depthM: 0.4 });
    const design = { ...room, items: [item, chair] };
    expect(checkFit(design, item, sizes, undefined, undefined, table)).toMatchObject({
      state: 'placed',
      unfolds: false,
    });
    expect(checkFit({ ...design, items: [item] }, item, sizes, undefined, undefined, table)).toMatchObject({
      state: 'placed',
      unfolds: true,
    });
  });
  it('requires all dimensions, respects the ceiling and refuses oversize furniture', () => {
    expect(checkFit(room, item, ['', '80', '77']).state).toBe('input');
    expect(checkFit(room, item, ['160', '80', '299']).state).toBe('tall');
    expect(checkFit(room, item, ['530', '500', '77']).state).toBe('blocked');
  });
  it('accepts verified sizes without a price and keeps the selected model on reload', () => {
    expect(usableFacts(facts, url)).toBe(true);
    expect(confirmedTop('dining-table', facts)).toEqual(table);
    expect(confirmedTop('desk', facts)).toBeUndefined();
    expect(restoreModel({ url, name: facts.name, table })?.table).toEqual(table);
    expect(
      restoreModel({ url, name: facts.name, table: { ...table, openCm: '220' } })?.table
    ).toBeUndefined();
    expect(usableFacts({ ...facts, dimensions: { ...values, extendedLengthCm: 155 } }, url)).toBe(false);
    expect(usableFacts({ ...facts, leadTime: 'sprawdź u dostawcy' }, url)).toBe(false);
    expect(usableFacts({ ...facts, onOrder: 'false' } as unknown as ProductFacts, url)).toBe(false);
  });
  it('does not overwrite typed or cleared values while waiting for the shop', () => {
    const current = ['155', '', '', '701'];
    expect(fillModelFields('dining-table', facts, current, new Set([0, 2]))).toEqual([
      '155',
      '80',
      '',
      '701',
    ]);
    expect(fillModelFields('dining-table', facts, current)).toEqual(['160', '80', '77', '701']);
    expect(
      fillModelFields(
        'coffee-table',
        { ...facts, dimensions: { ...values, lengthCm: null, extendedLengthCm: undefined } },
        ['', '', '', '']
      )
    ).toEqual(['', '80', '77', '']);
  });
});
