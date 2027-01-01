import test from 'node:test';
import assert from 'node:assert/strict';
import { review } from './designer-lm-review.mjs';

// Synthetic observations, never exported as offers.
const base = {
  sku: '00000000',
  article: '00000000',
  name: 'Płytka 20 x 20 cm',
  url: 'https://www.leroymerlin.pl/produkty/test-00000000.html',
  date: '2026-12-30',
  reviewedOn: '2027-01-01',
  available: true,
  online: true,
  seller: 'Test',
  priceM: 100,
  pricePack: 48,
  fields: {
    'Typ produktu': 'Płytka',
    Kształt: 'Kwadratowy',
    'Długość (w cm)': '20',
    'Szerokość (w cm)': '20',
    'Zawartość opakowania (w m²)': '0.48',
    'Ilość sztuk w opakowaniu': '12',
    'Przeznaczenie płytek': 'Ściana wewnętrzna | Podłoga zewnętrzna',
    'Nadaje się do pomieszczeń wilgotnych': 'Tak',
  },
};
const read = (data = {}, fields = {}) => review({ ...base, ...data, fields: { ...base.fields, ...fields } });
test('rejects mismatched article, domain, accessory and price basis', () => {
  assert.equal(read({ article: '11111111' }), 'identity');
  assert.equal(read({ url: base.url.replace('00000000', '12345678') }), 'identity');
  assert.equal(read({ url: base.url.replace('merlin.pl', 'merlin.pl.example.org') }), 'identity');
  assert.equal(read({ name: 'Gres szkliwiony cokół 20x20' }), 'accessory');
  assert.equal(read({}, { 'Typ produktu': 'Grunt do malowania' }), 'category');
  assert.equal(read({ priceEach: 4 }), 'unit');
  assert.equal(read({ priceM: undefined, pricePack: undefined, standalone: 48 }), 'unit');
});
test('uses only recent available primary prices and a named seller', () => {
  assert.equal(read().row.onlineSeller, 'Test');
  assert.equal(read({ date: '2026-12-25' }).ready, true);
  for (const d of [
    { date: '2026-12-24' },
    { date: '2027-01-02' },
    { date: '2026-02-31' },
    { date: undefined },
    { available: false },
    { seller: '' },
    { online: false },
  ]) {
    const { row, ready } = read(d);
    assert.equal(ready, false);
    assert.equal(row.referenceOnly, true);
    assert.equal(row.value, undefined);
    assert.equal(row.priceM2, undefined);
    assert.equal(row.onlineSeller, undefined);
  }
});
test('never recommends an item on an unsuitable side or in an unconfirmed wet room', () => {
  assert.equal(read().row.use, 'wall');
  assert.equal(read({}, { 'Nadaje się do pomieszczeń wilgotnych': undefined }).row.wetUnknown, true);
  assert.equal(
    read({}, { 'Nadaje się do pomieszczeń wilgotnych': 'Nie', 'Przystosowany do natrysku': 'Tak, podłoga' })
      .row.dryOnly,
    true
  );
  assert.equal(read({}, { 'Przeznaczenie płytek': 'Podłoga zewnętrzna' }).row.usage, 'external');
  assert.equal(read({}, { Kształt: 'Nieregularny' }).ready, false);
  assert.equal(read({ priceEach: 4, pricePack: undefined, priceM: undefined }).row.soldByPiece, true);
});
test('keeps contradictory quantities, price per square metre and sizes out of automatic estimates', () => {
  for (const item of [
    read({ summaryCount: '14' }),
    read({ summaryArea: '0.49' }),
    read({ priceM: 109 }),
    read({ name: 'Płytka 30x30 cm' }),
    read({}, { 'Ilość sztuk w opakowaniu': '13' }),
    read(
      { name: 'Płytka 7,5x30 cm', pricePack: 99 },
      {
        'Szerokość (w cm)': '8',
        'Długość (w cm)': '30',
        Kształt: 'Prostokątny',
        'Zawartość opakowania (w m²)': '0.99',
        'Ilość sztuk w opakowaniu': undefined,
      }
    ),
  ]) {
    assert.equal(item.ready, false);
    assert.equal(item.row.conflicting, true);
    assert.equal(item.row.pack, undefined);
  }
});
test('a price without a unit needs a matching explicitly named carton and contents', () => {
  const data = { standalone: 48, pricePack: undefined, priceM: undefined };
  assert.equal(read({ ...data, name: 'Płytka 20x20 cm opakowanie 12 szt. (0,48 m²)' }).ready, true);
  assert.equal(read({ ...data, name: 'Płytka 20x20 cm opakowanie 10 szt. (0,48 m²)' }), 'unit');
  const { row } = read({ ...data, summaryCount: '12', summaryArea: '0.48' });
  assert.equal(row.referenceOnly, true);
  assert.equal(row.pack, 0.48);
  assert.equal(row.value, undefined);
});
