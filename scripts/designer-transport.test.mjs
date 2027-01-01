import test from 'node:test';
import assert from 'node:assert/strict';
import { transport, readCastorama, compareBedPrices } from './designer-bedroom.mjs';
const day = '2027-01-01';
// source: https://www.merkurymarket.pl/produkt/lozko-tao-tao-160-jodelka-scandi,237969.html
const bed = {
  sku: '237969',
  store: 'merkurymarket',
  sourceUrl: 'https://www.merkurymarket.pl/produkt/lozko-tao-tao-160-jodelka-scandi,237969.html',
  name: 'Łóżko Tao Tao 160 Jodełka Scandi',
  currency: 'PLN',
  value: 2299,
  article: '7357068',
  fetchedAt: day,
};
const row = {
  ...bed,
  url: bed.sourceUrl,
  observed: day + 'T12:15:00Z',
  price: '2299,00 ZŁ / szt',
  currentTotal: '2299,00',
  offers: [['1', '1 szt']],
  cart: true,
  delivery: ['Kurier wielkogabarytowy (dostawa na terenie Polski) - 99 zł'],
};
test('attaches only a per-piece bulky fee checked for the exact offer', () => {
  assert.deepEqual(transport(row, bed), { bulkyPLN: 99 });
  for (const change of [
    { sku: '0' },
    { name: 'inne' },
    { disabled: true },
    { cart: false },
    { currentTotal: '0' },
    { article: '0' },
    { url: 'http://localhost' },
    { offers: [['1', '1 op. = 2 szt']] },
    { observed: '2026-01-01T10:00:00Z' },
  ])
    assert.deepEqual(transport({ ...row, ...change }, bed), {});
  for (const delivery of [
    ['Transport kurierem (dostawa na terenie Polski) - 119 zł'],
    [...row.delivery, ...row.delivery],
    [row.delivery[0].replace('99 zł', '0 zł')],
  ])
    assert.deepEqual(transport({ ...row, delivery }, bed), {});
});
test('retains the preceding reading on an identical re-import and separates sellers', () => {
  const cheap = { ...bed, value: 1999 };
  const [result] = compareBedPrices([cheap], [bed]);
  assert.equal(result.priorValue, 2299);
  assert.deepEqual(compareBedPrices([cheap], [result]), [result]);
  assert.equal(compareBedPrices([bed], [result])[0].priorValue, 1999);
  assert.deepEqual(compareBedPrices([cheap], [{ ...bed, seller: 'other' }]), [cheap]);
});
// source: https://www.castorama.pl/departments/materac-piankowy-tebe-max-160x200-pianka-poliuretanowa-t25-i-profilowana-pianka-1-szt-/5903631115776_CAPL.prd
const card = {
  sourceUrl:
    'https://www.castorama.pl/departments/materac-piankowy-tebe-max-160x200-pianka-poliuretanowa-t25-i-profilowana-pianka-1-szt-/5903631115776_CAPL.prd',
  image:
    'https://media2.castorama.pl/is/image/CastoramaPL/materac-piankowy-tebe-max-160x200-pianka-poliuretanowa-t25-i-profilowana-pianka-1-szt-~5903631115776_01c_MP',
  lines: [
    'darmowa dostawa',
    '# Materac piankowy TEBE MAX 160x200 pianka poliuretanowa T25 i profilowana pianka 1 szt.',
    'Sprzedaje i wysyła przedsiębiorca: 【727†Spijzdrowo】',
    '479 zł',
    '[Input]Dodaj do koszyka',
    'Typ produktu | Materac',
    'Liczba sztuk w opakowaniu | 1',
    'Długość produktu | 2000mm',
    'Grubość materaca | 16cm',
    'Szerokość produktu | 1600mm',
    'Kod produktu | 5903631115776',
  ],
};
test('reads exact dimensions and delivery, refusing the wrong card or a generic promotion', () => {
  assert.equal(readCastorama(card, day)?.value, 479);
  assert.equal(readCastorama(card, day)?.widthCm, 160);
  assert.equal(readCastorama(card, day)?.freeShipping, true);
  const replace = (a, b) => readCastorama({ ...card, lines: card.lines.map((l) => l.replace(a, b)) }, day);
  assert.equal(replace('1600mm', '160mm').kind, 'manual');
  assert.equal(replace('16cm', '160cm').kind, 'manual');
  assert.equal(replace('darmowa dostawa', 'darmowa dostawa od 800 zł').freeShipping, undefined);
  assert.equal(replace('5903631115776', '12345'), undefined);
  assert.equal(readCastorama({ ...card, image: 'https://example.org/' }, day), undefined);
});
