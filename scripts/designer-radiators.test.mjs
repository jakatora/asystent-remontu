import test from 'node:test';
import assert from 'node:assert/strict';
import { readRadiator } from './designer-radiators.mjs';
const day = '2027-01-01';
// source: https://www.merkurymarket.pl/produkt/grzejnik-stalowy-v33-600x1800-mm,162916.html
const mk = {
  store: 'merkurymarket',
  sku: '162916',
  url: 'https://www.merkurymarket.pl/produkt/grzejnik-stalowy-v33-600x1800-mm,162916.html',
  image:
    'https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/162916/grzejnik_stalowy_600x1800_mm_v1,a4p0v5ebqFTw4Yiqmplna7JqjHV9lZal-jpg.webp',
  name: 'Grzejnik stalowy V33 600x1800 mm',
};
// source: https://www.castorama.pl/grzejnik-dekoracyjny-goodhome-kensal-180-x-36-cm-antracyt/3663602428725_CAPL.prd
const ca = {
  store: 'castorama',
  sku: '3663602428725',
  url: 'https://www.castorama.pl/grzejnik-dekoracyjny-goodhome-kensal-180-x-36-cm-antracyt/3663602428725_CAPL.prd',
  image: null,
  name: 'grzejnik dekoracyjny goodhome kensal 180 x 36 cm antracyt',
};
const caObservation = {
  store: ca.store,
  sku: ca.sku,
  url: ca.url,
  image:
    'https://media2.castorama.pl/is/image/CastoramaPL/grzejnik-dekoracyjny-goodhome-kensal-180-x-36-cm-antracyt~3663602428725_01c',
  lines: [
    '* # Grzejnik dekoracyjny GoodHome Kensal 180 x 36 cm antracyt',
    'Sprzedaje i wysyła przedsiębiorca: Castorama Polska',
    '698 zł / szt.',
    'Typ produktu | Grzejnik',
    'Marka | GoodHome',
    'Szerokość produktu | 368mm',
    'Głębokość produktu | 70mm',
    'Wysokość produktu | 1800mm',
    'Typ montażu | Montaż ścienny',
    'Położenie wylotu | Od dołu',
    'Orientacja | Pionowa',
    'Typ zasilania | Termodynamiczne',
    'Moc cieplna | 1062W',
    'Moc grzewcza przy Delta T50 | 1.12kW',
    'Kolor | Antracyt',
    'Mocowania i łączenia w zestawie | Mocowania i łączenia w zestawie',
    'Kod produktu | 3663602428725',
  ],
};
// source: https://www.bricomarche.pl/grzejnik-lazienkowy-czarny-mat-70-x-40-cm-go-on
const br = {
  store: 'bricomarche',
  sku: 'grzejnik-lazienkowy-czarny-mat-70-x-40-cm-go-on',
  url: 'https://www.bricomarche.pl/grzejnik-lazienkowy-czarny-mat-70-x-40-cm-go-on',
  image:
    'https://api.bricomarche.pl/api/images/gallery_545_400/thumbnails/images/10/1024927/grzejnik-lazienkowy-czarny-mat-70-x-40-cm-go-on-479643.jpg',
  name: 'Grzejnik łazienkowy czarny mat 70 x 40 cm GO/ON!',
};
const brObservation = {
  store: br.store,
  sku: br.sku,
  url: br.url,
  lines: [
    '# Grzejnik łazienkowy czarny mat 70 x 40 cm GO/ON!',
    '89 .99 zł / szt.',
    'Kup teraz',
    'Dostępny',
    'Odbiór w sklepie lub Bricomacie za 0 zł',
    '* EAN',
    '2000000712222',
    '* Kolor',
    'czarny',
    '* Marka',
    'GO/ON!',
    '* Moc grzewcza',
    '255 W',
    '* Rodzaj',
    'drabinkowy',
    '* Rodzaj podłączenia',
    'dolne',
    '* Szerokość',
    '40 cm',
    '* Wysokość',
    '70 cm',
  ],
};
// source: https://www.leroymerlin.pl/produkty/grzejnik-stalowy-c21-60x120-cm-1608w-bialy-b-equation-91163287.html
const lm = {
  store: 'leroymerlin',
  sku: '91163287',
  url: 'https://www.leroymerlin.pl/produkty/grzejnik-stalowy-c21-60x120-cm-1608w-bialy-b-equation-91163287.html',
  image: 'https://media.adeo.com/media/4125564/media.png',
  name: 'Grzejnik stalowy C21 60x120 cm 1608W Biały B EQUATION',
};
const lmObservation = {
  store: lm.store,
  sku: lm.sku,
  url: lm.url,
  lines: [
    'Numer artykułu: 91163287 91163287',
    '# Grzejnik stalowy C21 60x120 cm 1608W Biały B EQUATION',
    '## 515 PLN',
    '515 zł / szt. Sprzedany 515 zł za szt.',
    'Dodaj do koszyka',
    '【13†Image: Leroy Merlin】 Sprzedawane i wysyłane przez LEROY MERLIN',
    'Odbiór w sklepie',
    'Typ produktu | Grzejnik',
    'Moc (w W) | 1608',
    'Wysokość (w cm) | 60',
    'Szerokość (w cm) | 120',
    'Głębokość (w cm) | 70',
    'Moc Delta T30 (w W) (55/45/20) | 819',
    'Moc Delta T50 (w W) (75/65/20) | 1608',
    'Moc delta T70 (w W) (90/70/20) | 2508',
    'Rozstaw (w mm) | 550',
    'Marka produktu | EQUATION',
    'Kolor | Biały',
  ],
};

const mkObservation = {
  ...mk,
  details: {
    'Wysokość (mm)': '600',
    'Długość (mm)': '1800',
    'Szerokość (mm)': '160',
    'Rozstaw przyłączy (cm)': '5',
    'Moc cieplna (W)': '4063',
  },
  price: '1849,00 ZŁ / szt',
  observed: '2027-01-01T21:23:20.453Z',
  article: '1205221',
  offers: [['1', '1 szt']],
  currentTotal: '1849,00',
  cart: true,
  disabled: false,
};
test('panel length runs along the wall, pitch uses mm, no assumed delivery', () => {
  const c = readRadiator(mkObservation, mk, day);
  assert.deepEqual([c.widthCm, c.heightCm, c.depthCm, c.heat.pitchMm, c.value], [180, 60, 16, 50, 1849]);
  assert.equal(c.bulkyPLN, undefined);
  for (const patch of [
    { disabled: true },
    { currentTotal: '1699,00' },
    { offers: [['2', '2 szt']] },
    { details: { ...mkObservation.details, 'Długość (mm)': '1600' } },
  ])
    assert.equal(readRadiator({ ...mkObservation, ...patch }, mk, day), undefined);
  assert.equal(readRadiator(mkObservation, mk, '2027-01-02'), undefined);
});
test('Bricomarché decimal price and missing depth are independent', () => {
  const c = readRadiator(brObservation, br, day);
  assert.deepEqual(
    [c.value, c.widthCm, c.heightCm, c.depthCm, c.article],
    [89.99, 40, 70, null, '2000000712222']
  );
  assert.equal(
    readRadiator({ ...brObservation, lines: brObservation.lines.filter((s) => s !== 'Dostępny') }, br, day),
    undefined
  );
});
test('Castorama uses the dimension table and T50 only, and the linked photo must match the SKU', () => {
  const c = readRadiator(caObservation, ca, day);
  assert.deepEqual(
    [c.widthCm, c.heightCm, c.depthCm, c.heat.t50W, c.heat.watts],
    [36.8, 180, 7, 1120, undefined]
  );
  assert.equal(
    readRadiator({ ...caObservation, image: caObservation.image.replace(ca.sku, '0000000000000') }, ca, day),
    undefined
  );
  assert.equal(
    readRadiator(
      { ...caObservation, lines: caObservation.lines.filter((x) => !x.startsWith('Kod produktu')) },
      ca,
      day
    ),
    undefined
  );
});
test('Leroy rejects mixed offers, unrelated prices and dimensions, never converts an implausible depth into mm by guesswork', () => {
  const c = readRadiator(lmObservation, lm, day);
  assert.deepEqual([c.widthCm, c.heightCm, c.depthCm, c.heat.t50W, c.value], [120, 60, null, 1608, 515]);
  for (const lines of [
    [...lmObservation.lines, '1 000 zł Sprzedany 1 000 zł'],
    lmObservation.lines.map((l) => l.replace('Szerokość (w cm) | 120', 'Szerokość (w cm) | 130')),
    lmObservation.lines.map((l) => l.replace('Sprzedany 515', 'Sprzedany 125')),
  ])
    assert.equal(readRadiator({ ...lmObservation, lines }, lm, day), undefined);
});
