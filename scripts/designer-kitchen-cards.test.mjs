import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readOffer } from './designer-tap-offers.mjs';
import { readTapOffer } from './designer-cast-tap-prices.mjs';
import { marketKitchenCard } from './designer-kitchen-cards.mjs';
// source: https://www.merkurymarket.pl/produkt/bateria-zlewozmywakowa-stojaca-hapi,18740.html
const market = {
  sku: '18740',
  name: 'Bateria zlewozmywakowa stojąca Hapi',
  url: 'https://www.merkurymarket.pl/produkt/bateria-zlewozmywakowa-stojaca-hapi,18740.html',
  image:
    'https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/18740/bateria_zlewozmywakowa_stojaca_hapi_v1,a4p0v5ebqFTw4Yiqmplna7Jpint6lJ2m-jpg.webp',
  details: {
    'Typ produktu': 'bateria zlewozmywakowa',
    Kolor: 'chrom',
    Marka: 'AQUA MERCADO BASIC',
    Seria: 'HAPI',
    'Rodzaj wylewki': 'obrotowa',
    'Rodzaj głowicy': 'ceramiczna 35 mm',
    'System montażu': 'jednootworowy stojący',
  },
  price: '59,99 ZŁ / szt',
  observed: '2027-01-02T02:13:33.056Z',
  categories: ['Baterie kuchenne', 'Baterie kuchenne stojące', 'Wykończenie kuchni'],
  offers: [
    ['1', '1 szt'],
    ['2', '2 szt'],
    ['3', '3 szt'],
  ],
  currentTotal: '59,99',
  article: '1202006',
  cart: true,
  disabled: false,
  tapOffer: {
    sku: '18740',
    sourceUrl: 'https://www.merkurymarket.pl/produkt/bateria-zlewozmywakowa-stojaca-hapi,18740.html',
    title: '# Bateria zlewozmywakowa stojąca Hapi',
    article: 'Kod produktu: 1202006',
    price: '59,99 ZŁ / szt',
    status: 'Dostępność: Produkt dostępny',
    fetchedAt: '2027-01-02',
    cart: '[Button: do koszyka]',
    total: '59,99 ZŁ',
    time: 'Czas realizacji: do 5 dni roboczych',
    shipping: '* Transport kurierem (dostawa na terenie Polski) - 14.99 zł',
    parcel: {
      sku: '18740',
      sourceUrl: 'https://www.merkurymarket.pl/produkt/bateria-zlewozmywakowa-stojaca-hapi,18740.html',
      lines: ['Wysokość: 0.06 m', 'Szerokość: 0.13 m', 'Długość: 0.29 m', 'Waga: 0.43 kg', 'Ilość: 1 szt.'],
    },
  },
};
// source: https://www.leroymerlin.pl/produkty/bateria-kuchenna-z-wyciagana-wylewka-u-45-7-cm-magnetic-czarna-invena-89189540.html
const direct = {
  sku: '89189540',
  sourceUrl:
    'https://www.leroymerlin.pl/produkty/bateria-kuchenna-z-wyciagana-wylewka-u-45-7-cm-magnetic-czarna-invena-89189540.html',
  title: '# Bateria kuchenna z wyciąganą wylewką U 45,7 cm Magnetic Czarna Invena',
  article: 'Numer artykułu: 89189540 89189540',
  price: '## 237 PLN',
  unit: '237 zł / szt. Sprzedany 237 zł za szt.',
  cart: 'Dodaj do koszyka',
  shipping: 'W 3 dni robocze do domu od 8,99 zł',
  seller: 'LEROY MERLIN',
  fetchedAt: '2027-01-02',
};
// source: https://www.leroymerlin.pl/produkty/bateria-kuchenna-z-wylewka-l-invena-corso-czarna-45544121.html
const subject = {
  sku: '45544121',
  sourceUrl:
    'https://www.leroymerlin.pl/produkty/bateria-kuchenna-z-wylewka-l-invena-corso-czarna-45544121.html',
  title: '# Bateria kuchenna z wylewką l Invena Corso czarna',
  article: 'Numer artykułu: 45544121 45544121',
  price: '## 74,62 PLN',
  unit: '74 ,62 zł Sprzedany 74,62 zł',
  cart: 'Dodaj do koszyka',
  shipping: 'W 3 dni robocze do domu od bezpłatnie',
  seller: 'Invena',
  fetchedAt: '2027-01-02',
};
// source: https://www.leroymerlin.pl/produkty/bateria-zlewozmywakowa-stojaca-kuchinox-madera-obrotowa-wylewka-jednouchwytowa-czarna-1-szt-79436701.html
const partner = {
  sku: '79436701',
  sourceUrl:
    'https://www.leroymerlin.pl/produkty/bateria-zlewozmywakowa-stojaca-kuchinox-madera-obrotowa-wylewka-jednouchwytowa-czarna-1-szt-79436701.html',
  title: '# Bateria zlewozmywakowa stojąca Kuchinox Madera obrotowa wylewka jednouchwytowa czarna 1. szt.',
  article: 'Numer artykułu: 79436701 79436701',
  price: '## 89 PLN',
  unit: '89 zł Sprzedany 89 zł',
  cart: 'Dodaj do koszyka',
  shipping: 'W 8 dni roboczych do domu od bezpłatnie',
  seller: 'Kuchinox',
  fetchedAt: '2027-01-02',
};
// source: https://www.castorama.pl/bateria-zlewozmywakowa-cooke-lewis-kishi-wylewka-f-czarna/5059340159850_CAPL.prd
const cast = {
  sku: '5059340159850',
  sourceUrl:
    'https://www.castorama.pl/bateria-zlewozmywakowa-cooke-lewis-kishi-wylewka-f-czarna/5059340159850_CAPL.prd',
  lines: [
    '# Bateria zlewozmywakowa Cooke&Lewis Kishi wylewka F czarna',
    'Sprzedaje i wysyła przedsiębiorca: Castorama Polska',
    'Ocena recenzji produktu: 5 gwiazdek na 5',
    '(2)',
    '[Button: Napisz ocenę]',
    'Oryginalna cena 158 zł~~158 zł~~ -74%39,98 zł / szt.',
    'Cena skreślona to najniższa cena towaru oferowanego przez danego sprzedawcę w okresie 30 dni przed wprowadzeniem obniżki.',
    '[Input]Dodaj do koszyka',
    '## Szczegóły dotyczące produktu',
  ],
  fetchedAt: '2027-01-02',
};
test('uses the size of the product, never the outer carton or the mixer head', () => {
  const card = marketKitchenCard(market, market.image);
  assert.equal(card.heightMm, undefined);
  assert.equal(card.singleHole, true);
  assert.equal(card.article, '1202006');
  assert.equal(readOffer(market.tapOffer, card).value, 59.99);
  const measured = marketKitchenCard(
    { ...market, details: { ...market.details, 'Wysokość (mm)': '235' } },
    market.image
  );
  assert.equal(measured.heightMm, 235);
  assert.equal(
    marketKitchenCard(
      { ...market, details: { ...market.details, 'Wysokość (mm)': '300' } },
      market.image,
      measured
    ),
    undefined
  );
});
test('refuses another product, stale checkout, multiple packages, ambiguous or wall mounting', () => {
  for (const delta of [
    { sku: '18741' },
    { article: '1201006' },
    { observed: '2026-03-01' },
    { currentTotal: '50,00' },
    { disabled: true },
    { cart: false },
    { price: '50,00 ZŁ / szt' },
    { categories: ['Baterie kuchenne ścienne'] },
    { details: { ...market.details, 'System montażu': 'naścienny' } },
    { details: { ...market.details, 'System montażu': 'trzyotworowy' } },
    { details: { ...market.details, 'System montażu': null }, categories: [] },
    {
      tapOffer: {
        ...market.tapOffer,
        parcel: {
          ...market.tapOffer.parcel,
          lines: [...market.tapOffer.parcel.lines.slice(0, 4), 'Ilość: 2 szt.'],
        },
      },
    },
  ])
    assert.equal(marketKitchenCard({ ...market, ...delta }, market.image), undefined);
  assert.equal(marketKitchenCard(market, market.image + '1'), undefined);
});
test('separates sellers and does not treat an unlabelled price or free starting rate as a checkout total', () => {
  assert.equal(readOffer(direct).value, 237);
  assert.equal(readOffer(direct).fromPLN, 8.99);
  assert.equal(readOffer(subject).value, undefined);
  assert.equal(readOffer(subject).referencePLN, 74.62);
  assert.equal(readOffer(partner).value, 89);
  assert.equal(readOffer(partner).seller, 'Kuchinox');
  assert.equal(readOffer(partner).singlePLN, undefined);
  assert.equal(readOffer(partner).fromPLN, 0);
  assert.equal(readOffer({ ...partner, seller: subject.seller }), undefined);
  assert.equal(readOffer({ ...subject, seller: partner.seller }), undefined);
  assert.equal(readOffer({ ...partner, shipping: 'W 3 dni robocze do punktu od bezpłatnie' }), undefined);
});
test('captures only the current promotional price in the primary Castorama checkout', () => {
  const product = {
    sku: cast.sku,
    store: 'castorama',
    sourceUrl: cast.sourceUrl,
    name: cast.lines[0].slice(2),
    fetchedAt: '2027-01-01',
  };
  assert.equal(readTapOffer(cast, product).value, 39.98);
  assert.equal(readTapOffer(cast, { ...product, sku: '5059340159851' }), undefined);
  assert.equal(readTapOffer(cast, { ...product, store: 'leroymerlin' }), undefined);
});
