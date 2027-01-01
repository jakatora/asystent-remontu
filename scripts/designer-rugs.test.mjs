import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkOffers, otherOffer } from './designer-rugs.mjs';
import { pageUrl, readRugPage } from './designer-rug-pages.mjs';
const date = '2027-01-01';
const p = {
  store: 'merkurymarket',
  url: 'https://www.merkurymarket.pl/produkt/dywan-model,1234.html',
  sku: '1234',
  name: 'Dywan Model 1,6/2,3',
};
const html =
  '<div class="jq-produkt sklep-produkt slider-images " data-compare-offer="1234">' +
  '<a class="title jq-title" href="' +
  p.url +
  '" title="' +
  p.name +
  '">' +
  p.name +
  '</a>' +
  '<span class="price jq-price red">179,00 zł / szt.</span><button rel="dodajDoKoszyka,1234,1" data-link="' +
  p.url +
  '"></button>' +
  '<a href="' +
  p.url +
  '" class="rozmiary_info_link">1,60/2,30 m - 179,00 zł / szt.</a>' +
  '<a href="' +
  p.url.replace('1234', '1235') +
  '" class="rozmiary_info_link">0,80/1,30 m - 59,00 zł / szt.</a></div>';
const mk = (raw) => mkOffers([p], [{ page: 1, date, source: pageUrl(1), ...readRugPage(raw) }]);
test('uses the size and current price for this exact offer only', () => {
  assert.equal(mk(html).length, 1);
  const [offer] = mk(html);
  assert.equal(offer.value, 179);
  assert.equal(offer.widthCm, 160);
  assert.equal(offer.depthCm, 230);
  assert.equal(offer.rug.suggested, undefined);
  assert.equal(mk(html.replace('dodajDoKoszyka,1234', 'dodajDoKoszyka,1235')).length, 0);
  assert.equal(mk(html.replace('data-compare-offer="1234"', '')).length, 0);
});
test('withholds ambiguous prices and conflicting measurements', () => {
  assert.equal(mk(html.replace('179,00', '199,00'))[0].value, undefined);
  assert.equal(mk(html.replace('1,60/2,30', '0,90/1,10'))[0].widthCm, null);
  assert.equal(mk(html.replace('1,60/2,30', 'nieznany'))[0].rug.suggested, true);
  assert.equal(mk(html.replace('179,00 zł / szt.', '179,00 zł / m2'))[0].value, undefined);
});
const ca = {
  store: 'castorama',
  sku: '1123456789012',
  age: 'today',
  info: [
    '# Dywan Model 120 x 170 cm',
    'Sprzedaje i wysyła przedsiębiorca: Castorama Polska',
    'Oryginalna cena 298 zł~~298 zł~~ -10%268 zł / szt.',
    'Dodaj do koszyka',
    'Typ produktu | Dywan',
    'Szerokość (cm) | 120cm',
    'Długość (cm) | 170cm',
    'Wysokość runa | 12mm',
    'Grubość (cm) | 1.5cm',
    'Kod produktu | 1123456789012',
  ].join('\n'),
};
test('distinguishes promotion, pile height, and inconsistent overall thickness', () => {
  const r = otherOffer(ca, date);
  assert.equal(r.value, 268);
  assert.equal(r.heightCm, 1.5);
  assert.equal(r.rug.pileMm, 12);
  assert.equal(otherOffer({ ...ca, info: ca.info.replace('1.5cm', '0.3cm') }, date).heightCm, null);
  assert.equal(otherOffer({ ...ca, info: ca.info.replaceAll(' | ', ' ') }, date).widthCm, 120);
});
test('rejects mismatched identifiers, retired offers, and stale prices', () => {
  assert.equal(otherOffer({ ...ca, sku: '123' }, date), undefined);
  assert.equal(otherOffer({ ...ca, info: ca.info + '\nWycofany z oferty' }, date), 'retired');
  assert.equal(otherOffer({ ...ca, age: '8 days ago' }, date).value, undefined);
  assert.equal(otherOffer({ ...ca, age: 'yesterday' }, date).fetchedAt, '2026-12-31');
});
test('LM does not leak another variant price or a reseller offer', () => {
  const lm = {
    store: 'leroymerlin',
    sku: '12345678',
    age: 'today',
    info: [
      'Numer artykułu: 12345678 12345678',
      '# Dywan 80x140 cm',
      '99 zł / szt. Sprzedany 99 zł za szt.',
      '## Warianty',
      '89 zł / szt. Sprzedany 89 zł za szt.',
      'Sprzedawane i wysyłane przez LEROY MERLIN',
      'Tabela cech produktu',
      'Typ produktu | Dywan',
      'Długość (w cm) | 140',
      'Szerokość (w cm) | 80',
    ].join('\n'),
  };
  assert.equal(otherOffer(lm, date).value, 99);
  assert.equal(otherOffer({ ...lm, info: lm.info.replace('LEROY MERLIN', 'Partner') }, date), undefined);
  assert.equal(
    otherOffer({ ...lm, info: lm.info.replace('Sprzedany 99', 'Sprzedany 88') }, date).value,
    undefined
  );
});
test('Brico pickup cost is never a product price', () => {
  const br = {
    store: 'bricomarche',
    sku: 'dywan-niebieski',
    name: 'Dywan Niebieski',
    age: 'today',
    info: [
      '# Dywan Niebieski',
      'Zamówienie online',
      'Dostępny',
      'Odbiór za 0 zł',
      '* EAN',
      '1123456789012',
      '* Długość włosia',
      '15 mm',
      '* Wymiary produktu',
      '80 x 120 cm',
    ].join('\n'),
  };
  const r = otherOffer(br, date);
  assert.equal(r.value, undefined);
  assert.equal(r.heightCm, null);
  assert.equal(r.rug.pileMm, 15);
  assert.equal(r.widthCm, 80);
});
