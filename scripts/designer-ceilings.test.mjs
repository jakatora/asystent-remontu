import test from 'node:test';
import assert from 'node:assert/strict';
import { generate, parseShade, priceReading } from './designer-ceilings.mjs';
// source: https://www.leroymerlin.pl/produkty/farba-ceramiczna-do-scian-i-sufitow-q-cover-antracyt-h0912-gleboki-mat-10l-99381378.html
const card = {
  store: 'leroymerlin',
  sku: '99381378',
  name: 'Farba Ceramiczna Do Ścian i Sufitów Q-Cover Antracyt H0912 Głęboki Mat 10L',
  url: 'https://www.leroymerlin.pl/produkty/farba-ceramiczna-do-scian-i-sufitow-q-cover-antracyt-h0912-gleboki-mat-10l-99381378.html',
  image: 'https://media.adeo.com/mkp/9dc4165371519a0c433f1eb3709f09ad/media.png',
};
const swatches = {
  H0912: {
    hex: '#5D6165',
    url: 'https://api.quality-cover.com/storage/colors/interior_paints/grey/0912.webp',
  },
};
const lines = [
  'Numer artykułu: ' + card.sku + ' ' + card.sku,
  '# ' + card.name,
  '## 326 PLN',
  '326 zł Sprzedany 326 zł',
  'Sprzedawane i wysyłane przez 【25†Q-COVER】',
  'Pojemność (w l) | 10',
  'Zastosowanie | 2 warstwy',
  'Inna farba Sprzedany 1 zł',
];
const day = '2027-01-01';
test('exact product, seller, can size and two coats, recommendations ignored', () => {
  const parsed = parseShade(card, swatches, lines, day);
  assert.equal(parsed.hex, '#5D6165');
  assert.equal(parsed.shade, 'H0912');
  assert.equal(parsed.bath, true);
  assert.equal(parsed.coverage, 7);
  assert.deepEqual(priceReading(card, lines, 10), { value: 326, seller: 'Q-COVER' });
  assert.equal(parseShade(card, swatches, undefined, day).value, undefined);
});
test('refuses conflicting or unrelated price readings', () => {
  for (const bad of [
    lines.with(2, '## 259 PLN'),
    lines.with(3, 'Sprzedany 12 zł Sprzedany 326 zł'),
    lines.with(4, 'Sprzedawane i wysyłane przez 【25†inna firma】'),
    lines.with(0, 'Numer artykułu: 00000000'),
    lines.with(1, '# Inna farba'),
    lines.with(5, 'Pojemność (w l) | 2'),
    lines.with(6, 'Zastosowanie | 1 warstwa'),
    lines.with(3, 'Sprzedany 0 zł'),
    lines.with(3, ''),
  ])
    assert.equal(priceReading(card, bad, 10).value, undefined);
});
test('refuses incorrect URLs, unrecognised series, shades and volumes', () => {
  for (const bad of [
    { url: card.url.replace(card.sku, '99999999') },
    { image: 'https://example.com/image.jpg' },
    { name: card.name.replace('Ceramiczna', 'Fasadowa') },
    { name: card.name.replace('10L', '11L') },
    { name: card.name.replace('H0912', 'H1111') },
  ])
    assert.throws(() => parseShade({ ...card, ...bad }, swatches, lines, day));
  assert.throws(() =>
    parseShade(
      card,
      { H0912: { hex: '#000000', url: swatches.H0912.url.replace('0912', '0000') } },
      lines,
      day
    )
  );
});
test('preserves product URLs in the generated source and rejects duplicate SKUs', () => {
  const raw = { day, swatches, extra: [], cards: [card], readings: { [card.sku]: lines } };
  assert.ok(generate(raw).includes('// source: ' + card.url));
  assert.throws(() => generate({ ...raw, cards: [card, card] }));
});
