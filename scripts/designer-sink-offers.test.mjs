import test from 'node:test';
import assert from 'node:assert/strict';
import { sinkObservation } from './designer-sink-offers.mjs';
import { marketSinkObservation, marketTapObservation } from './designer-merkury-transport.mjs';

const fetchedAt = '2027-01-02';
const card = {
  store: 'merkurymarket',
  name: 'Zlew testowy',
  sku: '101',
  sourceUrl: 'https://www.merkurymarket.pl/produkt/zlew-testowy,101.html',
  value: 360,
  fetchedAt: '2027-01-01',
  widthCm: 60,
  depthCm: 50,
  kit: true,
};
const raw = {
  name: card.name,
  url: card.sourceUrl,
  sku: card.sku,
  price: '299,00 ZŁ / kpl',
  article: '33001',
  observed: '2027-01-01T23:10:25Z',
  details: { 'Szerokość (mm)': '600', 'Długość (mm)': '500' },
  currentTotal: '299,00',
  cart: true,
  disabled: false,
  offers: [['1', '1 op. = 1 kpl.']],
  delivery: ['Transport kurierem (dostawa na terenie Polski) - 129 zł'],
};
const html = [
  '<span class="value js-kod">33001</span>',
  '<span class="value js-dostepnosc">Produkt dostępny</span>',
  '<span class="value js-czas">do 5 dni roboczych</span>',
  '<button class="btn-koszyk" rel="dodajDoKoszyka,101,x">do koszyka</button>',
].join('');
const data = { ...raw, sinkOffer: marketSinkObservation(html, raw) };
const lm = {
  store: 'leroymerlin',
  sku: '10001',
  sourceUrl: 'https://www.leroymerlin.pl/produkty/zlewozmywak-10001.html',
  fetchedAt: '2027-01-01',
  name: 'Zlewozmywak + Bateria + Syfon',
};
const sale = {
  ...lm,
  title: '# ' + lm.name,
  article: 'Numer artykułu: 10001 10001',
  price: '## 1 949,99 PLN',
  sale: '1 949 ,99 zł Sprzedany 1 949,99 zł',
  seller: 'Sprzedawane i wysyłane przez Prima Gran',
  shipping: 'W 6 dni roboczych do domu od bezpłatnie',
  cart: 'Dodaj do koszyka',
  tapModel: 'Bateria BW6020',
  fetchedAt,
};
test('checkout recognises a single kit without relaxing the single mixer requirement', () => {
  assert.equal(marketTapObservation(html, raw), undefined);
  assert.equal(marketSinkObservation(html, { ...raw, name: 'Bateria testowa' }), undefined);
  assert.equal(marketSinkObservation(html, { ...raw, offers: [['1', '2 kpl.']] }), undefined);
  assert.equal(marketSinkObservation(html.replace('<button', '<button disabled'), raw), undefined);
  assert.equal(data.sinkOffer.fetchedAt, fetchedAt);
  const c = sinkObservation(card, data);
  assert.equal(c.unit, 'kpl.');
  assert.equal(c.value, 299);
  assert.equal(c.priorValue, 360);
  assert.equal(c.priorAt, card.fetchedAt);
  assert.equal(c.singlePLN, 129);
  assert.equal(c.regional, false);
  assert.deepEqual(sinkObservation(card, data, c), c);
});
test('changed SKU, price unit, title, size, total, age or different cart causes rejection', () => {
  for (const change of [
    { sku: '12' },
    { title: '# Zlew' },
    { price: '299,00 ZŁ / szt' },
    { total: '399,00 ZŁ' },
    { fetchedAt: '2026-12-31' },
    { article: 'Kod produktu: 922' },
  ]) {
    assert.throws(() => sinkObservation(card, { ...data, sinkOffer: { ...data.sinkOffer, ...change } }));
  }
  for (const change of [
    { details: { ...raw.details, 'Długość (mm)': '515' } },
    { details: { ...raw.details, 'Minimalna szerokość szafki (cm)': '70' } },
    { details: { ...raw.details, 'Bateria w zestawie': 'tak' } },
    { disabled: true },
    { currentTotal: '598,00' },
    { url: 'https://example.com' },
    { delivery: [] },
  ]) {
    assert.throws(() => sinkObservation(card, { ...data, ...change }));
  }
});
test('a truck in just one locality does not grant national eligibility and a second tariff is retained', () => {
  const large = 'Kurier wielkogabarytowy (dostawa na terenie Polski) - 99 zł';
  const delivery = [
    ...data.delivery,
    large,
    'na terenie miasta: Kraków, powyżej 2000 zł dostawa GRATIS! - 45 zł',
  ];
  const c = sinkObservation(card, { ...data, delivery });
  assert.equal(c.bulkyPLN, 99);
  assert.equal(c.regional, false);
  assert.throws(() => sinkObservation(card, { ...data, delivery: [...delivery, large] }));
});
test('the primary variant and named seller are required, shipping from zero remains an estimate', () => {
  const c = sinkObservation(lm, sale);
  assert.equal(c.value, 1949.99);
  assert.equal(c.fromPLN, 0);
  assert.equal(c.singlePLN, undefined);
  assert.equal(c.seller, 'Prima Gran');
  assert.equal(c.includedTap, 'Bateria BW6020');
  for (const change of [
    { sale: '499 zł Sprzedany 499 zł' },
    { article: 'Numer artykułu: 10176 10176' },
    { cart: '' },
    { seller: 'Inny' },
    { tapModel: undefined },
  ]) {
    assert.throws(() => sinkObservation(lm, { ...sale, ...change }));
  }
});
test('pickup at a selected branch cannot supply the product price or free delivery', () => {
  const b = {
    ...lm,
    store: 'bricomarche',
    sku: 'zlew',
    sourceUrl: 'https://www.bricomarche.pl/zlew',
    name: 'Zlew',
  };
  const row = { ...b, fetchedAt, title: '# Zlew', status: 'Dostępny', cart: 'Kup teraz' };
  assert.equal(sinkObservation(b, row).value, undefined);
  assert.throws(() => sinkObservation(b, { ...row, price: 'Odbiór w sklepie za 0 zł' }));
  const priced = sinkObservation(b, { ...row, price: '189 .00 zł / szt.' });
  assert.equal(priced.value, 189);
  assert.equal(priced.singlePLN, undefined);
});
test('missing marketplace seller cannot become a direct seller or an active offer', () => {
  const b = {
    ...lm,
    store: 'castorama',
    sku: '3000123456789',
    sourceUrl: 'https://www.castorama.pl/zlew/3000123456789_CAPL.prd',
    name: 'Zlew 1 szt.',
  };
  const row = { ...b, fetchedAt, title: '# ' + b.name };
  assert.equal(sinkObservation(b, row).verifySeller, true);
  assert.throws(() => sinkObservation(b, { ...row, price: '799,99 zł', cart: '[Input]Dodaj do koszyka' }));
});
