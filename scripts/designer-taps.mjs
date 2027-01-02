// Import individually verified kitchen tap cards only. Review height and reach
// independently in the shop's technical table. Never use packaging dimensions.
import { readFileSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { productPaths } from '../artifacts/mobile/features/room-designer/product-link.ts';
const [cards, photos] = process.argv.slice(2);
const list = JSON.parse(readFileSync(cards, 'utf8'));
const checked = JSON.parse(readFileSync(photos, 'utf8'));
const file = new URL('../artifacts/mobile/data/designer-taps.ts', import.meta.url);
const table = new Map();
const hosts = {
  merkurymarket: 'www.merkurymarket.pl',
  bricomarche: 'api.bricomarche.pl',
  castorama: 'media2.castorama.pl',
  leroymerlin: 'media.adeo.com',
};
for (const row of list) {
  const {
    sku,
    store,
    sourceUrl,
    name,
    image,
    ean,
    article,
    fetchedAt,
    currency,
    heightMm,
    reachMm,
    value,
    colour,
    spout,
    singleHole,
  } = row;
  const code = store + ':' + sku;
  assert(!table.has(code), 'duplicate ' + code);
  const match = sourceUrl.match(productPaths[store]);
  assert(match && (match[2] ?? match[1]) === sku, code);
  assert.match(name, /bateria.*(zlew|kuchen)/i);
  assert(!/ścienn|umywalk|podgrze|[<>\n\r]/i.test(name), name);
  assert.equal(currency, 'PLN');
  assert.match(fetchedAt, /^\d{4}-\d\d-\d\d$/);
  assert.equal(new Date(fetchedAt).toISOString().slice(0, 10), fetchedAt);
  if (value != null)
    assert.ok(Number.isFinite(value) && value > 0 && value <= 100000 && Number(value.toFixed(2)) === value);
  if (heightMm != null) assert.ok(Number.isInteger(heightMm) && heightMm >= 75 && heightMm <= 740, code);
  if (reachMm != null) assert.ok(Number.isInteger(reachMm) && reachMm >= 55 && reachMm <= 435, code);
  if (singleHole != null) assert.equal(singleHole, true);
  for (const field of [colour, spout])
    if (field) assert(typeof field === 'string' && field.length <= 80 && !/[<>\n\r]/.test(field));
  if (ean != null) assert.match(ean, /^\d{8,14}$/);
  if (article != null) {
    assert.equal(store, 'merkurymarket');
    assert.match(article, /^\d{7}$/);
  }
  assert.equal(new URL(image).origin, 'https://' + hosts[store]);
  if (store === 'castorama') assert(image.includes('~' + sku + '_'));
  assert.equal(checked[sourceUrl], image, code);
  table.set(code, {
    store,
    sku,
    sourceUrl,
    name,
    image,
    ean,
    article,
    fetchedAt,
    currency,
    value,
    heightMm: heightMm ?? undefined,
    reachMm: reachMm ?? undefined,
    colour,
    spout,
    singleHole,
  });
}
assert(table.size);
const sorted = [...table.keys()].sort().map((key) => table.get(key));
writeFileSync(
  file,
  [
    '// Public shop cards. Only the overall height and spout reach refer to the product.',
    "import type { TapCard } from '@/features/room-designer/tap-products';",
    'export const KITCHEN_TAPS: readonly TapCard[] = [',
    ...sorted.map((p) => '  // source: ' + p.sourceUrl + '\n  ' + JSON.stringify(p) + ','),
    '];',
    '',
  ].join('\n')
);
for (const store of Object.keys(hosts)) {
  const a = sorted.filter((v) => v.store === store);
  console.log(
    store,
    a.length,
    'priced',
    a.filter((v) => v.value).length,
    'height',
    a.filter((v) => v.heightMm).length,
    'reach',
    a.filter((v) => v.reachMm).length
  );
}
