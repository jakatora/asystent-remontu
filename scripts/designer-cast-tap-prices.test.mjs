import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readTapOffer } from './designer-cast-tap-prices.mjs';
// source: https://www.castorama.pl/bateria-umywalkowa-scienna-arborg-chrom/3663602665724_CAPL.prd
const base = {
  sku: '3663602665724',
  sourceUrl: 'https://www.castorama.pl/bateria-umywalkowa-scienna-arborg-chrom/3663602665724_CAPL.prd',
  fetchedAt: '2027-01-02',
  lines: [
    '# Bateria umywalkowa ścienna Cooke & Lewis Arborg chrom',
    'Sprzedaje i wysyła przedsiębiorca: Castorama Polska',
    '138 zł / szt.',
    '[Input]Dodaj do koszyka',
    '## Szczegóły dotyczące produktu',
  ],
};
// source: https://www.castorama.pl/bateria-wannowa-termostatyczna-goodhome-levanna-chrom/5059340725277_CAPL.prd
const local = {
  sku: '5059340725277',
  sourceUrl:
    'https://www.castorama.pl/bateria-wannowa-termostatyczna-goodhome-levanna-chrom/5059340725277_CAPL.prd',
  fetchedAt: '2027-01-02',
  lines: [
    '# Bateria wannowa termostatyczna GoodHome Levanna chrom',
    'Sprzedaje i wysyła przedsiębiorca: Castorama Polska',
    'Oryginalna cena 248 zł~~248 zł~~ -28%178 zł / szt.',
    'Produkt dostępny wyłącznie w sprzedaży stacjonarnej w sklepach Castorama.',
    '## Szczegóły dotyczące produktu',
  ],
};
// source: https://www.castorama.pl/bateria-umywalkowa-goodhome-seaford-chrom/3663602663652_CAPL.prd
const stock = {
  sku: '3663602663652',
  sourceUrl: 'https://www.castorama.pl/bateria-umywalkowa-goodhome-seaford-chrom/3663602663652_CAPL.prd',
  fetchedAt: '2027-01-02',
  lines: [
    '# Bateria umywalkowa GoodHome Seaford chrom',
    'Sprzedaje i wysyła przedsiębiorca: Castorama Polska',
    '(1)',
    '218 zł / szt.',
    '## Szczegóły dotyczące produktu',
  ],
};
// source: https://www.castorama.pl/bateria-natryskowa-vilar-chrom/5905358211069_CAPL.prd
const retired = {
  sku: '5905358211069',
  sourceUrl: 'https://www.castorama.pl/bateria-natryskowa-vilar-chrom/5905358211069_CAPL.prd',
  fetchedAt: '2027-01-02',
  lines: [
    '# Bateria natryskowa Vilar chrom',
    'Sprzedaje i wysyła przedsiębiorca: Castorama Polska',
    '168 zł / szt.',
    '### Wycofany z oferty',
    'Niestety ten produkt nie jest już dostępny w naszej ofercie',
    '## Szczegóły dotyczące produktu',
  ],
};
test('matches the exact Castorama item, selling unit and seller', () => {
  assert.deepEqual(readTapOffer(base), {
    sku: base.sku,
    sourceUrl: base.sourceUrl,
    fetchedAt: base.fetchedAt,
    store: 'castorama',
    currency: 'PLN',
    unit: 'szt.',
    value: 138,
    state: 'cart',
    image: undefined,
  });
  for (const bad of [
    { sku: stock.sku },
    { sourceUrl: local.sourceUrl },
    { fetchedAt: '2026-01-01' },
    { fetchedAt: '2027-02-31' },
    ...[
      base.lines.slice(0, -1),
      base.lines.map((l) => l.replace('chrom', 'biały')),
      base.lines.map((l) => l.replace('Castorama Polska', 'Inna firma')),
      base.lines.map((l) => l.replace('szt.', 'kpl.')),
      base.lines.map((l) => l.replace('138 zł', '0 zł')),
      [...base.lines.slice(0, -1), '128 zł / szt.', base.lines.at(-1)],
    ].map((lines) => ({ lines })),
  ]) {
    assert.equal(readTapOffer({ ...base, ...bad }), undefined);
  }
});
test('distinguishes shop-only sales, promotions and unconfirmed stock', () => {
  const image =
    'https://media2.castorama.pl/is/image/CastoramaPL/bateria-umywalkowa-goodhome-seaford-chrom~3663602663652_01c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600';
  assert.equal(readTapOffer({ ...stock, image }).image, image);
  assert.equal(readTapOffer({ ...base, image }), undefined);
  assert.equal(
    readTapOffer({ ...stock, image: image.replace('media2.castorama.pl', 'example.org') }),
    undefined
  );
  assert.equal(readTapOffer(local).state, 'shop');
  assert.equal(readTapOffer(local).value, 178);
  assert.equal(readTapOffer(stock).state, 'verify');
  assert.equal(readTapOffer(stock).value, 218);
  assert.equal(
    readTapOffer({ ...local, lines: local.lines.map((l) => l.replace('-28%', '-70%')) }),
    undefined
  );
});
test('keeps retired items out of purchasing even when a price is still shown', () => {
  assert.equal(readTapOffer(retired).state, 'retired');
  assert.equal(readTapOffer(retired).value, undefined);
  assert.equal(
    readTapOffer({ ...retired, lines: retired.lines.filter((l) => !l.startsWith('Niestety')) }),
    undefined
  );
  assert.equal(
    readTapOffer({
      ...retired,
      lines: [...retired.lines.slice(0, -1), '[Input]Dodaj do koszyka', retired.lines.at(-1)],
    }),
    undefined
  );
});
