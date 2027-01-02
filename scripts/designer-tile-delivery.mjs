// Public Merkury Market tile basket totals observed with "Przelew tradycyjny".
// No server requests, addresses, cart cookies, personal data or order submission.
// source: https://www.merkurymarket.pl/koszyk/
// source: https://www.merkurymarket.pl/koszty-dostawy/
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const read = (file) => readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
const directory = new URL('../artifacts/mobile/data/', import.meta.url);
const cart = 'https://www.merkurymarket.pl/koszyk/';
const number = (s) => Number(s.replace(',', '.'));
const cents = (v) => Math.round(v * 100);
const money = (s, re) => {
  const m = s.match(re);
  assert(m, 'Nieprawidłowa cena w koszyku');
  return cents(number(m[1]));
};
const charges = /^Kurier( wielkogabarytowy)? \(dostawa na terenie Polski\) - (\d+(?:[.,]\d\d)?) zł$/;
const byKey = (r) => r.products.map((p) => p.sku + 'x' + p.quantity).join('+');
const validDate = (d) =>
  typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && new Date(d).toISOString().startsWith(d);

function tileLine(item, catalog, fetchedAt) {
  const { sku, quantity } = item;
  const c = catalog.get(sku);
  assert(c && /^\d+$/.test(sku) && sku === c.sku && c.store === 'merkurymarket' && c.currency === 'PLN');
  assert(validDate(c.fetchedAt) && c.fetchedAt <= fetchedAt);
  assert(
    !c.soldByPiece &&
      !c.unitsPerCarton &&
      c.value > 0 &&
      c.priceM2 > 0 &&
      c.pack > 0 &&
      (c.count === null || (Number.isSafeInteger(c.count) && c.count > 0))
  );
  assert(
    c.sourceUrl === item.card &&
      item.card.startsWith('https://www.merkurymarket.pl/produkt/') &&
      item.card.endsWith(',' + sku + '.html')
  );
  assert(/^\d+$/.test(c.article) && item.code === 'Kod produktu: ' + c.article);
  assert.match(item.stock, /^Dostępność: Produkt (?:dostępny|na zamówienie)$/);
  const days = item.lead.match(/^Czas realizacji: do ([1-9]\d?) dni roboczych$/);
  assert(days);
  const maxOrder = item.max;
  assert(Number.isSafeInteger(maxOrder) && maxOrder >= 1 && maxOrder <= 180);
  assert(Number.isSafeInteger(quantity) && quantity > 0 && quantity <= maxOrder);
  const title = c.name.trim().replace(/\s+/g, ' ').toLocaleUpperCase('pl-PL') + ' ';
  assert(item.row.startsWith(title));
  const price = money(item.price, /^(\d+,\d\d) ZŁ \/ m2$/i);
  assert.equal(price, cents(c.priceM2));
  assert.equal(money(item.row.slice(title.length), /^(\d+,\d\d)zł$/), price);
  // Some one-square-metre cartons show only the price per m². Validate
  // both the declared coverage and selected area before using that rate.
  if (item.pack === undefined) assert(c.pack === 1 && c.priceM2 === c.value);
  else assert.equal(money(item.pack, /^Cena jednostkowa: (\d+,\d\d) zł \/ op\.$/i), cents(c.value));
  const cover =
    item.per.match(/^Ilość m2 w opakowaniu: (\d+(?:[.,]\d{1,4})?)$/) ||
    item.per.match(/^1 op\. = (\d+(?:[.,]\d{1,4})?) m2$/i);
  assert(cover && number(cover[1]) === c.pack);
  if (c.count === null) assert.equal(item.qty, undefined);
  else assert.equal(item.qty, 'Ilość sztuk w opakowaniu: ' + c.count);
  const selected = item.shown.match(/^([1-9]\d*) op\. = (\d+(?:[.,]\d{1,4})?) M2$/i);
  assert(selected && Number(selected[1]) === quantity);
  const pack = Math.round(c.pack * 10000),
    area = quantity * pack;
  assert.equal(pack / 10000, c.pack);
  assert.equal(number(selected[2]), area / 10000);
  assert.equal(Math.round((pack * price) / 10000), cents(c.value));
  // The store rounds the whole square-metre line once, not the carton price times quantity.
  const amount = money(item.line, /^(\d+,\d\d)zł$/);
  assert.equal(amount, Math.round((area * price) / 10000));
  const { store, sourceUrl, article, value, currency, count, priceM2 } = c;
  return {
    card: {
      store,
      sourceUrl,
      sku,
      article,
      currency,
      fetchedAt,
      value,
      priceM2,
      pack: c.pack,
      count,
      maxOrder,
      leadDays: Number(days[1]),
      ...(item.stock.includes('na zamówienie') ? { onRequest: true } : {}),
    },
    product: { sku, quantity, subtotalPLN: amount / 100 },
  };
}
// source: https://www.merkurymarket.pl/produkt/klej-do-plytek-atlas-plus-s1-20kg,59114.html
// source: https://www.merkurymarket.pl/produkt/atlas-plus-klej-odksztalcalny-c2te-s1-5kg,59115.html
const glue = new Map([
  ['59114', { article: '1615002', kg: 20 }],
  ['59115', { article: '1646000', kg: 5 }],
]);

function adhesiveLine(item, offers, when) {
  const { sku, quantity } = item;
  const c = offers.get(sku);
  const model = glue.get(sku);
  assert(model && c && c.store === 'merkurymarket' && c.currency === 'PLN' && c.sku === sku);
  assert(
    c.unit === 'szt.' && c.group === 'supplies' && c.value > 0 && c.name.endsWith(' ' + model.kg + 'kg')
  );
  assert(validDate(c.fetchedAt) && c.fetchedAt <= when);
  assert(
    item.card === c.sourceUrl &&
      item.card.startsWith('https://www.merkurymarket.pl/produkt/') &&
      item.card.endsWith(',' + sku + '.html')
  );
  assert.equal(item.code, 'Kod produktu: ' + model.article);
  assert.equal(item.stock, 'Dostępność: Produkt dostępny');
  assert.match(item.lead, /^Czas realizacji: do ([1-9]\d?) dni roboczych$/);
  assert(
    Number.isSafeInteger(item.max) &&
      item.max <= 180 &&
      Number.isSafeInteger(quantity) &&
      quantity > 0 &&
      quantity <= item.max
  );
  assert.equal(item.shown, quantity + ' SZT');
  assert(!('pack' in item || 'qty' in item || 'per' in item));
  const price = money(item.price, /^(\d+,\d\d) ZŁ \/ szt$/i);
  assert.equal(price, cents(c.value));
  const title = c.name.trim().replace(/\s+/g, ' ').toLocaleUpperCase('pl-PL') + ' ';
  assert(item.row.startsWith(title));
  assert.equal(money(item.row.slice(title.length), /^(\d+,\d\d)zł$/), price);
  const amount = money(item.line, /^(\d+,\d\d)zł$/);
  assert.equal(amount, quantity * price);
  return { sku, quantity, subtotalPLN: amount / 100 };
}

export function reviewTileDeliveries(observations, catalog, adhesives) {
  const seen = new Set(),
    bySku = new Map(),
    baskets = [];
  assert(observations.length > 0);
  for (const ob of observations) {
    const { store, sourceUrl, fetchedAt, currency } = ob;
    assert(store === 'merkurymarket' && sourceUrl === cart && currency === 'PLN' && validDate(fetchedAt));
    assert.equal(fetchedAt, observations[0].fetchedAt);
    const items = ob.items ?? [ob];
    assert(Array.isArray(items));
    const bags = items.filter((i) => glue.has(i.sku)).length;
    assert(adhesives ? bags > 0 && bags <= 2 : bags === 0);
    assert(items.length - bags >= 1 && items.length - bags <= 2);
    const products = items
      .map((item) => {
        if (glue.has(item.sku)) return adhesiveLine(item, adhesives, fetchedAt);
        const { card, product } = tileLine(item, catalog, fetchedAt);
        if (bySku.has(card.sku)) assert.deepEqual(bySku.get(card.sku), card);
        bySku.set(card.sku, card);
        return product;
      })
      .sort((a, b) => a.sku.localeCompare(b.sku));
    assert.equal(new Set(products.map((p) => p.sku)).size, products.length);
    const selected = ob.chosen.match(charges);
    assert(selected && Array.isArray(ob.options) && ob.options.includes(ob.chosen));
    const fee = cents(number(selected[2]));
    for (const entry of ob.options) {
      const rate = entry.match(charges);
      assert(rate && cents(number(rate[2])) >= fee, 'Nieznana lub tańsza usługa');
    }
    const total = money(ob.total, /^Razem do zapłaty \(z VAT\): (\d+,\d\d)zł$/);
    const subtotal = products.reduce((v, p) => v + cents(p.subtotalPLN), 0);
    assert.equal(total, subtotal + fee);
    assert(fee > 0 || subtotal > 650000);
    const row = {
      store,
      sourceUrl,
      currency,
      fetchedAt,
      products,
      value: fee / 100,
      totalPLN: total / 100,
      mode: selected[1] ? 'bulky' : 'courier',
    };
    const key = byKey(row);
    assert(!seen.has(key), 'Powtórzony koszyk ' + key);
    seen.add(key);
    baskets.push(row);
  }
  const cards = [...bySku.values()].sort((a, b) => a.sku.localeCompare(b.sku));
  return { cards, baskets: baskets.sort((a, b) => byKey(a).localeCompare(byKey(b))) };
}

// A basket with glue proves the carton, area and lead time. Its delivery
// price must stay in the mixed basket, never in the tile-only rate table.
export function kitCards(cards, singleCards) {
  const prior = new Map(singleCards.map((c) => [c.sku, c]));
  return cards.filter((card) => {
    const direct = prior.get(card.sku);
    if (!direct) return true;
    assert.deepEqual(card, direct, 'Zaktualizuj najpierw kartę płytki ' + card.sku);
    return false;
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const lines = (s) =>
    s
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter((x) => x.startsWith('{"'))
      .map((x) => JSON.parse(x.replace(/,$/, '')));
  const tiles = lines(
    read(new URL('designer-merkury-tiles.ts', directory)).split('export const MK_PARTIAL')[0]
  );
  const catalog = new Map(tiles.map((c) => [c.sku, c]));
  const args = process.argv.slice(2);
  const mixed = args.includes('--with-adhesive');
  const target = new URL(mixed ? 'designer-tile-adhesive.ts' : 'designer-tile-delivery.ts', directory);
  const obs = args
    .filter((f) => f !== '--preview' && f !== '--with-adhesive')
    .flatMap((f) => JSON.parse(read(f)));
  const adhesives = mixed
    ? new Map(
        lines(read(new URL('designer-supplies.ts', directory)))
          .filter((c) => c.store === 'merkurymarket' && glue.has(c.sku))
          .map((c) => [c.sku, c])
      )
    : undefined;
  const { cards, baskets } = reviewTileDeliveries(obs, catalog, adhesives);
  const additions = mixed
    ? kitCards(
        cards,
        lines(read(new URL('designer-tile-delivery.ts', directory))).filter((c) => c.sku)
      )
    : [];
  if (existsSync(target)) {
    const keys = new Set(baskets.map(byKey));
    for (const prior of lines(read(target))) {
      assert(prior.fetchedAt <= obs[0].fetchedAt);
      assert(!prior.products || keys.has(byKey(prior)), 'Brakuje wcześniejszej wyceny');
    }
  }
  const file = [
    '// Generated by scripts/designer-tile-delivery.mjs. National courier, traditional bank transfer.',
    ...(mixed
      ? [
          "import type { TileBasket, TileRate } from '@/features/room-designer/tile-delivery';",
          'export const TILE_KIT_RATES: readonly TileRate[] = [',
          ...additions.flatMap((c) => ['  // source: ' + c.sourceUrl, '  ' + JSON.stringify(c) + ',']),
          '];',
          'export const TILE_ADHESIVE: readonly TileBasket[] = [',
        ]
      : [
          "import type { TileBasket, TileRate } from '@/features/room-designer/tile-delivery';",
          'export const TILE_RATES: readonly TileRate[] = [',
          ...cards.flatMap((c) => ['  // source: ' + c.sourceUrl, '  ' + JSON.stringify(c) + ',']),
          '];',
          'export const TILE_BASKETS: readonly TileBasket[] = [',
        ]),
    ...baskets.flatMap((c) => [
      '  // source: ' +
        c.sourceUrl +
        ' ' +
        c.products.map((p) => (adhesives?.get(p.sku) ?? catalog.get(p.sku)).sourceUrl).join(' '),
      '  ' + JSON.stringify(c) + ',',
    ]),
    '];',
    '',
  ].join('\n');
  if (!args.includes('--preview')) writeFileSync(target, file);
  console.log({
    cards: cards.length,
    extraCards: additions.length,
    baskets: baskets.length,
    mixed: baskets.filter((b) => b.products.length > 1).length,
    free: baskets.filter((b) => !b.value).length,
  });
}
