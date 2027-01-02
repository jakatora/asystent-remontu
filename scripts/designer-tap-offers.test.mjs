import test from 'node:test';
import assert from 'node:assert/strict';
import { readOffer, mergeRows } from './designer-tap-offers.mjs';
const one = {
  sku: '67963',
  sourceUrl: 'https://www.merkurymarket.pl/produkt/bateria-umywalkowa-stojaca-sazava-sa015-0,67963.html',
  fetchedAt: '2027-01-02',
  redirected: false,
  title: '# Bateria umywalkowa stojąca Sazava SA015.0',
  article: 'Kod produktu: 1204606',
  price: '129,00 ZŁ / szt',
  total: '129,00 ZŁ',
  cart: '[Button: do koszyka]',
  status: 'Dostępność: Produkt na zamówienie',
  time: 'Czas realizacji: do 10 dni roboczych',
  shipping: '* Transport kurierem (dostawa na terenie Polski) - 14.99 zł',
};
const box = {
  sku: '131161',
  sourceUrl: 'https://www.merkurymarket.pl/produkt/bateria-natryskowa-scienna-retro-czarna,131161.html',
  fetchedAt: '2027-01-02',
  redirected: false,
  title: '# Bateria natryskowa ścienna Retro czarna',
  article: 'Kod produktu: 1200356',
  price: '249,90 ZŁ / szt Cena jednostkowa: 2998,80 zł / op.',
  total: '2998,80 ZŁ',
  cart: '[Button: do koszyka]',
  status: 'Dostępność: Produkt na zamówienie',
  time: 'Czas realizacji: do 7 dni roboczych',
  shipping: '* Transport kurierem (dostawa na terenie Polski) - 119 zł',
};
const stock = {
  sku: '207230',
  sourceUrl:
    'https://www.merkurymarket.pl/produkt/bateria-umywalkowa-rea-ontario-zlota-szczotkowana,207230.html',
  fetchedAt: '2027-01-02',
  redirected: false,
  title: '# Bateria umywalkowa Rea Ontario złota szczotkowana',
  article: 'Kod produktu: 1207678',
  price: '179,00 ZŁ / szt',
  status: 'Dostępność: chwilowo niedostępny',
};
const lm = {
  sku: '82767549',
  sourceUrl: 'https://www.leroymerlin.pl/produkty/bateria-umywalkowa-avangarda-invena-82767549.html',
  fetchedAt: '2027-01-02',
  redirected: false,
  title: '# Bateria umywalkowa Avangarda Invena',
  article: 'Numer artykułu: 82767549 82767549',
  price: '## 329 PLN',
  unit: '329 zł / szt. Sprzedany 329 zł za szt.',
  cart: 'Dodaj do koszyka',
  seller: 'LEROY MERLIN',
  shipping: 'W 12 dni roboczych do domu od 8,99 zł',
};
const partner = {
  sku: '87897457',
  sourceUrl: 'https://www.leroymerlin.pl/produkty/bateria-umywalkowa-chrom-saga-3904f-oras-87897457.html',
  fetchedAt: '2027-01-02',
  redirected: false,
  title: '# Bateria umywalkowa chrom Saga 3904F Oras',
  article: 'Numer artykułu: 87897457 87897457',
  price: '## 491,66 PLN',
  unit: '491 ,66 zł Sprzedany 491,66 zł',
  cart: 'Dodaj do koszyka',
  seller: 'Hydrotermo',
  shipping: 'W 2 dni robocze do domu od 17,99 zł',
};
test('checks identity, unit, quantity and the actual single-item courier fee', () => {
  const r = readOffer(one);
  assert.equal(r.value, 129);
  assert.equal(r.singlePLN, 14.99);
  assert.equal(r.leadDays, 10);
  assert.equal(r.onRequest, true);
  for (const changed of [
    { article: stock.article },
    { sku: stock.sku },
    { title: box.title },
    { sourceUrl: stock.sourceUrl },
    { redirected: true },
    { fetchedAt: '2027-02-31' },
    { price: '129,00 ZŁ / kpl' },
    { total: '258,00 ZŁ' },
    { cart: undefined },
    { shipping: '* Transport kurierem (dostawa na terenie Polski) - 0 zł' },
    { time: '' },
  ]) {
    assert.equal(readOffer({ ...one, ...changed }), undefined);
  }
});
test('retains the packing restriction and blocks a national quote without stock', () => {
  const pkg = readOffer(box);
  assert.equal(pkg.pieces, 12);
  assert.equal(pkg.referencePLN, 2998.8);
  assert.equal(pkg.value, undefined);
  assert.equal(pkg.singlePLN, undefined);
  assert.equal(readOffer({ ...box, total: '249,90 ZŁ' }), undefined);
  assert.equal(readOffer(stock).state, 'verify');
  assert.equal(readOffer(stock).singlePLN, undefined);
  assert.equal(readOffer({ ...stock, cart: one.cart }), undefined);
});
test('rejects variant and seller mismatches and separates starting rates', () => {
  assert.equal(readOffer(lm).fromPLN, 8.99);
  assert.equal(readOffer(lm).value, 329);
  assert.equal(readOffer(lm).singlePLN, undefined);
  assert.equal(readOffer({ ...lm, price: '## 299 PLN' }), undefined);
  assert.equal(readOffer({ ...lm, seller: 'Hydrotermo' }), undefined);
  assert.equal(readOffer({ ...lm, shipping: 'W 3 dni robocze do punktu odbioru od 9,99 zł' }), undefined);
  assert.equal(readOffer(partner).value, undefined);
  assert.equal(readOffer(partner).referencePLN, 491.66);
  assert.equal(readOffer(partner).seller, 'Hydrotermo');
  assert.equal(readOffer(partner).fromPLN, 17.99);
  assert.equal(readOffer({ ...partner, seller: lm.seller }), undefined);
});
test('imports atomically and refuses duplicate, obsolete or invalid rows', () => {
  const previous = mergeRows([one, lm, stock]);
  assert.equal(mergeRows([lm, partner], previous).length, 4);
  assert.throws(() => mergeRows([lm, lm]));
  assert.throws(() => mergeRows([{ ...lm, fetchedAt: '2027-01-01' }], previous));
  assert.throws(() => mergeRows([{ ...one, total: '' }, lm]));
});
