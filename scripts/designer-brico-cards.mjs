// Merge verified observations from official category and product cards.
// node scripts/designer-brico-cards.mjs observations.json verified-picture-urls.json
// An empty verified image map is allowed. No remote URLs are fetched by the importer.
import { readFileSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const linksFile = new URL('../artifacts/mobile/data/designer-links.json', import.meta.url);
const pricesFile = new URL('../artifacts/mobile/data/designer-shop-prices.ts', import.meta.url);
const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
const cards = json(linksFile);
const source = readFileSync(pricesFile, 'utf8').replace(/\r/g, '');
const marker = source.includes('const batch0:')
  ? 'const batch0: readonly ShopPrice[] = [\n'
  : 'export const SHOP_PRICES: readonly ShopPrice[] = [\n';
const [header, list] = source.split(marker);
assert.ok(list?.trimEnd().endsWith('];'));
const oldPrices = list
  .split('\n')
  .filter((line) => line.trim().startsWith('{'))
  .map((line) => JSON.parse(line.trim().replace(/,$/, '')));
assert.ok(oldPrices.length > 0 && list.match(/\/\/ source: /g)?.length === oldPrices.length);
const prices = new Map(oldPrices.map((item) => [item.sourceUrl, item]));
assert.equal(prices.size, oldPrices.length);
const rows = json(process.argv[2]);
const images = json(process.argv[3]);
assert.ok(Array.isArray(rows) && rows.length);
function validGtin(s) {
  return (
    typeof s === 'string' &&
    /^(?:\d{8}|\d{12,14})$/.test(s) &&
    Array.from(s)
      .reverse()
      .reduce((sum, digit, i) => sum + Number(digit) * (i % 2 ? 3 : 1), 0) %
      10 ===
      0
  );
}
for (const row of rows) {
  const { name, sourceUrl, category, image, ean, value, unit, fetchedAt } = row;
  assert.match(sourceUrl, /^https:\/\/www\.bricomarche\.pl\/[a-z0-9]+-[a-z0-9-]+$/);
  assert.match(category, /^https:\/\/www\.bricomarche\.pl\/[a-z0-9-]+(?:\/[a-z0-9-]+(?:,-[a-z0-9-]+)*)+$/);
  assert.ok(typeof name === 'string' && name.trim() && !/[\n\r<>]/.test(name));
  const card = cards[sourceUrl] ?? { name, category };
  if (ean && validGtin(ean)) {
    assert.ok(!card.ean || card.ean === ean, 'Conflicting EAN on ' + sourceUrl);
    card.ean = ean;
  }
  if (image && images[sourceUrl] === image) {
    assert.match(
      image,
      /^https:\/\/api\.bricomarche\.pl\/api\/images\/[a-z0-9_/-]+\.(?:png|webp|jpg|jpeg)$/i
    );
    card.image = image;
  }
  cards[sourceUrl] = card;
  if (value == null) continue;
  assert.ok(Number.isFinite(value) && value > 0 && value <= 100000 && value === Number(value.toFixed(2)));
  assert.ok(['szt.', 'opak.'].includes(unit));
  assert.match(fetchedAt, /^\d{4}-\d\d-\d\d$/);
  assert.equal(new Date(fetchedAt).toISOString().slice(0, 10), fetchedAt);
  const old = prices.get(sourceUrl);
  if (old && old.fetchedAt > fetchedAt) continue;
  assert.ok(
    !old || (unit === old.unit && (old.fetchedAt !== fetchedAt || value === old.value)),
    'Conflicting price on ' + sourceUrl
  );
  prices.set(sourceUrl, {
    store: 'bricomarche',
    sku: sourceUrl.split('/').pop(),
    sourceUrl,
    currency: 'PLN',
    unit,
    value,
    fetchedAt,
  });
}
const sorted = [...prices.keys()]
  .sort()
  .map((url) => '  // source: ' + url + '\n  ' + JSON.stringify(prices.get(url)) + ',\n');
const batches = [];
const names = [];
for (let i = 0; i < sorted.length; i += 320) {
  const name = 'batch' + names.length;
  names.push('...' + name);
  batches.push('const ' + name + ': readonly ShopPrice[] = [\n' + sorted.slice(i, i + 320).join('') + '];\n');
}
writeFileSync(linksFile, JSON.stringify(cards, null, 2) + '\n');
writeFileSync(
  pricesFile,
  header + batches.join('') + 'export const SHOP_PRICES: readonly ShopPrice[] = [' + names.join(', ') + '];\n'
);
const products = Object.values(cards);
console.log({
  cards: products.length,
  categories: new Set(products.map((c) => c.category)).size,
  images: products.filter((c) => c.image).length,
  eans: products.filter((c) => c.ean).length,
  prices: prices.size,
});
