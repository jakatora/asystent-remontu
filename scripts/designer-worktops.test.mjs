import test from 'node:test';
import assert from 'node:assert/strict';
import { worktopObservation } from './designer-worktops.mjs';

const day = '2027-01-02';
const check = (c, d, category) => worktopObservation(c, day, { [c.image]: true }, d, category);
// source: https://www.leroymerlin.pl/produkty/blat-kuchenny-laminowany-marmur-dione-735w-r13-2-8x60x305-cm-82511130.html
const lm = {
  store: 'leroymerlin',
  sku: '82511130',
  name: 'Blat kuchenny laminowany marmur dione 735W R13 2.8x60x305 cm',
  sourceUrl:
    'https://www.leroymerlin.pl/produkty/blat-kuchenny-laminowany-marmur-dione-735w-r13-2-8x60x305-cm-82511130.html',
  image: 'https://media.adeo.com/media/2717926/media.png',
  canonical: true,
  seen: 'today',
  article: 'Numer artykułu: 82511130 82511130',
  title: '# Blat kuchenny laminowany marmur dione 735W R13 2.8x60x305 cm',
  price: [
    '## 425 PLN',
    '425 zł / szt. Sprzedany 425 zł za szt.',
    'tj. 139,34 zł / metr tj. Sprzedany 139,34 zł za metr',
    'Dodaj do koszyka',
    'Sprzedawane i wysyłane przez LEROY MERLIN',
    'W 3 dni robocze do domu od 99 zł',
  ],
  spec: [
    'Typ produktu  | Blat kuchenny',
    'Materiał główny w całkowitej masie produktu  | Płyta wiórowa',
    'Kolor  | Marmur dione 735W',
    'Długość (w cm)  | 305',
    'Grubość (w mm)  | 28',
    'Wykończenie produktu  | Gładki',
    'Marka produktu  | BIURO STYL',
  ],
  fetchedAt: '2027-01-02',
};
// source: https://www.bricomarche.pl/blat-bialy-kamien-3050-x-600-x-38-mm-u2r5-juan
const br = {
  store: 'bricomarche',
  sku: 'blat-bialy-kamien-3050-x-600-x-38-mm-u2r5-juan',
  sourceUrl: 'https://www.bricomarche.pl/blat-bialy-kamien-3050-x-600-x-38-mm-u2r5-juan',
  image:
    'https://api.bricomarche.pl/api/images/gallery_545_400/thumbnails/images/11/1168711/blat-bialy-kamien-3050-x-600-x-38-mm-u2r5-juan-538410.jpg',
  seen: 'today',
  name: 'Blat biały kamień 3050 x 600 x 38 mm U2R5 JUAN',
  price: [
    '# Blat biały kamień 3050 x 600 x 38 mm U2R5 JUAN',
    '0 opinii Oceń produkt',
    '349 .00 zł / szt.',
    'Kup teraz',
    'Zamówienie online',
    'Dostępny',
  ],
  spec: [
    ['Długość', '3,05 m'],
    ['EAN', '5907553800642'],
    ['Grubość', '38 mm'],
    ['Materiał', 'płyta wiórowa'],
    ['Szerokość', '0,6 m'],
    ['Typ', 'blat laminowany'],
  ],
  fetchedAt: '2027-01-02',
};
test('Leroy piece total takes priority over price per metre, with consistent dimensions and seller', () => {
  const plank = check(lm);
  assert.equal(plank.length, 3050);
  assert.equal(plank.depth, 600);
  assert.equal(plank.thickness, 28);
  assert.equal(plank.value, 425);
  assert.throws(() => check({ ...lm, price: lm.price.filter((p) => !p.includes('/ szt.')) }));
  assert.throws(() => check({ ...lm, price: lm.price.filter((p) => !p.includes('wysyłane')) }));
  assert.throws(() => check({ ...lm, spec: lm.spec.map((p) => p.replace('305', '60')) }));
  assert.throws(() => check({ ...lm, spec: [...lm.spec, 'Głębokość (w cm)  | 62'] }));
  assert.throws(() => check({ ...lm, seen: '2 months ago' }));
});
test('Brico requires the matching dimensions, EAN, active sale and a verified photograph', () => {
  const top = check(br);
  assert.equal(top.value, 349);
  assert.equal(top.article, '5907553800642');
  assert.equal(top.thickness, 38);
  assert.throws(() =>
    check({ ...br, spec: br.spec.map(([k, v]) => [k, k === 'EAN' ? '5907553800641' : v]) })
  );
  assert.throws(() => check({ ...br, spec: br.spec.map(([k, v]) => [k, k === 'Szerokość' ? '0,8 m' : v]) }));
  assert.throws(() => check({ ...br, price: br.price.filter((p) => !p.includes('Dostępny')) }));
  assert.throws(() => worktopObservation(br, day, {}));
});
// source: https://www.merkurymarket.pl/produkt/blat-kuchenny-roboczy-k205-beton-czarny-3040x600x28mm,237979.html
test('Merkury binds a single unit rate to the matching status, basket total, unit, SKU and dimensions', () => {
  const sku = '237979';
  const sourceUrl =
    'https://www.merkurymarket.pl/produkt/blat-kuchenny-roboczy-k205-beton-czarny-3040x600x28mm,237979.html';
  const name = 'Blat kuchenny roboczy K205 BETON CZARNY 3040X600X28MM';
  const c = {
    store: 'merkurymarket',
    sku,
    name,
    sourceUrl,
    image: 'https://www.merkurymarket.pl/gfx/237979/test.jpg',
  };
  const rate = 'Kurier wielkogabarytowy (dostawa na terenie Polski) - 99 zł';
  const price = '249,95 ZŁ / szt';
  const topOffer = {
    sku,
    sourceUrl,
    title: '# ' + name,
    article: 'Kod produktu: 5601782',
    price,
    status: 'Dostępność: Produkt na zamówienie',
    cart: '[Button: do koszyka]',
    fetchedAt: day,
    total: '249,95 ZŁ',
    shipping: '* ' + rate,
  };
  const r = {
    sku,
    url: sourceUrl,
    name,
    image: c.image,
    article: '5601782',
    cart: true,
    disabled: false,
    price,
    observed: day + 'T05:30:00Z',
    currentTotal: '249,95',
    categories: [],
    offers: [['1', '1 szt']],
    delivery: [rate],
    topOffer,
    details: { 'Szerokość (cm)': '304', 'Głębokość (cm)': '60', 'Grubość (cm)': '2,8' },
  };
  assert.equal(check(c, r).bulkyPLN, 99);
  assert.equal(check(c, { ...r, delivery: [] }).bulkyPLN, undefined);
  assert.throws(() => check(c, { ...r, details: { ...r.details, 'Grubość (cm)': '3,8' } }));
  assert.throws(() => check(c, { ...r, offers: [['1', '1 mb']] }));
  assert.throws(() => check(c, { ...r, disabled: true }));
  assert.throws(() => check(c, { ...r, topOffer: { ...topOffer, sku: '237978' } }));
  assert.throws(() => check(c, { ...r, topOffer: { ...topOffer, total: '199,00 ZŁ' } }));
});
