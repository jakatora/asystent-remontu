// Rebuild the offline offer list using observations from product specification tables.
// node scripts/designer-openings.mjs observations.json [more.json ...]
// Each file requires a sibling checked-<filename> photo status map keyed by the product URL.
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import assert from 'node:assert/strict';
import { parseProductLink } from '../artifacts/mobile/features/room-designer/product-link.ts';
const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
const base = new URL('../artifacts/mobile/data/', import.meta.url);
const links = json(new URL('designer-links.json', base));
const known = new Map(
  readFileSync(new URL('designer-shop-prices.ts', base), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.startsWith('  {'))
    .map((l) => JSON.parse(l.trim().slice(0, -1)))
    .map((p) => [p.sourceUrl, p])
);
const hosts = {
  merkurymarket: 'www.merkurymarket.pl',
  bricomarche: 'api.bricomarche.pl',
  leroymerlin: 'media.adeo.com',
  castorama: 'media2.castorama.pl',
};
const unique = new Map();
const dimension = (mm, min = 200) => Number.isInteger(mm) && mm >= min && mm <= 3400;
for (const file of process.argv.slice(2)) {
  const status = json(join(dirname(file), 'checked-' + basename(file)));
  for (const obs of json(file)) {
    const {
      sourceUrl,
      store,
      sku,
      kind,
      name,
      value,
      fetchedAt,
      widthMm,
      heightMm,
      openingWidth,
      openingHeight,
    } = obs;
    const link = parseProductLink(sourceUrl);
    assert.ok(
      link && link.sku === sku && link.url === sourceUrl && link.store === store,
      'Invalid link ' + sourceUrl
    );
    assert.ok(
      kind === 'door' ? /^(drzwi wewn|skrzydło )/i.test(name) : kind === 'window' && /^okno /i.test(name)
    );
    assert.ok(
      !/[<>\n\r]/.test(name) &&
        name.length <= 230 &&
        dimension(widthMm) &&
        dimension(heightMm, kind === 'door' ? 1500 : 200)
    );
    assert.equal(new Date(fetchedAt).toISOString().slice(0, 10), fetchedAt);
    assert.equal(obs.currency, 'PLN');
    assert.ok(
      value == null ||
        (Number.isFinite(value) && value > 0 && value <= 100000 && Number(value.toFixed(2)) === value)
    );
    if (openingWidth != null || openingHeight != null) {
      assert.ok(
        dimension(openingWidth, widthMm) && dimension(openingHeight, heightMm) && store === 'merkurymarket'
      );
    }
    const card = links[sourceUrl],
      price = known.get(sourceUrl);
    if (price?.unit === 'szt.' && price.fetchedAt >= fetchedAt) {
      if (price.fetchedAt === fetchedAt && value != null) assert.equal(price.value, value);
      obs.value = price.value;
      obs.fetchedAt = price.fetchedAt;
    }
    if (obs.ean && card?.ean) assert.equal(obs.ean, card.ean);
    if (obs.ean) assert.match(obs.ean, /^\d{8,14}$/);
    if (obs.code) assert.match(obs.code, /^\d{4,16}$/);
    if (obs.direction) assert.ok(obs.direction.length <= 80 && !/[<>【]/.test(obs.direction));
    const image = obs.image ?? card?.image;
    if (
      image &&
      status[sourceUrl] === 'ok' &&
      image.startsWith('https://' + hosts[store] + '/') &&
      (store !== 'castorama' || image.includes('~' + sku + '_'))
    )
      obs.image = image;
    else delete obs.image;
    const key = store + ':' + sku;
    assert.ok(!unique.has(key), 'Duplicate ' + key);
    unique.set(key, obs);
  }
}
assert.ok(unique.size);
const products = [...unique.values()].sort((a, b) => a.sourceUrl.localeCompare(b.sourceUrl, 'en'));
const lines = products.map((p) => '  // source: ' + p.sourceUrl + '\n  ' + JSON.stringify(p) + ',');
const out = [
  '// Generated with scripts/designer-openings.mjs. PLN per item from dated product cards.',
  "import type { OpeningProduct } from '@/features/room-designer/opening-products';",
  'export const OPENING_MODELS: readonly OpeningProduct[] = [',
  ...lines,
  '];',
  '',
];
writeFileSync(new URL('designer-openings.ts', base), out.join('\n'));
for (const store of [...Object.keys(hosts), 'all']) {
  const group = products.filter((p) => p.store === store || store === 'all');
  console.log(
    store,
    group.length,
    'doors',
    group.filter((p) => p.kind === 'door').length,
    'images',
    group.filter((p) => p.image).length,
    'prices',
    group.filter((p) => p.value).length,
    'mount',
    group.filter((p) => p.openingWidth).length
  );
}
