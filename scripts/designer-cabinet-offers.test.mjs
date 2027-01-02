import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cabinetObservation, checkedCabinetBasket } from './designer-cabinet-offers.mjs';

const fetchedAt = '2027-01-02';
const card = {
  name: 'Szafka testowa',
  sku: '99',
  sourceUrl: 'https://www.merkurymarket.pl/produkt/test,99.html',
  cabinet: 'upper',
  store: 'merkurymarket',
  currency: 'PLN',
  unit: 'szt.',
  fetchedAt,
  value: 120,
  widthCm: 80,
  heightCm: 60,
  depthCm: 40,
};
const fee = 'Transport kurierem (dostawa na terenie Polski) - 14.99 zł';
const row = {
  ...card,
  observed: '2027-01-01T23:59:00Z',
  url: card.sourceUrl,
  article: '771',
  details: { 'Szerokość (cm)': '80', 'Wysokość (cm)': '60', 'Głębokość (cm)': '40' },
  currentTotal: '120,00',
  price: '120,00 ZŁ / szt',
  cart: true,
  offers: [['1', '1 szt']],
  delivery: [fee],
  cabinetOffer: {
    sku: '99',
    sourceUrl: card.sourceUrl,
    title: '# Szafka testowa',
    article: 'Kod produktu: 771',
    fetchedAt,
    price: '120,00 ZŁ / szt',
    cart: '[Button: do koszyka]',
    total: '120,00 ZŁ',
    status: 'Dostępność: Produkt na zamówienie',
    time: 'Czas realizacji: do 14 dni roboczych',
    shipping: '* ' + fee,
  },
};
const lookup = new Map([[card.sku, card]]);
const basket = {
  store: card.store,
  currency: 'PLN',
  fetchedAt,
  sourceUrl: 'https://www.merkurymarket.pl/koszyk/',
  items: [['99', 2]],
  chosen: fee,
  lines: [
    'SZAFKA TESTOWA',
    '120,00zł',
    '240,00zł',
    'Sposób płatności',
    'Sposób transportu',
    fee,
    'Razem do zapłaty (z VAT): 254,99zł',
  ],
};

test('a checkout price requires an exact primary card, sale unit, active button, dimensions and transport evidence', () => {
  const obs = cabinetObservation(card, row, { ...card, value: 130, fetchedAt: '2027-01-01' });
  assert.equal(obs.value, 120);
  assert.equal(obs.priorValue, 130);
  assert.equal(obs.singlePLN, 14.99);
  assert.equal(obs.regional, false);
  assert.equal(obs.leadDays, 14);
  for (const edit of [
    { article: '1' },
    { sku: '101' },
    { name: 'Szafka inna' },
    { disabled: true },
    { currentTotal: '130,00' },
    { delivery: [fee, fee] },
    { offers: [['1', '2 szt']] },
    { observed: '2027-01-01T20:00:00Z' },
    { details: { ...row.details, 'Głębokość (cm)': '60' } },
  ])
    assert.throws(() => cabinetObservation(card, { ...row, ...edit }));
});
test('a pickup-only cabinet can retain its price but cannot create a national or local shipping quote', () => {
  const noFee = { ...row, delivery: [], cabinetOffer: { ...row.cabinetOffer, shipping: null } };
  assert.throws(() => cabinetObservation(card, noFee));
  const offer = cabinetObservation(card, {
    ...noFee,
    cabinetOffer: { ...noFee.cabinetOffer, unquoted: true },
  });
  assert.equal(offer.value, 120);
  assert.equal(offer.regional, false);
  assert.equal(offer.singlePLN, undefined);
  assert.equal(offer.bulkyPLN, undefined);
});
test('the chosen fee must match the full checkout total including tax and every product line', () => {
  const offer = checkedCabinetBasket(basket, lookup);
  assert.equal(offer.totalPLN, 254.99);
  assert.deepEqual(offer.products, [{ sku: '99', quantity: 2, unitPLN: 120 }]);
  for (const edit of [
    { items: [['99', 1]] },
    {
      items: [
        ['99', 2],
        ['99', 2],
      ],
    },
    { sourceUrl: card.sourceUrl },
    { fetchedAt: '2027-01-01' },
    { currency: 'EUR' },
    { chosen: fee.replace('14.99', '0.00') },
    { lines: ['Dodatek', ...basket.lines] },
    { lines: basket.lines.slice(0, -1) },
    { lines: [...basket.lines.slice(0, -1), 'Razem do zapłaty (z VAT): 240,00zł'] },
  ])
    assert.throws(() => checkedCabinetBasket({ ...basket, ...edit }, lookup));
  assert.throws(() => checkedCabinetBasket(basket, new Map([[card.sku, { ...card, value: 119.99 }]])));
});
