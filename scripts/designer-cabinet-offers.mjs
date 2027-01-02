// Public, single-product transport options and separately checked baskets.
// Only the latter may quote one courier fee for several cabinets.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { hasLocalTransport } from './designer-sink-offers.mjs';

const read = (file) => readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
const data = 'artifacts/mobile/data/designer-';
const records = (key) =>
  read(data + key + '.ts')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.startsWith('{"'))
    .map((s) => JSON.parse(s.replace(/,$/, '')));
const decimal = (s) => Number(s.replace(',', '.'));
const validDay = (s) => /^20\d\d-\d\d-\d\d$/.test(s) && new Date(s).toISOString().slice(0, 10) === s;
const quantity = (n) => Number.isSafeInteger(n) && n > 0;
const national =
  /^(Transport kurierem|Kurier wielkogabarytowy) \(dostawa na terenie Polski\) - (\d+(?:[.,]\d\d)?) zł$/;
// source: https://www.merkurymarket.pl/koszty-dostawy/
const panelCourier =
  /^(Kurier) \(listew przypodłogowych, wykończeniowych i paneli\) - (\d+(?:[.,]\d\d)?) zł$/;
const cartUrl = 'https://www.merkurymarket.pl/koszyk/';

export function cabinetObservation(c, r, old = c) {
  const x = r.cabinetOffer;
  assert(c.cabinet && c.store === 'merkurymarket' && c.currency === 'PLN' && !c.kitUnit);
  assert(c.sourceUrl.endsWith(',' + c.sku + '.html'));
  assert.equal(c.sourceUrl, old.sourceUrl);
  assert.equal(r.sku, c.sku);
  assert.equal(r.name, c.name);
  assert.equal(r.url, c.sourceUrl);
  assert.equal(x.sourceUrl, r.url);
  assert.equal(x.sku, c.sku);
  assert.equal(x.title, '# ' + c.name);
  assert.match(r.article, /^\d+$/);
  assert.equal(x.article, 'Kod produktu: ' + r.article);
  assert(validDay(x.fetchedAt) && x.fetchedAt >= old.fetchedAt && x.fetchedAt >= c.fetchedAt);
  assert.equal(
    x.fetchedAt,
    new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' }).format(new Date(r.observed))
  );
  for (const [field, cm] of [
    ['Szerokość', c.widthCm],
    ['Wysokość', c.heightCm],
    ['Głębokość', c.depthCm],
  ]) {
    assert.equal(decimal(r.details[field + ' (cm)']), cm);
  }
  assert.equal(x.price, r.price);
  const price = x.price.match(/^(\d+,\d\d) ZŁ \/ szt$/)?.[1];
  assert(price && decimal(price) > 0 && price === r.currentTotal && x.total === price + ' ZŁ');
  assert.equal(x.cart, '[Button: do koszyka]');
  assert(r.cart && !r.disabled && r.offers[0][0] === '1' && /^1 (?:op\. = 1 )?szt\.?$/.test(r.offers[0][1]));
  assert.match(x.status, /^Dostępność: Produkt (?:na zamówienie|dostępny)$/);
  const leadDays = Number(x.time?.match(/^Czas realizacji: do ([1-9]\d?) dni roboczych$/)?.[1]);
  assert(quantity(leadDays));
  const options = r.delivery.filter((s) => /^(?:Kurier wielkogabarytowy|Transport kurierem)/.test(s));
  if (options.length) assert.equal(x.shipping, '* ' + options[0]);
  else assert(x.unquoted && x.shipping === null && r.delivery.length === 0);
  const fees = {};
  for (const option of options) {
    const [, kind, amount] = option.match(national);
    const field = kind === 'Transport kurierem' ? 'singlePLN' : 'bulkyPLN';
    assert(!Object.hasOwn(fees, field) && decimal(amount) > 0);
    fees[field] = decimal(amount);
  }
  const value = decimal(price);
  const result = {
    store: c.store,
    sku: c.sku,
    article: r.article,
    sourceUrl: c.sourceUrl,
    currency: c.currency,
    unit: 'szt.',
    value,
    fetchedAt: x.fetchedAt,
    leadDays,
    onRequest: x.status.endsWith('na zamówienie'),
    regional: hasLocalTransport(r.delivery),
    ...fees,
  };
  if (old.value != null && old.value !== value && old.fetchedAt < x.fetchedAt)
    return { ...result, priorValue: old.value, priorAt: old.fetchedAt };
  if (old.priorValue && old.value === value)
    return { ...result, priorValue: old.priorValue, priorAt: old.priorAt };
  return result;
}

// A basket observation covers the complete multiset of products, not a series
// or a price range. Recompute the VAT-inclusive total after choosing shipping.
export function checkedCabinetBasket(observation, byCode) {
  assert(observation.items.some(([sku]) => byCode.get(sku)?.cabinet));
  return checkedRetailBasket(observation, byCode);
}

export function checkedRetailBasket(observation, byCode, { panels = false } = {}) {
  const { store, sourceUrl, fetchedAt, currency, items, chosen, lines } = observation;
  assert(store === 'merkurymarket' && sourceUrl === cartUrl && currency === 'PLN' && validDay(fetchedAt));
  assert(items.length > 0 && items.length <= 24 && new Set(items.map(([sku]) => sku)).size === items.length);
  assert(lines.indexOf('Sposób płatności') > 0);
  const goods = lines.slice(0, lines.indexOf('Sposób płatności')).join(' ').replace(/\s+/g, ' ').trim();
  let total = 0;
  let expected = [];
  const products = items.map(([sku, count]) => {
    const c = byCode.get(sku);
    assert(
      c &&
        c.store === store &&
        c.fetchedAt === fetchedAt &&
        c.value > 0 &&
        c.unit === 'szt.' &&
        quantity(count)
    );
    const cents = Math.round(c.value * 100);
    const money = (n) => (n / 100).toFixed(2).replace('.', ',') + 'zł';
    total += count * cents;
    expected.push(c.name.toLocaleUpperCase('pl-PL'), money(cents), money(count * cents));
    return { sku, quantity: count, unitPLN: c.value };
  });
  assert.equal(goods, expected.join(' ').replace(/\s+/g, ' '));
  assert(lines.indexOf('Sposób transportu') > lines.indexOf('Sposób płatności'));
  assert(lines.indexOf(chosen) > lines.indexOf('Sposób transportu'));
  assert(lines.findIndex((s) => s.startsWith('Razem do zapłaty')) > lines.indexOf(chosen));
  const label = chosen.replace(/ Do darmowego transportu brakuje \d+,\d\d zł$/, '');
  const fee = label.match(national) ?? (panels && label.match(panelCourier));
  // A zero fee requires both a selected courier with a matching gross total
  // and a basket above the advertised threshold. Never infer free shipping.
  assert(fee && (decimal(fee[2]) > 0 || (panels && total > 650000 && label === chosen)));
  const value = decimal(fee[2]);
  if (panels) {
    // National carriers can switch places by only a few grosze. The chosen
    // service must be the cheapest one seen for this exact public basket.
    const options = lines.slice(
      lines.indexOf('Sposób transportu') + 1,
      lines.findIndex((s) => s.startsWith('Razem do zapłaty'))
    );
    const amounts = options
      .map((s) => s.match(national) ?? s.match(panelCourier))
      .filter(Boolean)
      .map((m) => decimal(m[2]));
    assert.equal(value, Math.min(...amounts), 'Sprawdź tańszą dostawę kurierską');
    if (value === 0) assert(!options.some((s) => s.includes('Do darmowego transportu brakuje')));
  }
  const totals = lines.filter((s) => s.startsWith('Razem do zapłaty'));
  const all = total + Math.round(value * 100);
  assert.deepEqual(totals, ['Razem do zapłaty (z VAT): ' + (all / 100).toFixed(2).replace('.', ',') + 'zł']);
  return {
    store,
    sourceUrl,
    currency,
    fetchedAt,
    products: products.sort((a, b) => a.sku.localeCompare(b.sku)),
    value,
    totalPLN: all / 100,
    mode: fee[1] === 'Kurier' ? 'panel' : fee[1] === 'Transport kurierem' ? 'courier' : 'bulky',
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [dir, cartFile] = process.argv.slice(2);
  assert(dir && cartFile);
  const base = records('models').filter((c) => c.cabinet && c.store === 'merkurymarket');
  assert(base.length && new Set(base.map((c) => c.sku)).size === base.length);
  const key = 'cabinet-offers';
  const previous = new Map(
    (existsSync(data + key + '.ts') ? records(key) : []).filter((c) => c.sku).map((c) => [c.sku, c])
  );
  const rows = [];
  const lookup = new Map();
  for (const c of base) {
    try {
      const file = join(dir, c.sku + '.json');
      const offer = cabinetObservation(c, JSON.parse(read(file)), previous.get(c.sku));
      lookup.set(c.sku, { ...c, ...offer });
      rows.push(offer);
    } catch (error) {
      throw new Error(c.sku + ' ' + error.message, { cause: error });
    }
  }
  assert(rows.length === base.length && rows.length >= previous.size && rows.length > 0);
  for (const [raw, reviewed] of [
    ['sinks', 'sink-offers'],
    ['taps', 'tap-offers'],
  ]) {
    const names = new Map(records(raw).map((c) => [c.sourceUrl, c.name]));
    for (const c of records(reviewed))
      if (c.store === 'merkurymarket' && names.has(c.sourceUrl))
        lookup.set(c.sku, { ...c, name: names.get(c.sourceUrl) });
  }
  const baskets = JSON.parse(read(cartFile)).map((o) => checkedCabinetBasket(o, lookup));
  const unique = new Set(baskets.map((o) => JSON.stringify([o.products, o.mode])));
  assert.equal(unique.size, baskets.length);
  const file = [
    '// Generated by scripts/designer-cabinet-offers.mjs. Gross amounts in PLN.',
    "import type { CabinetOffer, CabinetBasket } from '@/features/room-designer/reviewed-cabinets';",
    'export const CABINET_OFFERS: readonly CabinetOffer[] = [',
    ...rows.flatMap((c) => ['  // source: ' + c.sourceUrl, '  ' + JSON.stringify(c) + ',']),
    '];',
    'export const CABINET_BASKETS: readonly CabinetBasket[] = [',
    ...baskets.flatMap((c) => [
      '  // source: ' + c.sourceUrl + ' ' + c.products.map((p) => lookup.get(p.sku).sourceUrl).join(' '),
      '  ' + JSON.stringify(c) + ',',
    ]),
    '];',
    '',
  ];
  writeFileSync(data + key + '.ts', file.join('\n'));
  console.log({
    rows: rows.length,
    baskets: baskets.length,
    regional: rows.filter((c) => c.regional).length,
    changes: rows.filter((c) => c.priorValue).length,
  });
}
