import test from 'node:test';
import assert from 'node:assert/strict';
import { castHandle, bricoHandle } from './designer-handle-stores.mjs';
import { checkedHandleBasket, reviewHandleBaskets } from './designer-handle-delivery.mjs';

const day = '2027-01-02';
const ean = '5059340482002';
const url = 'https://www.castorama.pl/uchwyt-meblowy-proba/' + ean + '_CAPL.prd';
const image = 'https://media2.castorama.pl/is/image/CastoramaPL/uchwyt-meblowy-proba~' + ean + '_02c';
const pics = { [image + '?%24MOB_PREV%24=&%24height=600&%24width=600']: true };
const name = 'Uchwyt meblowy test 257 mm czarny';
const pack = {
  store: 'castorama',
  sku: ean,
  sourceUrl: url,
  image: image + '?$MOB_PREV$',
  title: name,
  fetchedAt: day,
  seller: 'Sprzedaje i wysyła przedsiębiorca: Castorama Polska',
  price: '12 , 75 zł / opak.',
  cta: 'Dodaj do koszyka',
  spec: [
    ['Kod produktu', ean],
    ['Rodzaj opakowania', 'Opakowanie'],
    ['Liczba sztuk w opakowaniu', '2'],
    ['Odległość między punktami montażowymi', '192mm'],
    ['Minimalna grubość drzwi', '16mm'],
    ['Maksymalna grubość drzwi', '20mm'],
  ],
  product: {
    name,
    gtin13: ean,
    url,
    image: [image],
    offers: [
      {
        priceCurrency: 'PLN',
        url,
        price: '12.75',
        description: 'Home Delivery',
        availability: 'https://schema.org/InStock',
      },
    ],
  },
};
test('Castorama checks the identified two-pack, pitch and thickness against the primary product', () => {
  const c = castHandle(pack, day, pics);
  assert.deepEqual([c.pieces, c.value, c.unit, c.spacing, c.frontMm], [2, 12.75, 'opak.', [192], [16, 20]]);
  assert.equal(castHandle({ ...pack, spec: pack.spec.slice(0, 3) }, day, pics).spacing, undefined);
  assert.throws(() => castHandle(pack, day, {}));
});
test('Castorama never converts a multi-pack with a per-piece label or accepts a variant photo or another offer', () => {
  for (const patch of [
    { price: '12 , 75 zł / szt.' },
    { price: '12 , 00 zł / opak.' },
    { seller: 'Partner' },
    { cta: null },
    { image: image.replace(ean, '5908211484761') },
    { product: { ...pack.product, url: url.replace(ean, '5908211484761') } },
    { spec: [...pack.spec, pack.spec[1]] },
    { spec: pack.spec.with(2, ['Liczba sztuk w opakowaniu', '1']) },
  ])
    assert.throws(() => castHandle({ ...pack, ...patch }, day, pics));
});
const sku = 'uchwyt-meblowy-u-d-u3756-128-czarny';
const title = 'Uchwyt meblowy U D-U3756-128 czarny';
const piece = {
  store: 'bricomarche',
  sku,
  name: title,
  sourceUrl: 'https://www.bricomarche.pl/' + sku,
  image:
    'https://api.bricomarche.pl/api/images/gallery_545_400/thumbnails/images/11/1142497/' +
    sku +
    '-667209.jpg',
  fetchedAt: day,
  seen: 'today',
  fields: [
    '# ' + title,
    '10 .79 zł / szt.',
    'Kup teraz',
    'Zamówienie online',
    'Dostępny',
    'W sklepie',
    'Odbiór w sklepie lub Bricomacie za 0 zł',
  ],
  price: ['10 .79 zł / szt.'],
  spec: [
    ['EAN', '5908211484761'],
    ['Typ', 'uchwyt meblowy'],
  ],
};
test('Bricomarché requires a retail unit and EAN and never infers spacing or free freight from the title or pickup', () => {
  const p = bricoHandle(piece, day);
  assert.equal(p.value, 10.79);
  assert.equal(p.article, '5908211484761');
  assert.equal(p.spacing, undefined);
  assert.equal(p.singlePLN, undefined);
  for (const patch of [
    { seen: 'yesterday' },
    { price: ['10 .79 zł / szt.', '9 .99 zł / szt.'] },
    { fields: piece.fields.filter((_, i) => i !== 1) },
    { image: piece.image.replace('128', '064') },
    { spec: piece.spec.with(0, ['EAN', '5908211484762']) },
  ])
    assert.throws(() => bricoHandle({ ...piece, ...patch }, day));
});
const c = {
  store: 'merkurymarket',
  currency: 'PLN',
  sku: '42',
  name: 'Uchwyt czarny',
  value: 2.99,
  unit: 'szt.',
  hardware: true,
  sourceUrl: 'https://www.merkurymarket.pl/produkt/uchwyt-czarny,42.html',
  fetchedAt: day,
};
const lookup = new Map([['42', c]]);
const courier = 'Transport kurierem (dostawa na terenie Polski) - 14.99 zł';
const sample = {
  store: c.store,
  sourceUrl: 'https://www.merkurymarket.pl/koszyk/',
  currency: 'PLN',
  fetchedAt: day,
  items: [['42', 9]],
  chosen: courier,
  lines: [
    'UCHWYT CZARNY\t2,99zł',
    '1 SZT',
    '2 SZT',
    '9 SZT',
    '26,91zł',
    'Sposób płatności',
    'Sposób transportu',
    courier,
    'Razem do zapłaty (z VAT): 41,90zł',
  ],
};
test('The gross basket must cover the selected units and delivery, independent of quantity selector options', () => {
  const o = checkedHandleBasket(sample, lookup);
  assert.deepEqual(o.products, [{ sku: '42', quantity: 9, unitPLN: 2.99 }]);
  assert.equal(o.value, 14.99);
  assert.equal(o.totalPLN, 41.9);
  for (const patch of [
    { items: [['42', 2]] },
    { lines: sample.lines.with(0, 'UCHWYT INNY\t2,99zł') },
    { lines: sample.lines.with(4, '25,91zł') },
    { lines: sample.lines.with(8, 'Razem do zapłaty (z VAT): 26,91zł') },
    { chosen: 'Kurier wielkogabarytowy (dostawa na terenie Polski) - 99 zł' },
  ])
    assert.throws(() => checkedHandleBasket({ ...sample, ...patch }, lookup));
});
test('No duplicated, missing, stale or unrelated retail checkouts are imported', () => {
  const [o] = reviewHandleBaskets([sample], lookup);
  assert.throws(() => reviewHandleBaskets([sample, sample], lookup));
  assert.throws(() => reviewHandleBaskets([sample], lookup, [{ ...o, fetchedAt: '2027-01-05' }]));
  assert.throws(() =>
    reviewHandleBaskets([sample], lookup, [{ ...o, products: [{ sku: '41', quantity: 9, unitPLN: 2.99 }] }])
  );
  for (const patch of [
    { hardware: false },
    { fetchedAt: '2027-01-01' },
    { sourceUrl: c.sourceUrl.replace('42', '41') },
  ])
    assert.throws(() => checkedHandleBasket(sample, new Map([['42', { ...c, ...patch }]])));
});
