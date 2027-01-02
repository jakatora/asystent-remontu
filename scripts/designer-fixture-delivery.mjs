// Public product snapshots from designer-merkury.mjs --delivery, one JSON per SKU.
// Run: node scripts/designer-fixture-delivery.mjs <directory> [--preview]
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { cities, matchesTransport, transport } from './designer-bedroom.mjs';

const data = (file) => new URL('../artifacts/mobile/data/' + file, import.meta.url);
const target = data('designer-fixture-delivery.ts');
const readCards = (path) =>
  readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .filter((s) => /^  \{.*\},$/.test(s))
    .map((s) => JSON.parse(s.trim().slice(0, -1)));
const kinds = new Set(['sofa', 'wardrobe', 'dresser', 'dining-table', 'bed', 'shower']);

// Only the explicit nationwide per-piece tariff may be multiplied by quantity.
// source: https://www.merkurymarket.pl/koszty-dostawy/
export function fixtureRate(t, card) {
  if (
    !card ||
    !kinds.has(card.kind) ||
    card.store !== 'merkurymarket' ||
    card.currency !== 'PLN' ||
    card.kitUnit ||
    !/^\d+$/.test(card.sku) ||
    !/^https:\/\/www\.merkurymarket\.pl\/produkt\/[^/?#,\s]+,\d+\.html$/.test(card.sourceUrl) ||
    !card.sourceUrl.endsWith(',' + card.sku + '.html') ||
    !/^\d{5,10}$/.test(t?.article) ||
    (card.article != null && card.article !== t.article) ||
    t.cart !== true ||
    t.disabled !== false ||
    !Array.isArray(t.delivery) ||
    !t.delivery.every((line) => typeof line === 'string') ||
    typeof t.price !== 'string' ||
    typeof t.name !== 'string' ||
    !Number.isFinite(Date.parse(t.observed)) ||
    new Date(t.observed).toISOString() !== t.observed ||
    !Number.isFinite(card.value) ||
    card.value <= 0
  )
    return;
  const checked = { ...card, article: t.article };
  if (!matchesTransport(t, checked)) return;
  const { regional: advertised, bulkyPLN } = transport(t, checked);
  const cityMatches = (city) => {
    const prefix = 'na terenie miasta: ' + city + ',';
    const rows = t.delivery.filter((line) => line.startsWith(prefix));
    const threshold = city === 'Kraków' || city === 'Tychy' ? 2000 : 3000;
    const cost = card.value > threshold ? 0 : 45;
    return (
      rows.length === 1 &&
      rows[0] === prefix + ' powyżej ' + threshold + ' zł dostawa GRATIS! - ' + cost + ' zł'
    );
  };
  const regional = advertised && cities.every(cityMatches);
  // A standard rate on a single product page covers one item only. More items may
  // change the pallet weight class, so this is never multiplied or pooled.
  const singlePLN =
    t.delivery.length === 1 && t.delivery[0] === 'Transport kurierem (dostawa na terenie Polski) - 119 zł'
      ? 119
      : undefined;
  if (!regional && !bulkyPLN && !singlePLN) return;
  const zamosc = regional && cityMatches('Zamość');
  const { sourceUrl, store, sku, value, currency, fetchedAt } = card;
  return {
    sourceUrl,
    store,
    sku,
    article: t.article,
    value,
    currency,
    fetchedAt,
    ...(regional ? { regional: true } : {}),
    ...(bulkyPLN ? { bulkyPLN } : {}),
    ...(singlePLN ? { singlePLN } : {}),
    ...(zamosc ? { zamosc: true } : {}),
  };
}

export function buildRates(dir) {
  const fixtures = new Map();
  for (const path of ['designer-models.ts', 'designer-partial-models.ts']) {
    for (const c of readCards(data(path))) {
      if (c.store !== 'merkurymarket' || !kinds.has(c.kind)) continue;
      if (fixtures.has(c.sku)) throw Error('Ambiguous model ' + c.sku);
      fixtures.set(c.sku, c);
    }
  }
  const rows = [],
    skipped = [];
  for (const file of readdirSync(dir)
    .filter((s) => /^\d+\.json$/.test(s))
    .sort()) {
    const t = JSON.parse(readFileSync(join(dir, file), 'utf8'));
    if (file !== t.sku + '.json') throw Error('Mismatched file ' + file);
    const rate = fixtureRate(t, fixtures.get(t.sku));
    if (rate) rows.push(rate);
    else skipped.push(t.sku);
  }
  if (!rows.length) throw Error('No matching product and delivery records');
  return { rows, skipped };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { rows, skipped } = buildRates(process.argv[2]);
  const national = rows.filter((p) => p.bulkyPLN);
  console.log({
    verified: rows.length,
    regional: rows.filter((p) => p.regional).length,
    national: national.length,
    single: rows.filter((p) => p.singlePLN).length,
    zamosc: rows.filter((p) => p.zamosc).length,
    byRate: Object.fromEntries(
      Object.entries(Object.groupBy(national, (p) => p.bulkyPLN)).map(([k, v]) => [k, v.length])
    ),
    skipped,
  });
  if (!process.argv.includes('--preview')) {
    if (existsSync(target)) {
      const current = new Set(rows.map((p) => p.sku));
      const missing = readCards(target).filter((c) => !current.has(c.sku));
      if (missing.length)
        throw Error('Refresh incomplete. Review missing SKUs: ' + missing.map((p) => p.sku).join(', '));
    }
    const header = [
      '// Generated by scripts/designer-fixture-delivery.mjs. Product and shipping values in PLN.',
      '// source: https://www.merkurymarket.pl/koszty-dostawy/',
      'export const FIXTURE_DELIVERY: readonly {',
      "  sourceUrl: string; store: 'merkurymarket'; sku: string; article: string;",
      "  value: number; currency: 'PLN'; fetchedAt: string; regional?: boolean; bulkyPLN?: number;",
      '  singlePLN?: number; zamosc?: true;',
      '}[] = [',
    ];
    writeFileSync(
      target,
      [
        ...header,
        ...rows.flatMap((p) => ['  // source: ' + p.sourceUrl, '  ' + JSON.stringify(p) + ',']),
        '];',
        '',
      ].join('\n')
    );
  }
}
