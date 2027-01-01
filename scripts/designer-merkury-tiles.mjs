// Usage: node scripts/designer-merkury-tiles.mjs observations/ /path/to/przetargai/backend
// Only public SKU data captured with designer-merkury.mjs --tiles-by-code is accepted.
// Use the deployed parser for the same rules as price refresh. No network calls.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const [, , dir, backend] = process.argv;
const { sale } = createRequire(import.meta.url)(join(resolve(backend), 'src/services/remont-tile-sale.cjs'));
const ready = [],
  partial = [],
  check = [];
const numeric = (s) =>
  typeof s === 'string' && /^\d+(?:[.,]\d{1,5})?$/.test(s) ? Number(s.replace(',', '.')) : undefined;
const cents = (v) => Math.round(v * 100 + 1e-8);
const mismatch = (a, b) => a != null && b != null && Math.abs(a - b) > 0.00001;

for (const file of readdirSync(dir)
  .filter((p) => /^\d+\.json$/.test(p))
  .sort()) {
  const t = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  const { sku, article, name, image, observed, url, details: d } = t;
  if (
    file !== sku + '.json' ||
    !/^https:\/\/www\.merkurymarket\.pl\/produkt\/[^/?#]+,\d+\.html$/.test(url) ||
    !url.endsWith(',' + sku + '.html') ||
    !/^\d{5,10}$/.test(article) ||
    !name ||
    !Array.isArray(t.offers) ||
    !Number.isFinite(Date.parse(observed))
  )
    throw Error('Missing product identity ' + file);
  const floor = /podłog/.test(d.Przeznaczenie),
    wall = /ścian/.test(d.Przeznaczenie);
  if (!/do wewnątrz/.test(d.Zastosowanie) || (!floor && !wall) || t.disabled)
    throw Error('Review usage and availability ' + file);
  const use = floor && wall ? 'both' : floor ? 'floor' : 'wall';
  const wet = t.categories.includes('Płytki łazienkowe');
  const common = {
    sourceUrl: url,
    store: 'merkurymarket',
    sku,
    article,
    name,
    fetchedAt: observed.slice(0, 10),
    currency: 'PLN',
    image:
      image?.startsWith('https://www.merkurymarket.pl/') && image.includes('/sklep_oferta/' + sku + '/')
        ? image
        : undefined,
  };
  const w = numeric(d['Szerokość (cm)']),
    h = numeric(d['Długość (cm)']);
  const format = w >= 1 && h >= 1 && w <= 400 && h <= 400 ? [w, h] : undefined;
  const declared = numeric(d['Ilość m2 w opakowaniu']);
  const count = numeric(d['Ilość sztuk w opakowaniu']?.replace(/\s+szt\.?$/i, ''));
  const ordered = t.cart ? sale(t) : undefined;
  if (!t.cart) check.push(url);
  // A visible label is still a dated price when online ordering is unavailable.
  // Never infer a pack size from the ratio of two prices.
  const labelled = t.price?.match(/^([\d,]+) zł \/ (m2|szt) Cena jednostkowa: ([\d,]+) zł \/ op\.$/i);
  const posted = labelled?.[2].toLowerCase() === 'm2' ? numeric(labelled[1]) : undefined;
  const carton = ordered?.carton;
  const pieces = carton?.pieces;
  const piece = !!ordered?.piecePLN;
  const value = ordered?.packagePLN ?? ordered?.piecePLN ?? (!t.cart ? numeric(labelled?.[3]) : undefined);
  const pack = !piece ? (carton?.packM2 ?? declared) : undefined;
  const rate = carton?.priceM2 ?? posted;
  const footprint = (w * h * (count ?? Math.round((pack * 10000) / (w * h)))) / 10000;
  const inconsistent =
    mismatch(declared, carton?.packM2) ||
    mismatch(pieces, count) ||
    (t.cart && !ordered) ||
    (pack && rate && value && cents(pack * rate) !== cents(value)) ||
    (pack && count && format && Math.abs(pack - footprint) > Math.max(0.01, footprint * 0.045));
  const valid =
    pack >= 0.001 &&
    pack <= 100 &&
    format &&
    (count
      ? Number.isInteger(count) && count <= 1000
      : Math.abs(pack - footprint) <= Math.min(0.01, pack * 0.005));
  const info = pieces ? { unitsPerCarton: pieces, perPiecePLN: carton.priceEach } : undefined;
  if (valid && value && !inconsistent && !piece && (rate || pieces || ordered?.packagePLN)) {
    ready.push({
      ...common,
      widthCm: w,
      lengthCm: h,
      count: count ?? null,
      pack,
      use,
      colour: d.Kolor,
      look: d.Wzornictwo,
      finish: d.Powierzchnia,
      ...(!wet ? { dryOnly: true, wetUnknown: true } : {}),
      value,
      priceM2: rate ?? Number((value / pack).toFixed(6)),
      ...info,
    });
  } else {
    partial.push({
      ...common,
      value,
      unit: piece ? 'szt.' : 'opak.',
      soldByPiece: piece || undefined,
      usage: use,
      wet: wet || undefined,
      format,
      pack: (!inconsistent && pack) || undefined,
      priceM2: (!inconsistent && rate) || undefined,
      ...info,
      conflicting: inconsistent || undefined,
      ...(mismatch(declared, carton?.packM2) ? { tablePack: declared, orderPack: carton.packM2 } : {}),
    });
  }
}
if (!ready.length || !partial.length) throw Error('No usable sample');
const block = (tag, type, list) =>
  'export const ' +
  tag +
  ': readonly ' +
  type +
  '[] = [\n' +
  list.map((t) => '  // source: ' + (t.sourceUrl ?? t) + '\n  ' + JSON.stringify(t) + ',').join('\n') +
  '\n];\n';
const target = fileURLToPath(new URL('../artifacts/mobile/data/designer-merkury-tiles.ts', import.meta.url));
writeFileSync(
  target,
  '// Generated with scripts/designer-merkury-tiles.mjs from shop specifications and order options.\n' +
    "import type { TileFact } from '@/features/room-designer/retail-tiles';\nimport type { Carton } from '@/features/room-designer/cartons';\n" +
    block('MK_TILES', 'TileFact', ready) +
    block('MK_PARTIAL', 'Carton', partial) +
    block('MK_CHECK', 'string', check)
);
console.log({
  ready: ready.length,
  manual: partial.length,
  check: check.length,
  conflict: partial.filter((t) => t.conflicting).length,
  single: partial.filter((t) => t.soldByPiece).length,
  boxed: [...ready, ...partial].filter((t) => t.unitsPerCarton).length,
});
