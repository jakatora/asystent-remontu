import test from 'node:test';
import assert from 'node:assert/strict';
import { cities } from './designer-bedroom.mjs';
import { fixtureRate } from './designer-fixture-delivery.mjs';
import { deliveryLines } from './designer-merkury-transport.mjs';

// source: https://www.merkurymarket.pl/produkt/kanapa-dello-maya-01-bezowy,237287.html
const card = {
  name: 'Kanapa Dello Maya 01 beżowy',
  sku: '237287',
  store: 'merkurymarket',
  currency: 'PLN',
  value: 3239,
  fetchedAt: '2027-01-01',
  kind: 'sofa',
  sourceUrl: 'https://www.merkurymarket.pl/produkt/kanapa-dello-maya-01-bezowy,237287.html',
};
const rate = 'Kurier wielkogabarytowy (dostawa na terenie Polski) - 169 zł';
const carry = 'Kurier wielkogabarytowy + usługa wniesienia (dostawa na terenie Polski) - 318 zł';
const t = {
  sku: card.sku,
  article: '7357532',
  name: card.name,
  url: card.sourceUrl,
  price: '3239,00 ZŁ / szt',
  observed: '2027-01-01T23:38:15.616Z',
  cart: true,
  disabled: false,
  offers: [['1', '1 szt']],
  currentTotal: '3239,00',
  delivery: [rate, carry],
};
const standard = 'Transport kurierem (dostawa na terenie Polski) - 119 zł';
test('national freight is matched by SKU, article, date, sale price and one-piece units', () => {
  assert.equal(fixtureRate(t, card).bulkyPLN, 169);
  for (const changed of [
    { article: 'x' },
    { sku: '1234' },
    { url: card.sourceUrl + '?offer=2' },
    { name: 'Kanapa' },
    { price: '3238,00 ZŁ / szt' },
    { price: '3239,00 ZŁ / op.' },
    { currentTotal: '3238,99' },
    { cart: false },
    { disabled: true },
    { observed: '2027-01-02T00:01:00.000Z' },
    { observed: '2027-01-01T25:00' },
    { offers: [['2', '2 szt']] },
    { offers: [['1', '1 op. = 2 szt']] },
    { delivery: [rate, rate.replace('169', '99')] },
    { delivery: [carry] },
    { delivery: [rate.replace('169', '99,99')] },
    { delivery: [null] },
  ]) {
    assert.equal(fixtureRate({ ...t, ...changed }, card), undefined, JSON.stringify(changed));
  }
  for (const changed of [
    { store: 'castorama' },
    { sku: '420' },
    { article: '990001' },
    { kind: 'light' },
    { currency: 'EUR' },
    { kitUnit: true },
    { value: 0 },
  ]) {
    assert.equal(fixtureRate(t, { ...card, ...changed }), undefined);
  }
});
test('select only shipping lines in this offer, including city rates after pickup points', () => {
  const read = (lines) =>
    deliveryLines(
      '<div><ul>Transporty: </ul>' +
        lines.map((s) => '<li>' + s + '</li><br>').join('') +
        '</div><li>inna oferta</li>',
      (s) => s.trim()
    );
  const city = 'na terenie miasta: Zamość, powyżej 3000 zł dostawa GRATIS! - 0 zł';
  assert.deepEqual(read([rate, carry, 'Odbiór osobisty: Zamość', city]), [rate, carry, city]);
  assert.deepEqual(read([standard]), [standard]);
  assert.deepEqual(
    deliveryLines('<li>' + rate + '</li>', (s) => s),
    []
  );
});
test('only accepts local thresholds matching the actual offer without duplicate city rows', () => {
  const provinces = ['małopolskiego', 'podkarpackiego', 'świetokrzyskiego'].map(
    (province) => 'na terenie woj. ' + province + ' - 99 zł'
  );
  const base = [
    ...provinces,
    ...cities.map(
      (city) =>
        'na terenie miasta: ' +
        city +
        ', powyżej ' +
        (['Kraków', 'Tychy'].includes(city) ? 2000 : 3000) +
        ' zł dostawa GRATIS! - 0 zł'
    ),
  ];
  const extra = 'na terenie miasta: Zamość, powyżej 3000 zł dostawa GRATIS! - 0 zł';
  const match = (delivery) => fixtureRate({ ...t, delivery }, card);
  assert.equal(match(base).regional, true);
  assert.equal(match(base).zamosc, undefined);
  assert.equal(match([...base, extra]).zamosc, true);
  assert.equal(match([...base, extra, extra]).zamosc, undefined);
  assert.equal(match([...base, base.at(-1)]), undefined);
  assert.equal(match(base.map((row) => row.replace(' - 0 zł', ' - 45 zł'))), undefined);
});
test('single item tariffs never become a quantity based rate', () => {
  const result = fixtureRate({ ...t, delivery: [standard] }, card);
  assert.equal(result.singlePLN, 119);
  assert.equal(result.bulkyPLN, undefined);
  assert.equal(fixtureRate({ ...t, delivery: [standard, standard] }, card), undefined);
  assert.equal(fixtureRate({ ...t, delivery: [standard], offers: [] }, card), undefined);
});
