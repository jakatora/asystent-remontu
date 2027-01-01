import test from 'node:test';
import assert from 'node:assert/strict';
import { readBath } from './designer-bath.mjs';

const day = '2027-01-01',
  sku = '0000000000000';
const sample = (name = 'Kabina prysznicowa kwadratowa 90 x 90 x 195 cm', fields = {}, more = {}) => ({
  store: 'castorama',
  sku,
  url: 'https://www.castorama.pl/test-000/' + sku + '_CAPL.prd',
  seller: 'Castorama Polska',
  date: day,
  priceLines: ['798 zł / szt.'],
  name,
  fields: {
    'Kod produktu': sku,
    'Szerokość produktu': '900mm',
    'Głębokość produktu': '900mm',
    'Wysokość produktu': '1950mm',
    ...fields,
  },
  ...more,
});
test('Reject an unrelated product, invalid revision, withdrawal and conflicting kit metadata', () => {
  for (const t of [
    sample(undefined, { 'Kod produktu': '1234567890123' }),
    sample(undefined, {}, { url: 'https://www.castorama.pl/test/0000000000001_CAPL.prd' }),
    sample(undefined, {}, { withdrawn: true }),
    sample('Kabina z brodzikiem', { 'Brodzik w komplecie': 'nie' }),
    sample(undefined, { 'Wysokość produktu': '195mm' }),
  ]) {
    assert.equal(readBath(t, day), undefined);
  }
  assert.equal(readBath(sample(), '2027-02-31'), undefined);
});
test('Reject a kit when the title and checkbox agree but the product type contradicts them', () => {
  const product = sample('Kabina półokrągła niski brodzik', {
    'Typ produktu': 'Kabina prysznicowa bez brodzika',
    'Brodzik prysznicowy w zestawie': 'Tak',
  });
  assert.equal(readBath(product, day), undefined);
});
test('Only show a verified seller, date, photo and per-piece price', () => {
  const image = 'https://media2.castorama.pl/is/image/CastoramaPL/test~' + sku + '_01';
  const good = sample(undefined, { 'Brodzik w komplecie': 'Nie' }, { image });
  const { model } = readBath(good, day, image);
  assert.equal(model.value, 798);
  assert.equal(model.image, image);
  assert.equal(model.bath.trayIncluded, false);
  for (const changes of [
    { seller: 'Inny sprzedawca' },
    { priceLines: ['750 zł / m²'] },
    { priceLines: ['500 zł / szt.', '520 zł / szt.'] },
    { date: '2027-01-02' },
    { date: '2026-12-24' },
  ]) {
    const { model } = readBath({ ...good, ...changes }, day, image + '1');
    assert.equal(model.value, undefined);
    assert.equal(model.image, undefined);
  }
});
test('Do not infer a walk-in footprint from glass dimensions', () => {
  const { model } = readBath(sample('Kabina prysznicowa walk-in 90 cm'), day);
  assert.equal(model.bath.walkIn, true);
  assert.equal(model.widthCm, 90);
  assert.equal(model.depthCm, null);
  assert.equal(model.heightCm, 195);
  const { model: kit } = readBath(
    sample('Kabina półokrągła z brodzikiem', { 'Wysokość brodzika': '15cm' }),
    day
  );
  assert.equal(kit.bath.trayIncluded, true);
  assert.equal(kit.bath.trayHeightCm, 15);
  assert.equal(kit.bath.shape, 'round');
});
test('Use bathtub length and width instead of inner depth for the footprint', () => {
  const { model } = readBath(
    sample('Wanna prostokątna 170 x 70 cm', {
      'Wysokość produktu': '50,5 cm',
      'Szerokość produktu': '700mm',
      'Długość produktu': '170 cm',
      'Głębokość produktu': '36 cm',
    }),
    day
  );
  assert.deepEqual([model.widthCm, model.depthCm, model.heightCm], [170, 70, 50.5]);
});
test('Screen trays for a matching shape, height and dimensions in either orientation', () => {
  const tray = (name, changes = {}) =>
    readBath(
      sample(name, {
        'Długość produktu': '1200mm',
        'Wysokość produktu': '150 mm',
        'Średnica odpływu': '9 cm',
        ...changes,
      }),
      day
    );
  assert.equal(tray('Brodzik prostokątny 90 x 120 x 15 cm').tray.outletMm, 90);
  assert.equal(tray('Brodzik prostokątny 120 x 80 cm'), undefined);
  assert.equal(tray('Brodzik prostokątny 90 x 120 x 20 cm'), undefined);
  assert.equal(tray('Brodzik kwadratowy'), undefined);
  assert.equal(tray('Brodzik prostokątny', { 'Wysokość produktu': undefined }), undefined);
});
test('Check the Brico item path, EAN and online price separately', () => {
  const t = sample(
    undefined,
    { EAN: sku },
    {
      store: 'bricomarche',
      sku: 'testowy',
      url: 'https://www.bricomarche.pl/testowy',
      available: true,
      priceLines: ['1 250,95 zł / szt.'],
    }
  );
  assert.equal(readBath(t, day).model.value, 1250.95);
  assert.equal(readBath({ ...t, available: false }, day).model.value, undefined);
  assert.equal(readBath({ ...t, sku: 'inna' }, day), undefined);
  assert.equal(readBath({ ...t, fields: { ...t.fields, EAN: '' } }, day), undefined);
});
