// Convert an audited set of public Castorama product cards into a separate supplement.
// The input must be the full set, including retired SKUs and the observed sale-unit line.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { strict as assert } from 'node:assert';
const decimal = (s) => Number(s?.replace(',', '.'));
const positive = (x) => Number.isFinite(x) && x > 0;
const close = (a, b, tolerance) => Math.abs(a - b) <= tolerance + 1e-8;
export function priceLine(cost) {
  if (!Array.isArray(cost) || cost.length !== 1) return;
  // Only one explicit regular price or a clearly delimited previous / current price.
  const line = cost[0].replace(/^Oryginalna cena ([\d,]+ zł(?:\/ m²)?)~~\1~~ -\d{1,2}%/, '');
  const box = line.match(/^(\d+(?:,\d{1,2})?) zł \/ m²\s*(\d+(?:,\d{1,2})?) zł \/ opak\.$/);
  const sale = line.match(/^(\d+(?:,\d{1,2})?) zł \/ (szt|opak)\.(?:\s*(\d+(?:,\d{1,2})?) zł \/ m²)?$/);
  if (!box && !sale) return;
  const value = decimal(box ? box[2] : sale[1]);
  const rate = box ? decimal(box[1]) : sale?.[3] ? decimal(sale[3]) : undefined;
  if (!positive(value) || value >= 100000 || (rate != null && !positive(rate))) return;
  return { value, rate, byPiece: sale?.[2] === 'szt' };
}
export function classify(r) {
  const base = {
    sourceUrl: r.url,
    sku: r.sku,
    store: 'castorama',
    fetchedAt: r.date,
    currency: 'PLN',
    image: r.image,
    name: r.name,
  };
  const match = r.url?.match(/^https:\/\/www\.castorama\.pl\/[a-z0-9-]+\/(\d{13})_CAPL\.prd$/);
  assert(match && match[1] === r.sku && r.shop === 'castorama', 'Store / SKU mismatch');
  if (r.error) return;
  if (r.withdrawn === true) return { retired: r.url };
  if (!(r.ready === true || r.stationary === true || r.availabilityUnconfirmed === true)) return;
  assert(/^\d{4}-\d\d-\d\d$/.test(r.date) && r.name.trim() && r.name.length <= 240, 'Invalid provenance');
  if (r.image)
    assert(
      /^https:\/\/media2\.castorama\.pl\/is\/image\/CastoramaPL\//.test(r.image) &&
        r.image.includes('~' + r.sku + '_'),
      'Photo / SKU mismatch'
    );
  const sale = priceLine(r.cost);
  if (!sale) return;
  const { value, rate, byPiece } = sale;
  const { w, h, count } = r;
  const geometry = positive(w) && positive(h) && w <= 400 && h <= 400 && w >= 1 && h >= 1;
  const exact = geometry ? Math.round(w * h * 10000) / 100000000 : undefined;
  const format = geometry ? [w, h] : undefined;
  const external =
    (/zewn/i.test(r.area) && !/wewn|pomieszczeniach/i.test(r.area)) || /elewacyjna/i.test(r.type);
  const floor = /podłog/i.test(r.use || r.type || '');
  const wall = /ści(?:an|en)/i.test(r.use || r.type || '');
  const usage = external
    ? 'external'
    : floor && wall
      ? 'both'
      : floor
        ? 'floor'
        : wall
          ? 'wall'
          : 'unspecified';
  const wet = /dowolne pomieszczenie|łazienk/i.test(r.room || '') && !/wyjątkiem|suchych/i.test(r.room || '');
  const pack = positive(r.pack) && r.pack <= 100 ? r.pack : undefined;
  const partial = (conflicting = false) => ({
    partial: {
      ...base,
      value,
      priceM2: rate,
      unit: byPiece ? 'szt.' : 'opak.',
      usage,
      wet: wet || undefined,
      conflicting: conflicting || undefined,
      format,
      pack: byPiece ? undefined : pack,
      soldByPiece: byPiece || undefined,
    },
  });
  if (!geometry) return partial();
  let area, quantity, fromSize;
  if (byPiece) {
    // A sheet is one sale unit. The number of sheets in a shipping box is NOT a price multiplier.
    // Require the area to agree with the sheet size AND an independent retailer fact.
    const byRate = rate && close(value, rate * exact, 0.021);
    const one = pack && close(exact, pack, Math.min(0.001, exact * 0.01));
    const fullBox =
      pack &&
      Number.isInteger(count) &&
      count > 1 &&
      close(exact * count, pack, Math.min(0.005, pack * 0.01));
    if (pack && !one && !fullBox) return partial(true);
    if (one && (!rate || close(value, rate * pack, 0.021))) area = pack;
    else if (byRate) {
      area = exact;
      fromSize = true;
    } else if (!pack && rate && close(value, rate * exact, value * 0.01)) {
      area = exact;
      fromSize = true;
    } else return partial(!!rate);
    quantity = 1;
  } else {
    if (!pack || !rate) return partial();
    const pieces = count ?? Math.round(pack / exact);
    const tolerance = count == null ? Math.min(0.01, 0.005 * pack) : Math.max(0.01, exact * pieces * 0.045);
    if (
      !Number.isInteger(pieces) ||
      pieces < 1 ||
      pieces > 1000 ||
      !close(pack, exact * pieces, tolerance) ||
      !close(value, pack * rate, 0.021)
    )
      return partial(true);
    quantity = count ?? null;
    area = pack;
  }
  if (usage === 'unspecified' || usage === 'external') return partial();
  const actualRate = byPiece ? Math.round((value / area) * 100) / 100 : rate;
  if (!positive(actualRate) || area < 0.001 || area > 100) return partial(true);
  return {
    tile: {
      ...base,
      widthCm: w,
      lengthCm: h,
      count: quantity,
      pack: area,
      use: usage,
      colour: r.colour,
      look: r.look,
      finish: r.finish,
      dryOnly: !wet || undefined,
      wetUnknown: !wet || undefined,
      soldByPiece: byPiece || undefined,
      areaFromSize: fromSize,
      listedPriceM2: byPiece ? rate : undefined,
      value,
      priceM2: actualRate,
    },
  };
}
export function compile(input) {
  const seen = new Set(),
    tiles = [],
    partial = [],
    retired = [],
    stationary = [],
    unconfirmed = [];
  for (const raw of input.slice().sort((a, b) => a.sku.localeCompare(b.sku))) {
    assert(!seen.has(raw.sku), 'Duplicate SKU');
    seen.add(raw.sku);
    const c = classify(raw);
    if (!c) continue;
    if (c.retired) retired.push(c.retired);
    else {
      if (raw.stationary) stationary.push(raw.url);
      if (raw.availabilityUnconfirmed) unconfirmed.push(raw.url);
      if (c.tile) tiles.push(c.tile);
      else partial.push(c.partial);
    }
  }
  return { tiles, partial, retired, stationary, unconfirmed };
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { tiles, partial, retired, stationary, unconfirmed } = compile(
    JSON.parse(readFileSync(process.argv[2], 'utf8'))
  );
  assert(tiles.length && partial.length && retired.length, 'Missing verified input');
  const out = new URL('../artifacts/mobile/data/designer-cast-tiles.ts', import.meta.url);
  const block = (name, type, rows) => [
    'export const ' + name + ': readonly ' + type + '[] = [',
    ...rows.flatMap((r) => ['  // source: ' + (r.sourceUrl ?? r), '  ' + JSON.stringify(r) + ',']),
    '];',
  ];
  const lines = [
    '// Generated from Castorama product pages by scripts/designer-cast-tiles.mjs.',
    "import type { TileFact } from '@/features/room-designer/retail-tiles';",
    "import type { Carton } from '@/features/room-designer/cartons';",
    ...block('CAST_TILES', 'TileFact', tiles),
    ...block('CAST_PARTIAL', 'Carton', partial),
    ...block('CAST_RETIRED', 'string', retired),
    ...block('CAST_IN_STORE', 'string', stationary),
    ...block('CAST_CHECK', 'string', unconfirmed),
    '',
  ];
  if (existsSync(out)) {
    const current = readFileSync(out, 'utf8');
    for (const [, url] of current.matchAll(/\/\/ source: (https:\S+)/g))
      assert(lines.includes('  // source: ' + url), 'Missing previously reviewed card ' + url);
  }
  writeFileSync(out, lines.join('\n'));
  console.log({
    ready: tiles.length,
    pieces: tiles.filter((t) => t.soldByPiece).length,
    areaOnly: tiles.filter((t) => t.count == null).length,
    partial: partial.length,
    conflict: partial.filter((t) => t.conflicting).length,
    retired: retired.length,
    stationary: stationary.length,
    unconfirmed: unconfirmed.length,
  });
}
