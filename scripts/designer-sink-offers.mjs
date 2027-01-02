// Input: public primary offers (designer-merkury.mjs --delivery plus reviewed
// excerpts for Castorama, Leroy Merlin and Bricomarché). Keep the original
// front/side geometry and original unit. Reject a partial refresh atomically.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const decimal = (s) => Number(s.replace(/\s+/g, '').replace(',', '.'));
const cities = [
  'Bielsko-Biała',
  'Chrzanów',
  'Cieszyn',
  'Dębica',
  'Jarosław',
  'Jasło',
  'Kielce',
  'Kraków',
  'Krosno',
  'Mielec',
  'Nowy Sącz',
  'Nowy Targ',
  'Tychy',
  'Rybnik',
  'Rzeszów',
  'Sanok',
  'Tarnobrzeg',
  'Tarnów',
  'Żywiec',
  'Zamość',
];
const local = [
  ...['małopolskiego', 'podkarpackiego', 'świetokrzyskiego'].map((s) => 'na terenie woj. ' + s + ' - 99 zł'),
  ...cities.map(
    (s) =>
      'na terenie miasta: ' +
      s +
      ', powyżej ' +
      (['Kraków', 'Tychy'].includes(s) ? 2000 : 3000) +
      ' zł dostawa GRATIS! - 45 zł'
  ),
];
export function hasLocalTransport(delivery) {
  return local.every((s) => delivery.includes(s));
}
function market(c, row, p) {
  const x = row.sinkOffer;
  assert.equal(row.url, c.sourceUrl);
  assert.equal(row.sku, c.sku);
  assert.equal(row.name, c.name);
  assert.equal(row.price, x.price);
  assert.equal(x.article, 'Kod produktu: ' + row.article);
  assert.match(row.article, /^\d+$/);
  for (const [name, v] of [
    ['Szerokość (mm)', c.widthCm],
    ['Długość (mm)', c.depthCm],
  ]) {
    assert(row.details[name]);
    assert.equal(decimal(row.details[name]) / 10, v);
  }
  const min = row.details['Minimalna szerokość szafki (cm)'];
  assert.equal(min == null ? undefined : decimal(min), c.minCm);
  if (c.siphon)
    assert(
      ['tak', 'z korkiem automatycznym', '90 mm z wyciąganym sitkiem'].includes(
        row.details['Syfon w komplecie']
      )
    );
  if (row.details.Ociekacz != null) assert.equal(row.details.Ociekacz, c.drainer ? 'tak' : 'nie');
  const tap = row.details['Bateria w zestawie'];
  if (tap != null || c.tap != null) assert.equal(tap, c.tap == null ? 'nie dotyczy' : c.tap ? 'tak' : 'nie');
  const price = x.price.match(/^(\d+,\d\d) ZŁ \/ (szt|kpl)$/);
  assert.equal(price?.[2] + '.', p.unit);
  assert.equal(x.total, price[1] + ' ZŁ');
  assert.equal(row.currentTotal, price[1]);
  assert(row.cart && !row.disabled && x.cart === '[Button: do koszyka]');
  assert.match(x.status, /^Dostępność: Produkt (?:na zamówienie|dostępny)$/);
  const days = x.time.match(/^Czas realizacji: do ([1-9]\d?) dni roboczych$/);
  const fees = row.delivery.filter((s) => s.startsWith('Transport kurierem'));
  assert.deepEqual(fees, [x.shipping.slice(2)]);
  const courier = fees[0].match(/^Transport kurierem \(dostawa na terenie Polski\) - (\d+(?:\.\d\d)?) zł$/);
  assert(days && courier && decimal(courier[1]) > 0);
  const bulky = row.delivery.filter((s) => s.startsWith('Kurier wielkogabarytowy'));
  if (bulky.length) assert.deepEqual(bulky, ['Kurier wielkogabarytowy (dostawa na terenie Polski) - 99 zł']);
  return {
    ...p,
    value: decimal(price[1]),
    article: row.article,
    singlePLN: decimal(courier[1]),
    ...(bulky.length ? { bulkyPLN: 99 } : {}),
    regional: hasLocalTransport(row.delivery),
    leadDays: Number(days[1]),
    onRequest: x.status.endsWith('na zamówienie'),
  };
}
function primary(c, x, p) {
  assert.equal(x.store, c.store);
  assert.equal(p.unit, 'szt.');
  if (c.store === 'leroymerlin') {
    assert.equal(x.article, 'Numer artykułu: ' + c.sku + ' ' + c.sku);
    assert.equal(x.cart, 'Dodaj do koszyka');
    const value = decimal(x.price.match(/^## ([\d ]+(?:,\d\d)?) PLN$/)[1]);
    const sale = x.sale.match(/^([\d ,]+) zł(?: \/ szt\.)? Sprzedany ([\d ,]+) zł(?: za szt\.)?$/);
    assert.equal(decimal(sale[1]), value);
    assert.equal(decimal(sale[2]), value);
    const seller = x.seller.match(
      /^(?:Image: Leroy Merlin )?Sprzedawane i wysyłane przez (LEROY MERLIN|Prima Gran)$/
    )[1];
    const rate = x.shipping.match(/^W (\d+) dni robocz(?:e|ych) do domu od (bezpłatnie|\d+,\d\d zł)$/);
    const includesTap = /\+ Bateria(?: \d+x\d+cm)? \+ Syfon/i.test(x.title);
    if (includesTap) assert.match(x.tapModel, /^Bateria (?:kuchenna 0501|BW6020)$/);
    return {
      ...p,
      ...(includesTap ? { includedTap: x.tapModel } : {}),
      value,
      ...(seller === 'LEROY MERLIN' ? {} : { seller }),
      leadDays: Number(rate[1]),
      fromPLN: rate[2] === 'bezpłatnie' ? 0 : decimal(rate[2].split(' ')[0]),
    };
  }
  if (c.store === 'castorama') {
    assert.match(c.name, /1 szt\.$/);
    if (!x.cart && !x.seller && !x.price) return { ...p, verifySeller: true, verifyStock: true };
    assert.equal(x.cart, '[Input]Dodaj do koszyka');
    assert.equal(x.seller, 'Sprzedaje i wysyła przedsiębiorca: Primagran');
    return { ...p, value: decimal(x.price.match(/^(\d+,\d\d) zł$/)[1]), seller: 'Primagran' };
  }
  assert.equal(c.store, 'bricomarche');
  assert.equal(x.cart, 'Kup teraz');
  assert.match(x.status, /^(?:Dostępny|Niedostępny)$/);
  if (!x.price || x.status !== 'Dostępny') return { ...p, verifyStock: true };
  return { ...p, value: decimal(x.price.match(/^(\d+ \.\d\d) zł \/ szt\.$/)[1]) };
}
export function sinkObservation(c, row, old = c) {
  const x = c.store === 'merkurymarket' ? row.sinkOffer : row;
  const { sku, store, sourceUrl } = c;
  assert.equal(x.sourceUrl, sourceUrl);
  assert.equal(old.sourceUrl, sourceUrl);
  assert.equal(x.sku, sku);
  assert.equal(x.title, '# ' + c.name);
  assert.match(x.fetchedAt, /^20\d\d-\d\d-\d\d$/);
  assert.equal(new Date(x.fetchedAt).toISOString().slice(0, 10), x.fetchedAt);
  assert(x.fetchedAt >= old.fetchedAt && x.fetchedAt >= c.fetchedAt);
  const p = { store, sku, sourceUrl, fetchedAt: x.fetchedAt, currency: 'PLN', unit: c.kit ? 'kpl.' : 'szt.' };
  const offer = store === 'merkurymarket' ? market(c, row, p) : primary(c, x, p);
  if (offer.verifyStock) return offer;
  assert(Number.isFinite(offer.value) && offer.value > 0);
  if (old.value != null && (!old.unit || old.unit === offer.unit) && old.seller === offer.seller) {
    if (old.value !== offer.value && old.fetchedAt < x.fetchedAt)
      return { ...offer, priorValue: old.value, priorAt: old.fetchedAt };
    if (old.priorValue && old.value === offer.value)
      return { ...offer, priorValue: old.priorValue, priorAt: old.priorAt };
  }
  return offer;
}
const file = (path) => readFileSync(path, 'utf8').replace(/^\uFEFF/, '');
const cards = (path) =>
  file(path)
    .split(/\r?\n/)
    .filter((s) => s.trim().startsWith('{'))
    .map((s) => JSON.parse(s.trim().replace(/,$/, '')));
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [dir, rest] = process.argv.slice(2);
  const data = 'artifacts/mobile/data/';
  const output = data + 'designer-sink-offers.ts';
  const base = cards(data + 'designer-sinks.ts');
  let previous = [];
  try {
    previous = cards(output);
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  const before = new Map(previous.map((c) => [c.sourceUrl, c]));
  const other = JSON.parse(file(rest));
  const sources = new Map(other.map((c) => [c.sourceUrl, c]));
  assert.equal(sources.size, other.length);
  assert(base.length && new Set(base.map((c) => c.store + ':' + c.sku)).size === base.length);
  const rows = base.map((c) => {
    try {
      const input =
        c.store === 'merkurymarket' ? JSON.parse(file(join(dir, c.sku + '.json'))) : sources.get(c.sourceUrl);
      return sinkObservation(c, input, before.get(c.sourceUrl));
    } catch (error) {
      throw new Error(c.sku + ' ' + error.message, { cause: error });
    }
  });
  const result = [
    '// Generated by scripts/designer-sink-offers.mjs. PLN per declared sale unit.',
    "import type { SinkOffer } from '@/features/room-designer/reviewed-sinks';",
    'export const SINK_OFFERS: readonly SinkOffer[] = [',
    ...rows.flatMap((c) => ['  // source: ' + c.sourceUrl, '  ' + JSON.stringify(c) + ',']),
    '];',
    '',
  ];
  writeFileSync(output, result.join('\n'));
  for (const field of [
    'value',
    'regional',
    'singlePLN',
    'bulkyPLN',
    'seller',
    'fromPLN',
    'verifyStock',
    'priorValue',
  ])
    console.log(field, rows.filter((c) => c[field] != null && c[field] !== false).length);
}
