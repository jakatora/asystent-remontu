import test from 'node:test';
import assert from 'node:assert/strict';
import { readOffer, mergeRows } from './designer-tap-offers.mjs';
import { marketTapObservation } from './designer-merkury-transport.mjs';
const hapi = {
  sku: '3790',
  sourceUrl: 'https://www.merkurymarket.pl/produkt/bateria-umywalkowa-stojaca-hapi,3790.html',
  fetchedAt: '2027-01-02',
  redirected: false,
  title: '# Bateria umywalkowa stojąca Hapi',
  article: 'Kod produktu: 1202001',
  price: '48,99 ZŁ / szt',
  total: '48,99 ZŁ',
  cart: '[Button: do koszyka]',
  status: 'Dostępność: Produkt dostępny',
  time: 'Czas realizacji: do 5 dni roboczych',
  shipping: '* Transport kurierem (dostawa na terenie Polski) - 14.99 zł',
  parcel: {
    sourceUrl: 'https://www.merkurymarket.pl/produkt/bateria-umywalkowa-stojaca-hapi,3790.html',
    sku: '3790',
    lines: ['Wysokość: 0.06 m', 'Szerokość: 0.13 m', 'Długość: 0.2 m', 'Waga: 0.37 kg', 'Ilość: 1 szt.'],
  },
};
test('builds a checked offer from the public product page in Polish local time', () => {
  const info = {
    sku: hapi.sku,
    url: hapi.sourceUrl,
    name: hapi.title.slice(2),
    price: hapi.price,
    article: '1202001',
    observed: '2027-01-01T23:11:24.000Z',
    currentTotal: '48,99',
    cart: true,
    disabled: false,
    delivery: [
      'Orlen Paczka - 8.6 zł',
      'Transport kurierem (dostawa na terenie Polski) - 14.99 zł',
      'Kurier wielkogabarytowy (dostawa na terenie Polski) - 99 zł',
    ],
    offers: [
      ['1', '1 szt'],
      ['2', '2 szt'],
    ],
  };
  const html =
    '<span class="value js-kod">1202001</span>' +
    '<span class="value dostepny js-dostepnosc">Produkt dostępny</span>' +
    '<span class="value js-czas">do 5 dni roboczych <br/>szczegóły</span>' +
    '<button class="button btn-koszyk small" rel="dodajDoKoszyka,3790,0">do koszyka</button>' +
    '<a href="#tab4">Opakowania (1)</a>' +
    '<div class="opakowanie">' +
    hapi.parcel.lines.join('<br />') +
    '</div>';
  assert.deepEqual(readOffer(marketTapObservation(html, info)), readOffer(hapi));
  assert.deepEqual(
    readOffer(marketTapObservation(html, { ...info, offers: [['1', '1 op. = 1 szt']] })),
    readOffer(hapi)
  );
  const regional = marketTapObservation(html, {
    ...info,
    delivery: [
      'InPost Paczkomat 24/7 - 12.99 zł',
      'na terenie miasta: Kraków, powyżej 2000 zł dostawa GRATIS! - 45 zł',
      'na terenie woj. małopolskiego - 99 zł',
    ],
  });
  assert.equal(readOffer(regional).state, 'regional');
  assert.equal(readOffer(regional).singlePLN, undefined);
  assert.equal(readOffer({ ...regional, shipping: hapi.shipping }), undefined);
  assert.equal(readOffer({ ...regional, emptyTransport: true }), undefined);
  assert.equal(marketTapObservation(html.replace('1202001', '1202002'), info), undefined);
  assert.equal(marketTapObservation(html.replace('3790,0', '3791,0'), info), undefined);
  assert.equal(marketTapObservation(html.replace('<button', '<button disabled'), info), undefined);
  assert.equal(
    marketTapObservation(html.replace('Opakowania (1)', 'Opakowania (2)'), info).parcel,
    undefined
  );
  for (const change of [
    { delivery: [] },
    { offers: [['2', '2 szt']] },
    { offers: [['1', '1 op.']] },
    { offers: [['1', '1 op. = 2 szt']] },
    { currentTotal: '97,98' },
    { disabled: true },
    { cart: false },
    { delivery: [info.delivery[1], info.delivery[1]] },
    { observed: 'invalid' },
  ]) {
    assert.equal(readOffer(marketTapObservation(html, { ...info, ...change })), undefined);
  }
});
test('refreshes a prior price only for a newer verified SKU, keeping package units in mm and grams', () => {
  assert.equal(readOffer(hapi).singlePLN, 14.99);
  assert.deepEqual(readOffer(hapi).carton, { mm: [60, 130, 200], grams: 370 });
  assert.equal(readOffer({ ...hapi, fetchedAt: '2027-01-01' }), undefined);
  assert.equal(readOffer({ ...hapi, article: 'Kod produktu: 1202002' }), undefined);
  assert.equal(readOffer({ ...hapi, parcel: undefined }).carton, undefined);
  const { lines } = hapi.parcel;
  for (const changed of [
    { sku: '3791' },
    { sourceUrl: 'https://example.com' },
    { lines: lines.concat(lines) },
    { lines: lines.slice(0, 4) },
    { lines: lines.map((l) => l.replace('0.37 kg', '0 kg')) },
    { lines: lines.map((l) => l.replace('1 szt.', '2 szt.')) },
    { lines: lines.map((l) => l.replace('0.2 m', '20 cm')) },
    { lines: lines.map((l) => l.replace('0.06 m', '0.0611 m')) },
    { lines: [null, ...lines.slice(1)] },
  ]) {
    assert.equal(readOffer({ ...hapi, parcel: { ...hapi.parcel, ...changed } }), undefined);
  }
});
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
test('records the last confirmed price and makes a same-day reimport idempotent', () => {
  const first = mergeRows([hapi]);
  assert.equal(first[0].priorValue, undefined);
  const increase = { ...hapi, price: '59,99 ZŁ / szt', total: '59,99 ZŁ', fetchedAt: '2027-01-03' };
  const second = mergeRows([increase], first);
  assert.equal(second[0].priorValue, 48.99);
  assert.equal(second[0].priorAt, hapi.fetchedAt);
  assert.deepEqual(mergeRows([increase], second), second);
  const third = mergeRows([{ ...hapi, fetchedAt: '2027-01-04' }], second);
  assert.equal(third[0].priorValue, 59.99);
  assert.equal(third[0].priorAt, increase.fetchedAt);
  assert.equal(mergeRows([{ ...hapi, fetchedAt: '2027-01-05' }], third)[0].priorValue, undefined);
});
test('does not convert a locker rate, empty transport table or missing lead time into a courier promise', () => {
  assert.equal(readOffer({ ...one, shipping: '* Orlen Paczka - 8.6 zł' }), undefined);
  assert.equal(readOffer({ ...one, shipping: null }), undefined);
  assert.equal(readOffer({ ...one, shipping: null, emptyTransport: true }).noTransport, true);
  assert.equal(readOffer({ ...one, time: null }), undefined);
  assert.equal(readOffer({ ...hapi, time: null }).leadDays, undefined);
  assert.equal(
    readOffer({ ...one, shipping: '* Kurier wielkogabarytowy (dostawa na terenie Polski) - 99 zł' })
      .singlePLN,
    99
  );
});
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
