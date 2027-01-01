import test from 'node:test';
import assert from 'node:assert/strict';
import { generate, readOffer } from './designer-murals.mjs';
// source: https://www.leroymerlin.pl/produkty/fototapeta-las-zielony-400-x-250-cm-sanders-sanders-87899680.html
const date = '2027-01-01';
const p = {
  store: 'leroymerlin',
  sku: '87899680',
  name: 'Fototapeta las zielony - 400 x 250 cm - SANDERS & SANDERS',
  url: 'https://www.leroymerlin.pl/produkty/fototapeta-las-zielony-400-x-250-cm-sanders-sanders-87899680.html',
  image: 'https://media.adeo.com/mkp/8035d1941730b6f8ae155512e3a87048/media.jpg',
  age: 'today',
};
p.info = [
  'Numer artykułu: ' + p.sku,
  '# ' + p.name,
  '## 1 138,08 PLN',
  '1 138 ,08 zł Sprzedany 1 138,08 zł',
  'Dodaj do koszyka',
  'Sprzedawane i wysyłane przez 【25†Tapetyexpo】',
  'Ta fototapeta składa się z 8 paneli o szerokości 50 cm.',
  'Tabela cech produktu',
  'Typ produktu  | Fototapeta',
  'Szerokość całkowita (w cm)  | 400',
  'Wysokość całkowita (w cm)  | 250',
  'Ilość paneli  | 4',
].join('\n');
const read = (patch = {}) => readOffer({ ...p, ...patch }, date);
const replacing = (old, next) => read({ info: p.info.replace(old, next) });
test('takes unit price and dimensions but flags conflicting strip counts', () => {
  const a = read();
  assert.equal(a.seller, 'Tapetyexpo');
  assert.equal(a.currency, 'PLN');
  assert.equal(a.value, 1138.08);
  assert.equal(a.panels, undefined);
  assert.equal(a.checkPanels, true);
  assert.equal(replacing('paneli  | 4', 'paneli  | 8').panels, 8);
});
test('identifies article, image, primary title, seller and dimensions together', () => {
  for (const patch of [
    { sku: '88888888' },
    { store: 'castorama' },
    { name: 'Fototapeta' },
    { url: p.url + '?ref=x' },
    { image: 'https://example.com/image.jpg' },
  ])
    assert.equal(read(patch), undefined);
  assert.equal(replacing(' | 400', ' | 425'), undefined);
  assert.equal(replacing(' | 250', ' | 0'), undefined);
  assert.equal(replacing('Sprzedawane', 'Inne'), undefined);
  assert.throws(() => generate([p, p], date), /Duplicate/);
});
test('declines old quotes, mixed units, mismatched totals and secondary widgets', () => {
  assert.equal(read({ age: '2 months ago' }).value, undefined);
  assert.equal(replacing('Sprzedany 1 138,08', 'Sprzedany 1 135,08').value, undefined);
  assert.equal(replacing('zł Sprzedany', 'zł / m² Sprzedany').value, undefined);
  assert.equal(replacing('Dodaj do koszyka', '').value, undefined);
  assert.equal(read({ info: p.info.split('Tabela')[0] + '## Klienci\n' + p.info }), undefined);
});
test('only accepts a matching merchant gallery asset for the automatic preview', () => {
  const patternUrl = 'https://media.adeo.com/mkp/7058e570973557255d20b0c3443f3e81/media.jpg';
  assert.equal(read({ patternUrl }).pattern, undefined);
  assert.equal(read({ patternUrl, gallery: [patternUrl] }).image, patternUrl);
  assert.equal(read({ patternUrl: p.image }).pattern, true);
  assert.equal(
    read({ patternUrl: 'javascript:void(0)', gallery: ['javascript:void(0)'] }).pattern,
    undefined
  );
});
test('only uses a roll with explicit zero repeat and matched width and length', () => {
  const name = 'Tapeta jednokolorowy kremowy - 53 cm x 10.05 m - LIVINGWALLS';
  // source: https://www.leroymerlin.pl/produkty/tapeta-jednokolorowy-kremowy-53-cm-x-10-05-m-livingwalls-82544845.html
  const roll = {
    name,
    sku: '82544845',
    url: 'https://www.leroymerlin.pl/produkty/tapeta-jednokolorowy-kremowy-53-cm-x-10-05-m-livingwalls-82544845.html',
    image: 'https://media.adeo.com/mkp/49bd89bdccbaf467a587371d8ad6abe2/media.jpg',
  };
  const info = [
    'Numer artykułu: ' + roll.sku,
    '# ' + name,
    'Sprzedawane i wysyłane przez 【25†Tapetyexpo】',
    'Tabela cech produktu',
    'Typ produktu  | Tapeta',
    'Długość rolki (w m)  | 10.05',
    'Szerokość rolki (w cm)  | 53',
    'Pasowanie wzoru (w cm)  | 0',
  ].join('\n');
  assert.equal(read({ ...roll, info }).widthM, 0.53);
  assert.equal(read({ ...roll, info: info.replace(' | 0', ' | 64') }), undefined);
  assert.equal(read({ ...roll, info: info.replace(' | 53', ' | 56') }), undefined);
  assert.equal(read({ ...roll, info: info.split('Pasowanie')[0] }), undefined);
});
