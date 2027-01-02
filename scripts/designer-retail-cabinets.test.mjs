import assert from 'node:assert/strict';
import test from 'node:test';
import { reviewCabinet } from './designer-retail-cabinets.mjs';
import { handleObservation } from './designer-handles.mjs';
const date = '2027-01-02';
const seller = 'Sprzedawane i wysyłane przez LEROY MERLIN';
const sku = '12345678';
const sale = (n) => n + ' zł / szt. Sprzedany ' + n + ' zł za szt.';
const core = {
  store: 'leroymerlin',
  sku,
  sourceUrl: 'https://www.leroymerlin.pl/produkty/proba-' + sku + '.html',
  fetchedAt: '2026-12-29',
  currency: 'PLN',
};
const fixture = {
  ...core,
  cabinet: 'lower',
  widthCm: 80,
  heightCm: 82,
  depthCm: 55,
  name: 'Szafka próbna',
  value: 125,
};
const offer = {
  ...core,
  fetchedAt: date,
  name: '# Szafka próbna',
  before: ['Numer artykułu: 12345678 12345678'],
  fields: [
    '# Szafka próbna',
    '## 150 PLN',
    sale(150),
    'Dodaj do koszyka',
    seller,
    'Dostępność i dostawa',
    'Odbiór w sklepie',
    'Dostawa',
    'W 3 dni robocze do domu od',
  ],
  spec: [
    'Typ produktu | Szafka stojąca',
    'Konfiguracja | 2 drzwi',
    'Szerokość całkowita (w cm) | 80',
    'Wysokość całkowita (w cm) | 82',
    'Głębokość całkowita (w cm) | 55',
    'Cichy domyk | Tak',
    'Uchwyt w zestawie | Nie',
  ],
  components: [
    'Front próbny',
    'Art. 111111',
    sale(25),
    'Ilość : 2',
    'Korpus próbny',
    'Art. 111112',
    sale(100),
    'Ilość : 1',
  ],
};
test('Leroy saves the full price, change and actual quantities, suppresses conflicting lead times', () => {
  const o = reviewCabinet(fixture, offer);
  assert.equal(o.fronts, 2);
  assert.equal(o.handles, false);
  assert.equal(o.leadDays, 3);
  assert.equal(o.value, 150);
  assert.equal(o.priorValue, 125);
  assert.equal(o.parts[0].quantity, 2);
  assert.deepEqual(reviewCabinet(fixture, offer, o), o);
  assert.equal(reviewCabinet(fixture, { ...offer, otherDelivery: true }).leadDays, undefined);
});
test('Leroy rejects inconsistent kits, dimensions, seller, dates and unrelated articles', () => {
  for (const patch of [
    { components: offer.components.slice(0, 4) },
    { components: offer.components.with(2, sale(30)) },
    { components: offer.components.with(0, 'Drzwiczki') },
    { components: offer.components.with(5, 'Art. 111111') },
    { fields: offer.fields.with(4, 'Inny sklep') },
    { spec: offer.spec.with(2, 'Szerokość całkowita (w cm) | 60') },
    { before: ['Numer artykułu: 12345679 12345679'] },
    { fetchedAt: '2026-12-01' },
  ])
    assert.throws(() => reviewCabinet(fixture, { ...offer, ...patch }));
});
test('A Brico pickup message never becomes a shipped price, and EAN checksum is mandatory', () => {
  const c = { ...fixture, store: 'bricomarche', sku: 'proba', sourceUrl: 'https://www.bricomarche.pl/proba' };
  const r = {
    ...c,
    name: offer.name,
    fetchedAt: date,
    fields: [
      offer.name,
      'Kup teraz',
      'Zamówienie online',
      'Dostępny',
      'W sklepie',
      'Odbiór w sklepie lub Bricomacie za 0 zł',
    ],
    spec: ['* EAN', '5906365465759', '* Głębokość', '55 cm', '* Szerokość', '80 cm', '* Wysokość', '82 cm'],
  };
  const o = reviewCabinet(c, r);
  assert.deepEqual(o.codes, ['5906365465759']);
  assert.equal(o.value, undefined);
  assert.equal(o.freeShipping, undefined);
  assert.throws(() => reviewCabinet(c, { ...r, spec: r.spec.with(1, '5906365465758') }));
});
test('Castorama attributes free shipping to the actual online seller and refuses another barcode', () => {
  const id = '5903211473142';
  const c = {
    ...fixture,
    store: 'castorama',
    sku: id,
    sourceUrl: 'https://www.castorama.pl/departments/proba/' + id + '_CAPL.prd',
  };
  const r = {
    ...c,
    name: offer.name,
    fetchedAt: date,
    before: ['* darmowa dostawa'],
    fields: [
      offer.name,
      'Sprzedaje i wysyła przedsiębiorca: TEST',
      'Produkt dostępny wyłącznie w sprzedaży internetowej.',
      '150 zł',
      '[Input]Dodaj do koszyka',
    ],
    spec: [
      'Kod produktu | ' + id,
      'Liczba sztuk w opakowaniu | 1',
      'Rodzaj opakowania | Sztuka',
      'Szerokość produktu | 800mm',
      'Wysokość produktu | 820mm',
      'Głębokość produktu | 550mm',
    ],
  };
  assert.equal(reviewCabinet(c, r).seller, 'TEST');
  assert.equal(reviewCabinet(c, r).freeShipping, true);
  assert.equal(
    reviewCabinet(c, { ...r, before: ['darmowa dostawa', 'Inny produkt'] }).freeShipping,
    undefined
  );
  assert.throws(() => reviewCabinet(c, { ...r, spec: r.spec.with(0, 'Kod produktu | 5906365465759') }));
});
test('Handle packs need matching unit, quantity, pitch, identifiers and price', () => {
  const name = 'Uchwyt meblowy próbny 128 mm 4 szt. srebrny';
  const c = {
    ...core,
    fetchedAt: date,
    name,
    title: '# ' + name,
    article: offer.before[0],
    canonical: core.sourceUrl,
    image: 'https://media.adeo.com/media/123456/media.png',
    price: ['## 35,99 PLN', '35,99 zł / opak. Sprzedany 35,99 zł za opak.', 'Dodaj do koszyka', seller],
    spec: ['Rozstaw (w mm) | 128', 'Ilość sztuk w opakowaniu | 4'],
  };
  assert.equal(handleObservation(c, undefined, date).pieces, 4);
  for (const patch of [
    { spec: c.spec.with(0, 'Rozstaw (w mm) | 192') },
    { spec: c.spec.with(1, 'Ilość sztuk w opakowaniu | 2') },
    { price: c.price.with(1, sale(35)) },
    { price: c.price.with(0, '## 18 PLN') },
    { article: 'Numer artykułu: 33333333' },
  ])
    assert.throws(() => handleObservation({ ...c, ...patch }, undefined, date));
});
