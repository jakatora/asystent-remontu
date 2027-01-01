import test from 'node:test';
import assert from 'node:assert/strict';
import { readMkBath } from './designer-mk-bath.mjs';

const day = '2027-01-01';
const sample = (name, d = {}, other = {}) => ({
  name,
  sku: '123456',
  article: '2300001',
  url: 'https://www.merkurymarket.pl/produkt/test,123456.html',
  details: {
    'Długość (cm)': '120',
    'Szerokość (cm)': '90',
    'Wysokość całkowita (cm)': '16',
    'Głębokość (cm)': '6',
    Kształt: 'prostokąt',
    ...d,
  },
  observed: '2027-01-01T10:52:30.000Z',
  price: '699,95 ZŁ / szt',
  cart: true,
  currentTotal: '699,95',
  offers: [['1', '1 szt']],
  ...other,
});
const convert = (obj, patch = {}) => readMkBath(obj, { ...obj, store: 'merkurymarket', ...patch }, day);
const tray = sample('Brodzik prostokątny 120x90x16 cm', { 'Syfon w komplecie': 'nie' });
test('Keep the outer height of a tray and do not invent a siphon or a drain size', () => {
  const t = convert(tray).tray;
  assert.equal(t.heightCm, 16);
  assert.equal(t.value, 699.95);
  assert.equal(t.siphon, false);
  assert.equal(t.outletMm, undefined);
  assert.ok(convert(sample('Brodzik 90x120x16 cm')).tray);
});
test('A discrepancy in overall height requires a user measurement even with a matching footprint', () => {
  const t = convert(sample('Brodzik test 90x120x1.5', { 'Wysokość całkowita (cm)': '3' })).tray;
  assert.equal(t.titleHeightCm, 1.5);
  assert.equal(t.heightCm, 3);
  assert.equal(convert(tray).tray.titleHeightCm, undefined);
  assert.equal(convert(sample('Brodzik 90x120x105')).tray, undefined);
});
test('Reject conflicting dimensions, stale dates, disabled pages and unrelated media', () => {
  for (const x of [
    sample('Brodzik 90x90x16 cm'),
    sample('Brodzik kwadratowy'),
    { ...tray, disabled: true },
    { ...tray, observed: '2026-12-01' },
  ])
    assert.equal(convert(x).tray, undefined);
  assert.equal(convert(tray, { sku: '123457' }).tray, undefined);
  assert.equal(
    convert({
      ...tray,
      image: 'https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/123457/a.jpg',
    }).tray.image,
    undefined
  );
});
test('A genuine but conflicting offer is only a shopping entry without dimensions', () => {
  const t = convert(sample('Brodzik 90x90x16 cm'));
  assert.equal(t.tray, undefined);
  assert.equal(t.manual.why, 'title');
  assert.equal(t.manual.value, 699.95);
  assert.equal(t.manual.widthCm, undefined);
  assert.equal(convert({ ...tray, disabled: true }).manual, undefined);
  assert.equal(convert({ ...tray, article: '' }).manual, undefined);
});
test('Only show unambiguous per-piece prices with a matching first increment', () => {
  for (const x of [
    { cart: false },
    { currentTotal: '599,95' },
    { offers: [['1', '1 kpl']] },
    { offers: [['2', '2 szt']] },
    { price: '699,95 ZŁ / m²' },
  ])
    assert.equal(convert({ ...tray, ...x }).tray.value, undefined);
});
test('Use the dimensions of the tub but do not assume the internal depth or diameter in a wrong unit', () => {
  const tub = sample('Wanna wolnostojąca 170x75x58 white', {
    'Długość (cm)': '170',
    'Szerokość (cm)': '75',
    'Wysokość całkowita (cm)': undefined,
    'Wysokość (cm)': '58',
    'Głębokość (cm)': '44,5',
    'Pojemność (l)': '250',
    'Syfon w komplecie': 'tak',
    'Średnica syfonu (cm)': '50',
  });
  const { model } = convert(tub);
  assert.deepEqual([model.widthCm, model.depthCm, model.heightCm], [170, 75, 58]);
  assert.equal(model.bath.style, 'island');
  assert.equal(model.bath.siphon, true);
  assert.equal(model.bath.capacityLitres, 250);
  assert.equal(model.bath.outletMm, undefined);
});
test('Separate enclosure, open screen, included base and unknown kit', () => {
  const d = { 'Wysokość całkowita (cm)': '190', 'Typ otwierania': 'przesuwne' };
  const screen = convert(sample('Kabina prysznicowa walk-in 120 cm', d)).model;
  assert.equal(screen.depthCm, null);
  assert.ok(screen.bath.walkIn);
  const cabin = sample('Kabina prysznicowa 120x90x190 cm', d);
  assert.equal(convert(cabin).model.bath.trayIncluded, undefined);
  assert.equal(
    convert({ ...cabin, categories: ['Kabiny prysznicowe bez brodzika'] }).model.bath.trayIncluded,
    false
  );
  assert.equal(
    convert({ ...cabin, categories: ['Kabiny prysznicowe z brodzikiem'] }).model.bath.trayIncluded,
    true
  );
  assert.equal(
    convert({
      ...cabin,
      details: { ...cabin.details, 'Kabina z brodzikiem': 'nie' },
      categories: ['Kabiny prysznicowe z brodzikiem'],
    }).model,
    undefined
  );
});
