import test from 'node:test';
import assert from 'node:assert/strict';
import { generate, readBed, readMattress } from './designer-bedroom.mjs';
const date = '2027-01-01';
// source: https://www.merkurymarket.pl/produkt/lozko-tao-tao-160-jodelka-scandi,237969.html
const bed = {
  sku: '237969',
  store: 'merkurymarket',
  url: 'https://www.merkurymarket.pl/produkt/lozko-tao-tao-160-jodelka-scandi,237969.html',
  name: 'Łóżko Tao Tao 160 Jodełka Scandi',
  image:
    'https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/237969/lozko_tao_tao_160_jodelka_scandi_v1,a4p0v5ebqFTw4YiqmplnbLJqhHd_k5uo-jpg.webp',
};
const page = {
  ...bed,
  article: '7357068',
  observed: date + 'T12:00:00Z',
  cart: true,
  price: '2299,00 ZŁ / szt',
  currentTotal: '2299,00',
  offers: [['1', '1 szt']],
  details: {
    'Rozmiar materaca': '160x200',
    'Wymiar stelaża': '160x200',
    'Szerokość (cm)': '166,6',
    'Wysokość (cm)': '90,8',
    'Głębokość (cm)': '206,2',
    'Stelaż w komplecie': 'nie',
    'Materac w komplecie': 'nie',
  },
};
// source: https://www.leroymerlin.pl/produkty/lozko-tapicerowane-160x200-cm-z-4-szufladami-i-drewnianym-stelazem-szara-rama-lozka-do-sypialni-z-wezglowiem-z-2-portami-usb-i-2-gniazdkami-71304696.html
const lm = {
  store: 'leroymerlin',
  sku: '71304696',
  url: 'https://www.leroymerlin.pl/produkty/lozko-tapicerowane-160x200-cm-z-4-szufladami-i-drewnianym-stelazem-szara-rama-lozka-do-sypialni-z-wezglowiem-z-2-portami-usb-i-2-gniazdkami-71304696.html',
  image: 'https://media.adeo.com/mkp/ce7455efd895d7875791761bab4e4039/media.jpg',
  name: 'Łóżko tapicerowane 160x200 cm z 4 szufladami i drewnianym stelażem, szara rama łóżka do sypialni z wezgłowiem z 2 portami USB i 2 gniazdkami',
};
const lines = [
  'Numer artykułu: 71304696 71304696',
  '# Łóżko tapicerowane 160x200 cm z 4 szufladami i drewnianym stelażem, szara rama łóżka do sypialni z wezgłowiem z 2 portami USB i 2 gniazdkami',
  '## 1 006,99 PLN',
  '1 006 ,99 zł Sprzedany 1 006,99 zł',
  'Sprzedawane i wysyłane przez 【25†HomeNest-PL】',
  'Typ produktu | Rama łóżka ze schowkiem',
  'Typ łóżka | Podwójny',
  'Wysokość (w cm) | 116',
  'Szerokość (w cm) | 169',
  'Głębokość (w cm) | 217',
  'Materac w zestawie | Nie',
  'Rodzina kolorów | Szary / srebrny',
  'Szerokość pasującego materaca (w cm) | 160',
  'Z szufladami | Tak',
  'Marka produktu | ROLIPO',
];
// source: https://www.leroymerlin.pl/produkty/materac-wiskoelastyczny-air-max-blanco-15-cm-100x200-cm-moonia-73070104.html
const mattress = {
  store: 'leroymerlin',
  sku: '73070104',
  url: 'https://www.leroymerlin.pl/produkty/materac-wiskoelastyczny-air-max-blanco-15-cm-100x200-cm-moonia-73070104.html',
  image: 'https://media.adeo.com/mkp/0dd948638336e211eb846292e65dcc90/media.jpg',
  name: 'Materac Wiskoelastyczny Air Max Blanco 15 cm - 100X200 cm - Moonia',
};
const mattressLines = [
  'Numer artykułu: 73070104 73070104',
  '# Materac Wiskoelastyczny Air Max Blanco 15 cm - 100X200 cm - Moonia',
  '## 985,99 PLN',
  '985 ,99 zł Sprzedany 985,99 zł',
  'Sprzedawane i wysyłane przez 【13†MOONIA】',
  'Typ produktu | Materac piankowy z pamięcią kształtu',
  'Długość (w cm) | 200',
  'Szerokość (w cm) | 100',
  'Wysokość (w cm) | 15',
  'Grubość (w cm) | 15',
  'Rodzina kolorów | Biały',
  'Marka produktu | MOONIA',
  'Wymiary (w cm) | Szer.100 x dł.200',
];
test('accepts a nominal slat base only when the physical size and installation agree', () => {
  // source: https://www.leroymerlin.pl/produkty/stelaz-z-listewkami-200-x-200-cm-3-x-19-listewek-bez-nozek-czarny-kalista-marki-ysmee-96861364.html
  const card = {
    store: 'leroymerlin',
    sku: '96861364',
    name: 'Stelaż z listewkami 200 x 200 cm - 3 x 19 listewek - Bez nóżek - Czarny - KALISTA marki YSMÉE',
    url: 'https://www.leroymerlin.pl/produkty/stelaz-z-listewkami-200-x-200-cm-3-x-19-listewek-bez-nozek-czarny-kalista-marki-ysmee-96861364.html',
    image: 'https://media.adeo.com/mkp/69523c1867ab40a4d0852761f286eb85/media.jpg',
  };
  const observed = [
    'Numer artykułu: 96861364 96861364',
    '# Stelaż z listewkami 200 x 200 cm - 3 x 19 listewek - Bez nóżek - Czarny - KALISTA marki YSMÉE',
    '## 647,99 PLN',
    '647 ,99 zł Sprzedany 647,99 zł',
    'Sprzedawane i wysyłane przez 【15†Vente-Unique Pologne】',
    'Rodzina kolorów | Czarny',
    'Szerokość podstawy łóżka (w cm) | 198',
    'Wysokość podstawy łóżka (en cm) | 5',
    'Głębokość (w cm) | 198',
    'Nóżki w zestawie | Nie',
    'Marka produktu | VENTE-UNIQUE',
    'Typ produktu | Zdejmowana podstawa z listew',
  ];
  const base = readMattress(card, observed, date);
  assert.equal(base.kind, 'support');
  assert.equal(base.width, 200);
  assert.equal(base.widthCm, 198);
  assert.equal(base.lengthCm, 198);
  assert.equal(base.value, 647.99);
  assert.equal(
    readMattress(
      card,
      observed.map((l) => l.replace('Nóżki w zestawie | Nie', 'Nóżki w zestawie | Tak')),
      date
    ),
    undefined
  );
  assert.equal(
    readMattress(
      card,
      observed.map((l) => l.replace('198', '12')),
      date
    ),
    undefined
  );
});
test('accepts an explicit single piece in a box while rejecting multi-packs', () => {
  assert.equal(readBed({ ...page, offers: [['1', '1 op. = 1 szt']] }, bed, date)?.value, 2299);
  assert.equal(readBed({ ...page, offers: [['1', '1 op. = 2 szt']] }, bed, date), undefined);
});
test('separates frame dimensions and listed sleeping area, including optional equipment', () => {
  const result = readBed(page, bed, date);
  assert.equal(result.widthCm, 166.6);
  assert.equal(result.sleep.width, 160);
  assert.equal(result.sleep.support, false);
  assert.equal(result.value, 2299);
  assert.equal(readBed({ ...page, currentTotal: '1' }, bed, date).value, undefined);
  assert.equal(readBed({ ...page, disabled: true }, bed, date), undefined);
  assert.equal(readBed({ ...page, sku: '123' }, bed, date), undefined);
  assert.equal(readBed(page, bed, '2026-12-30'), undefined);
});
test('does not trust incompatible dimensions or a conflicting label', () => {
  for (const extra of [
    { 'Szerokość (cm)': '159,8' },
    { 'Wymiar stelaża': '160x190' },
    { 'Powierzchnia spania (cm)': '150x200' },
    { 'Wysokość (cm)': '80/110' },
    { 'Rozmiar materaca': '160x200x20' },
  ])
    assert.equal(readBed({ ...page, details: { ...page.details, ...extra } }, bed, date), undefined);
});
test('allows smaller physical slats only within the listed frame size', () => {
  // source: https://www.merkurymarket.pl/produkt/stelaz-arco-160200,111819.html
  const p = {
    ...page,
    name: 'Stelaż Arco 160/200',
    sku: '111819',
    url: 'https://www.merkurymarket.pl/produkt/stelaz-arco-160200,111819.html',
    article: '3310404',
    currentTotal: '279,00',
    price: '279,00 ZŁ / szt',
  };
  const read = (w, l) =>
    readBed(
      {
        ...p,
        details: {
          'Długość (cm)': l,
          'Wysokość (cm)': '3',
          'Rodzaj asortymentu': 'stelaże',
          'Szerokość (cm)': w,
        },
      },
      p,
      date
    );
  assert.equal(read('160', '200').kind, 'support');
  assert.equal(read('159', '196').width, 160);
  assert.equal(read('161', '200'), undefined);
  assert.equal(read('140', '200'), undefined);
});
test('validates seller and price against the same marketplace article and dimensions', () => {
  const result = readMattress(lm, lines, date);
  assert.equal(result.sleep.width, 160);
  assert.equal(result.sleep.support, true);
  assert.equal(result.sleep.mattress, false);
  assert.equal(result.widthCm, 169);
  assert.equal(result.value, 1006.99);
  assert.equal(result.seller, 'HomeNest-PL');
  for (const change of [
    (s) => s.replace('HomeNest-PL', ''),
    (s) => s.replace('## 1 006,99', '## 1 123,99'),
    (s) => s.replace('materaca (w cm) | 160', 'materaca (w cm) | 180'),
    (s) => s.replace('71304696', '12345678'),
  ]) {
    assert.equal(readMattress(lm, lines.map(change), date), undefined);
  }
});
test('mattress dimensions and thickness must agree, source links must be unique', () => {
  const result = readMattress(mattress, mattressLines, date);
  assert.equal(result.value, 985.99);
  assert.equal(result.heightCm, 15);
  assert.equal(result.width, 100);
  assert.equal(
    readMattress(
      mattress,
      mattressLines.map((l) => l.replace('Grubość (w cm) | 15', 'Grubość (w cm) | 20')),
      date
    ),
    undefined
  );
  assert.throws(() => generate([result, result]));
  assert.throws(() => generate([{ ...result, image: 'https://example.org/photo' }]));
  assert.ok(generate([result]).includes('// source: ' + mattress.url));
});
