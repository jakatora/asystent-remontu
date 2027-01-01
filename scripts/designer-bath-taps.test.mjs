import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readBathTap } from './designer-bath-taps.mjs';

const day = '2027-01-01';
const tap = {
  store: 'castorama',
  sku: '0000000000000',
  url: 'https://www.castorama.pl/test-000/0000000000000_CAPL.prd',
  name: 'Bateria umywalkowa czarna',
  seller: 'Castorama Polska',
  date: day,
  priceLines: ['298,99 zł / szt.'],
  fields: {
    'Kod produktu': '0000000000000',
    'Typ montażu': 'Montaż górny',
    'Zasięg wylewki': '13,5 cm',
    'Wysokość produktu': '181mm',
  },
};
function read(changes = {}, row = tap, photos = {}) {
  return readBathTap({ ...tap, ...changes }, row, photos, day);
}
test('measurements in mm are distinct from height below the spout', () => {
  const p = read();
  assert.equal(p.reachMm, 135);
  assert.equal(p.heightMm, 181);
  assert.equal(p.spoutMm, undefined);
  assert.equal(p.mount, 'deck');
  assert.equal(p.value, 298.99);
  for (const bad of ['202 mm', '123', '1,5 cm', '180mm – 200 mm'])
    assert.equal(read({ fields: { ...tap.fields, 'Wysokość wylewki': bad } }).spoutMm, undefined);
  assert.equal(read({ fields: { ...tap.fields, 'Wysokość wylewki': '133 mm' } }).spoutMm, 133);
});
test('only current unambiguous single-item prices from the shop are accepted', () => {
  for (const change of [
    { seller: 'Partner' },
    { date: '2027-01-02' },
    { date: '2026-12-24' },
    { date: '2026-12-32' },
    { priceLines: ['298 zł / kpl.'] },
    { priceLines: ['298 zł/szt', '300 zł/szt'] },
    { priceLines: ['0 zł/szt'] },
  ])
    assert.equal(read(change).value, undefined);
  assert.equal(read({ date: '2026-12-25' }).value, 298.99);
});
test('cross-checked shop, code, target and location', () => {
  for (const change of [
    { store: 'leroymerlin' },
    { url: tap.url + '?x=3' },
    { sku: '09' },
    { fields: { 'Kod produktu': '123' } },
    { withdrawn: true },
    { local: true },
    { name: 'Bateria wannowa' },
    { fields: { ...tap.fields, 'Typ produktu': 'Bateria prysznicowa' } },
  ])
    assert.equal(read(change), undefined);
  const partner = {
    ...tap,
    store: 'leroymerlin',
    sku: '10101010',
    article: '10101010',
    url: 'https://www.leroymerlin.pl/produkty/test-10101010.html',
    seller: 'Partner',
  };
  assert.equal(read(partner, partner), undefined);
});
test('wall tap avoids spout-height assumption, contradictory descriptions require user choice', () => {
  const fields = { ...tap.fields, 'Typ montażu': 'ścienny', 'Wysokość wylewki': '126mm' };
  assert.equal(read({ fields }).mount, 'wall');
  assert.equal(read({ fields }).spoutMm, undefined);
  assert.equal(read({ fields, name: tap.name + ' stojąca' }).mount, undefined);
});
test('photos require matching product and validated host', () => {
  const image = 'https://media2.castorama.pl/test~0000000000000_01.jpg';
  assert.equal(read({ image }).image, undefined);
  assert.equal(read({ image }, tap, { [tap.sku]: image }).image, image);
  for (const alt of [
    image.replace('media2.castorama.pl', 'media2.castorama.pl.example.org'),
    image.replace('~0', '~3'),
  ])
    assert.equal(read({ image: alt }, tap, { [tap.sku]: alt }).image, undefined);
});
test('Brico requires EAN and availability, Merkury requires its own article number', () => {
  const br = {
    ...tap,
    store: 'bricomarche',
    sku: 'test',
    url: 'https://www.bricomarche.pl/test',
    fields: { EAN: '123' },
  };
  assert.equal(read(br, br), undefined);
  br.fields.EAN = '0000000000000';
  assert.equal(read(br, br).value, undefined);
  assert.equal(read({ ...br, available: true }, br).value, 298.99);
  const mk = {
    ...tap,
    store: 'merkurymarket',
    sku: '13579',
    url: 'https://www.merkurymarket.pl/produkt/test,13579.html',
  };
  assert.equal(read(mk, mk), undefined);
  assert.equal(read({ ...mk, article: '1357924' }, mk).article, '1357924');
});
