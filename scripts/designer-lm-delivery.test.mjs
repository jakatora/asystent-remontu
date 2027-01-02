import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readHomeDelivery } from './designer-lm-delivery.mjs';
// source: https://www.leroymerlin.pl/produkty/mexen-blaze-nero-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-carving-tl420-120-060-01-97094202.html
const row = {
  sourceUrl:
    'https://www.leroymerlin.pl/produkty/mexen-blaze-nero-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-carving-tl420-120-060-01-97094202.html',
  title:
    'Mexen Blaze Nero gres szkliwiony rekt. G1, płytka podłogowo-ścienna 120 x 60 cm, carving - TL420-120-060-01',
  sku: '97094202',
  fetchedAt: '2027-01-02',
  lines: [
    [-6, 'Dodaj do koszyka'],
    [-2, 'Sprzedawane i wysyłane przez Mexen PL'],
    [0, 'Dostępność i dostawa'],
    [2, 'Dostawa'],
    [6, 'W 5 dni roboczych do domu od 119,99 zł'],
  ],
};
// source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-georgia-black-high-glossy-60x120-keros-92719971.html
const free = {
  sourceUrl:
    'https://www.leroymerlin.pl/produkty/gres-szkliwiony-georgia-black-high-glossy-60x120-keros-92719971.html',
  title: 'Gres szkliwiony Georgia Black High Glossy 60x120 Keros',
  sku: '92719971',
  fetchedAt: '2027-01-02',
  lines: [
    [-6, 'Dodaj do koszyka'],
    [-4, 'Sprzedawane i wysyłane przez HISATU'],
    [0, 'Dostępność i dostawa'],
    [2, 'Dostawa'],
    [6, 'W 1 dzień roboczy do domu od bezpłatnie'],
  ],
};
test('a starting rate remains an indication for this seller, never a guaranteed price', () => {
  assert.deepEqual(readHomeDelivery(row), {
    mode: 'from',
    sourceUrl: row.sourceUrl,
    store: 'leroymerlin',
    sku: row.sku,
    seller: 'Mexen PL',
    value: 119.99,
    currency: 'PLN',
    fetchedAt: row.fetchedAt,
  });
  assert.equal(readHomeDelivery(free).value, 0);
  assert.equal(readHomeDelivery(free).mode, 'from');
});
test('rejects stale, mismatched and malformed observations', () => {
  for (const field of [
    { sku: free.sku },
    { sku: Number(row.sku) },
    { sourceUrl: row.sourceUrl + '?offer=2' },
    { title: free.title },
    { fetchedAt: '2026-12-01' },
    { fetchedAt: '2027-02-29' },
    { lines: [] },
    { lines: [null] },
  ]) {
    assert.equal(readHomeDelivery({ ...row, ...field }), undefined);
  }
});
test('ignores store pickup, conflicting amounts, unavailable products and competing offers', () => {
  const edited = (i, s) => row.lines.map(([n, v]) => [n, i === n ? s : v]);
  for (const lines of [
    row.lines.slice(1),
    edited(-2, 'Sprzedawane i wysyłane przez XYZ'),
    edited(2, 'Odbiór w sklepie'),
    edited(6, 'W 2 dni robocze do domu od 0 zł'),
    [...row.lines, [8, 'W 2 dni robocze do domu od bezpłatnie']],
    [...row.lines.slice(0, 4), [6, '##'], [8, row.lines[4][1]]],
  ]) {
    assert.equal(readHomeDelivery({ ...row, lines }), undefined);
  }
});
