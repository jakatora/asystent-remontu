// Input: public page observations (SKU, label, colour, actual sizes, seller,
// sale unit, amount, PLN, retrieval date). Never reuse an offer for a variant.
import { readFileSync, writeFileSync } from 'node:fs';
const items = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const ready = [],
  manual = [],
  seen = new Set();
for (const t of items) {
  const {
    sku,
    url,
    name,
    image,
    w,
    h,
    pack,
    use,
    wet,
    finish,
    colour,
    look,
    pricePack,
    priceEach,
    priceM,
    count,
    date,
    seller,
    shape,
  } = t;
  if (!date || !t.available || !w || !h || (!pricePack && !priceEach) || !name || !seller) continue;
  if (
    t.shop !== 'leroymerlin' ||
    !url.startsWith('https://www.leroymerlin.pl/produkty/') ||
    !/^\d{8}$/.test(sku) ||
    !url.endsWith('-' + sku + '.html') ||
    !/^\d\d\d\d-\d\d-\d\d$/.test(date) ||
    !Number.isFinite(Date.parse(date)) ||
    !Number.isFinite(w) ||
    !Number.isFinite(h) ||
    w < 1 ||
    h < 1 ||
    w > 400 ||
    h > 400 ||
    !Number.isFinite(pricePack ?? priceEach) ||
    (pricePack ?? priceEach) <= 0 ||
    (priceEach && pricePack) ||
    seen.has(sku)
  )
    throw Error('Check SKU and sale unit ' + sku);
  if (seller !== 'LEROY MERLIN' && (!t.online || seller.length > 40 || /[【】\r\n]/.test(seller))) continue;
  seen.add(sku);
  const common = {
    sourceUrl: url,
    store: 'leroymerlin',
    sku,
    name,
    image: image?.startsWith('https://media.adeo.com/') ? image : undefined,
    fetchedAt: date,
    currency: 'PLN',
    value: pricePack ?? priceEach,
    onlineSeller: t.online ? seller : undefined,
  };
  const floor = /podłog/i.test(use),
    wall = /ścian/i.test(use);
  const usage =
    /zewnętrz/i.test(use) && !/wewnętrz/i.test(use)
      ? 'external'
      : floor && wall
        ? 'both'
        : floor
          ? 'floor'
          : wall
            ? 'wall'
            : 'unspecified';
  const n = count ?? Math.round((pack * 10000) / w / h);
  const expected = (w * h * n) / 10000;
  const inconsistent =
    pack &&
    ((priceM && Math.abs(priceM * pack - pricePack) > 0.02) ||
      (count && Math.abs(expected - pack) > 0.00501));
  const rectangle = /^(Kwadratowy|Prostokątny)$/i.test(shape);
  const valid =
    rectangle &&
    pack >= 0.001 &&
    pack <= 100 &&
    Number.isInteger(n) &&
    n >= 1 &&
    n <= 1000 &&
    Math.abs(expected - pack) <= Math.min(0.01, 0.005 * pack) + 1e-10 &&
    !inconsistent;
  if (valid && pricePack && ['both', 'floor', 'wall'].includes(usage)) {
    ready.push({
      ...common,
      widthCm: w,
      lengthCm: h,
      count: count ?? null,
      pack,
      use: usage,
      colour,
      look,
      finish,
      ...(wet === 'Tak' ? {} : { dryOnly: true, wetUnknown: wet !== 'Nie' || undefined }),
      priceM2: priceM ?? Number((pricePack / pack).toFixed(6)),
    });
  } else {
    manual.push({
      ...common,
      format: [w, h],
      unit: priceEach ? 'szt.' : 'opak.',
      soldByPiece: priceEach ? true : undefined,
      irregular: !rectangle || undefined,
      usage,
      wet: wet === 'Tak' || undefined,
      conflicting: !!inconsistent || undefined,
      pack: !inconsistent && !priceEach ? pack : undefined,
      priceM2: priceM ?? undefined,
    });
  }
}
function section(name, type, records) {
  return (
    'export const ' +
    name +
    ': readonly ' +
    type +
    '[] = [\n' +
    records.map((t) => '  // source: ' + t.sourceUrl + '\n  ' + JSON.stringify(t) + ',').join('\n') +
    '\n];\n'
  );
}
if (!ready.length || !manual.length) throw Error('Incomplete source');
writeFileSync(
  new URL('../artifacts/mobile/data/designer-lm-offers.ts', import.meta.url),
  '// Generated from seller-specific product cards with scripts/designer-lm-offers.mjs.\n' +
    "import type { TileFact } from '@/features/room-designer/retail-tiles';\nimport type { Carton } from '@/features/room-designer/cartons';\n" +
    section('LM_TILES', 'TileFact', ready) +
    section('LM_PARTIAL', 'Carton', manual)
);
console.log({
  ready: ready.length,
  manual: manual.length,
  online: [...ready, ...manual].filter((t) => t.onlineSeller).length,
});
