import test from 'node:test';
import assert from 'node:assert/strict';
import { checkedTrimBasket, reviewHandleBaskets } from './designer-handle-delivery.mjs';

const store = 'merkurymarket',
  currency = 'PLN',
  fetchedAt = '2027-01-02';
const card = (sku, mode, name, value, widthMm) => ({
  sku,
  mode,
  name,
  value,
  widthMm,
  depthMm: 12,
  lengthMm: 2650,
  series: 'S',
  colour: 'mocca',
  unit: 'szt.',
  maxOrder: 180,
  store,
  currency,
  fetchedAt,
  sourceUrl: 'https://www.merkurymarket.pl/produkt/test,' + sku + '.html',
});
const left = card('106062', 'left', 'Listwa wykończeniowa lewa LINERIO S-LINE Mocca 2.65m', 39.95, 28);
const right = card('106063', 'right', 'Listwa wykończeniowa prawa LINERIO S-LINE Mocca 2.65m', 39.95, 35);
const panel = card('106004', undefined, 'Panel lamelowy VOX LINERIO S-LINE Mocca 12x122x2650mm', 89.95, 122);
const bySku = (changes = {}) =>
  new Map([left, right, panel].map((c) => [c.sku, { ...c, ...changes[c.sku] }]));
const chosen = 'Kurier (listew przypodłogowych, wykończeniowych i paneli) - 249 zł';
const example = {
  store,
  sourceUrl: 'https://www.merkurymarket.pl/koszyk/',
  currency,
  fetchedAt,
  items: [
    ['106062', 1],
    ['106063', 1],
    ['106004', 19],
  ],
  chosen,
  lines: [
    'LISTWA WYKOŃCZENIOWA LEWA LINERIO S-LINE MOCCA 2.65M 39,95zł',
    '39,95zł',
    'LISTWA WYKOŃCZENIOWA PRAWA LINERIO S-LINE MOCCA 2.65M 39,95zł',
    '39,95zł',
    'PANEL LAMELOWY VOX LINERIO S-LINE MOCCA 12X122X2650MM 89,95zł',
    '1709,05zł',
    'Sposób płatności',
    'Sposób transportu',
    'Kurier wielkogabarytowy (dostawa na terenie Polski) - 249 zł',
    chosen,
    'Razem do zapłaty (z VAT): 2037,95zł',
  ],
};
test('Trims require two complementary ends and an exact checkout total', () => {
  const q = checkedTrimBasket(example, bySku());
  assert.equal(q.totalPLN, 2037.95);
  assert.equal(q.value, 249);
  assert.equal(q.products.length, 3);
  const mismatch = (s) => s.replace('12x122', '21x122').replace('12X122', '21X122');
  assert.throws(() =>
    checkedTrimBasket(
      { ...example, lines: example.lines.map(mismatch) },
      bySku({ 106004: { name: mismatch(panel.name) } })
    )
  );
  for (const change of [
    { mode: 'right' },
    { series: 'L' },
    { colour: 'natural' },
    { lengthMm: 2649 },
    { widthMm: 35 },
    { depthMm: 21 },
    { unit: 'opak.' },
    { value: 38.95 },
    { maxOrder: 0 },
    { sku: '123' },
  ]) {
    assert.throws(() => checkedTrimBasket(example, bySku({ 106062: change })));
  }
  assert.throws(() =>
    checkedTrimBasket(example, bySku({ 106004: { name: panel.name.replace('Mocca', 'Natural') } }))
  );
});
test('Trims reject pickup, a cheaper unused carrier, mismatching quantities, stale totals and duplicate observations', () => {
  for (const change of [
    { chosen: 'Odbiór osobisty - 0 zł' },
    { lines: example.lines.map((l) => l.replace('2037,95zł', '2037,96zł')) },
    { lines: example.lines.map((l) => l.replace('Polski) - 249 zł', 'Polski) - 199 zł')) },
    { items: example.items.map(([k, n]) => [k, n + 1]) },
    { items: [example.items[0], example.items[2]] },
    { items: [example.items[0], example.items[0]] },
  ])
    assert.throws(() => checkedTrimBasket({ ...example, ...change }, bySku()));
  assert.throws(() => reviewHandleBaskets([example, example], bySku(), [], checkedTrimBasket));
});
