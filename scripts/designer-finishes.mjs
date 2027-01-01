// Build an auditable set of tiles from observed shop fields. A title alone never qualifies.
// node scripts/designer-finishes.mjs <Merkury observations> [additional retailer facts.json]
// Existing rows in the source snapshot survive a partial import. Review and remove withdrawn items explicitly.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { productPaths } from '../artifacts/mobile/features/room-designer/product-link.ts';
const [dir, ...other] = process.argv.slice(2);
if (!dir) throw Error('Specify a snapshot directory');
const out = new URL('../artifacts/mobile/data/designer-finishes.ts', import.meta.url);
const existing = new Map();
if (existsSync(out)) {
  for (const line of readFileSync(out, 'utf8').split('\n')) {
    if (!line.startsWith('  {')) continue;
    const fact = JSON.parse(line.trim().replace(/,$/, ''));
    existing.set(fact.sourceUrl, fact);
  }
  if (!existing.size) throw Error('Cannot read the previous snapshot');
}
const decimal = (v) => (typeof v === 'string' && /^\d+(?:[,.]\d+)?$/.test(v) ? Number(v.replace(',', '.')) : null);
const counts = {};
const skip = (why) => {
  counts[why] = (counts[why] ?? 0) + 1;
};
function add(row) {
  const { shop, sku, url, name, image, date, w, h, count, pack, priceM, pricePack, ean } = row;
  const match = Object.hasOwn(productPaths, shop) && url.match(productPaths[shop]);
  if (!match || (match[2] ?? match[1]) !== sku || !/^\d{4}-\d\d-\d\d$/.test(date) || !name?.trim())
    throw Error('Invalid source ' + url);
  const use = row.use?.toLowerCase() ?? '';
  const floor = /podłog/.test(use),
    wall = /ści(?:an|en)/.test(use);
  if (!floor && !wall) return skip('missingPurpose');
  if (/zewn/.test(use) && !/wewn/.test(use)) return skip('outside');
  if ([row.colour, row.look, row.finish].some((s) => s?.length > 100)) return skip('invalidProperty');
  if (row.area && /zewn/.test(row.area.toLowerCase()) && !/wewn|w pomieszczeniach/.test(row.area.toLowerCase()))
    return skip('outside');
  if (![w, h, pack].every((n) => Number.isFinite(n) && n > 0) || w > 400 || h > 400 || pack > 100)
    return skip('missingDimensions');
  // Some Leroy Merlin cards explicitly sell by carton and state coverage but
  // omit the piece count. Check geometry, never display the inferred integer.
  const carton = shop === 'leroymerlin' && row.cartonAreaOnly === true && count === null &&
    priceM > 0 && pricePack > 0 && row.requireWetProof === true;
  const pieces = carton ? Math.round((10000 * pack) / (w * h)) : count;
  if (!Number.isInteger(pieces) || pieces < 1 || pieces > 1000) return skip('missingCount');
  const expected = (w * h * pieces) / 10000;
  // Bricomarché states both the pieces and carton area. For newly verified
  // cards require agreement to the precision of the published coverage.
  if (shop === 'bricomarche' && row.reviewCarton && Math.abs(expected-pack) > .005001)
    return skip('conflictingCarton');
  let titleFormatCm;
  if (row.roundedTitle) {
    const sizes = [...name.matchAll(/(?:^|\s)(\d+(?:[,.]\d+)?)\s*x\s*(\d+(?:[,.]\d+)?)(?=\s|cm|$)/gi)];
    if (sizes.length !== 1 || shop !== 'bricomarche' || !row.reviewCarton) return skip('ambiguousFormat');
    const title = sizes[0].slice(1).map(decimal).sort((a,b)=>a-b);
    const table = [w,h].sort((a,b)=>a-b);
    if (title.some((n,i)=>!(n>0) || n!==row.roundedTitle[i] || Math.abs(n-table[i])>.50001) ||
        Math.abs(title[0]*title[1]*pieces/10000-pack) <= .005001) return skip('conflictingFormat');
    titleFormatCm = title;
  }
  const tolerance = carton ? Math.min(0.01, 0.005 * pack) : Math.max(0.01, 0.045 * expected);
  let nominalFormatCm;
  let widthCm = w, lengthCm = h;
  if (Math.abs(expected - pack) > tolerance) {
    // Some carton-only cards use rounded cm in the table. Accept a second,
    // more precise format only if explicitly reviewed and independently
    // corroborated by the stated carton area, never a conflicting piece count.
    if (!carton || !row.secondFormat || Math.abs(expected-pack) > pack * .014)
      return skip('inconsistentPack');
    const sizes = [...name.matchAll(/(?:^|\s)(\d+(?:[,.]\d+)?)\s*x\s*(\d+(?:[,.]\d+)?)(?=\s|cm|$)/gi)];
    if (sizes.length !== 1) return skip('ambiguousFormat');
    const exact = sizes[0].slice(1).map(decimal).sort((a,b)=>a-b);
    const table = [w,h].sort((a,b)=>a-b);
    if (exact.some((n,i)=>!(n>0) || n!==row.secondFormat[i] || Math.abs(n-table[i])>.50001) ||
        Math.abs(exact[0]*exact[1]*pieces/10000-pack) > Math.min(.005, tolerance))
      return skip('conflictingFormat');
    nominalFormatCm = table;
    [widthCm,lengthCm] = exact;
  }
  const rate = priceM > 0 && priceM <= 10000 ? priceM : null;
  const price = rate && Math.round((rate * pack + 1e-8) * 100) / 100;
  const consistent = !pricePack || (price && Math.abs(price - pricePack) < 0.021);
  // For new imports distinguish a missing wet-room specification from an explicit exclusion.
  const restricted = /wyjątkiem.*mokrych|tylko.*suchych/i.test(row.room ?? '') || row.wet?.toLowerCase() === 'nie';
  const wetUnknown = row.requireWetProof && !restricted && row.wet?.toLowerCase() !== 'tak' &&
    !/łazienk|dowolne pomieszczenie/i.test(row.room ?? '');
  if (row.requireWetProof && !consistent) return skip('conflictingCoverageOrPrice');
  if (!consistent) skip('omittedConflictingPrice');
  const fact = {
    sourceUrl: url,
    fetchedAt: date,
    store: shop,
    sku,
    name: name.trim(),
    ean,
    image:
      /^https:\/\/(?:media\.adeo\.com|www\.merkurymarket\.pl|media\d*\.castorama\.pl|(?:media|api)\.bricomarche\.pl)\//.test(
        image
      )
        ? image
        : undefined,
    widthCm,
    lengthCm,
    nominalFormatCm,
    titleFormatCm,
    count,
    pack,
    use: floor && wall ? 'both' : floor ? 'floor' : 'wall',
    colour: row.colour,
    look: row.look,
    finish: row.finish,
    dryOnly: restricted || wetUnknown || undefined,
    wetUnknown: wetUnknown || undefined,
    currency: 'PLN',
    value: consistent ? (pricePack ?? price) : null,
    priceM2: consistent ? rate : null,
    calculated: !!(consistent && !pricePack && price) || undefined,
  };
  if (existing.get(url)?.fetchedAt > date) return skip('older');
  if (!fact.image) fact.image = existing.get(url)?.image;
  existing.set(url, fact);
}
for (const file of readdirSync(dir).filter((f) => /^\d+\.json$/.test(f))) {
  const { sku, name, url, image, observed, details: d, price } = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  const rates = price?.match(/^([\d,]+) zł \/ m2(?: Cena jednostkowa: ([\d,]+) zł \/ op\.)?$/i);
  if (price && /\/ szt/i.test(price)) {
    skip('soldByPiece');
    continue;
  }
  add({
    shop: 'merkurymarket',
    sku,
    name,
    url,
    image,
    date: observed.slice(0, 10),
    w: decimal(d['Szerokość (cm)']),
    h: decimal(d['Długość (cm)']),
    pack: decimal(d['Ilość m2 w opakowaniu']),
    count: decimal(d['Ilość sztuk w opakowaniu']),
    colour: d.Kolor,
    use: d.Przeznaczenie,
    area: d.Zastosowanie,
    look: d.Wzornictwo,
    finish: d.Powierzchnia,
    priceM: decimal(rates?.[1]),
    pricePack: decimal(rates?.[2]),
  });
}
for (const path of other) for (const row of JSON.parse(readFileSync(path, 'utf8'))) add(row);
const facts = [...existing.values()].sort((a, b) => a.sourceUrl.localeCompare(b.sourceUrl, 'en'));
if (!facts.length) throw Error('No valid finishes');
const lines = facts.map((f) => '  // source: ' + f.sourceUrl + '\n  ' + JSON.stringify(f) + ',');
// Very large literals exceed TypeScript's inferred union limit (TS2590).
// Contextually type bounded chunks so every observation is still checked.
const blocks = [];
const names = [];
for (let index = 0; index < lines.length; index += 320) {
  const name = 'batch' + names.length;
  names.push(name);
  blocks.push('const ' + name + ': readonly TileFact[] = [', ...lines.slice(index, index + 320), '];');
}
writeFileSync(
  out,
  [
    '// Generated by scripts/designer-finishes.mjs. Numeric prices are snapshots in PLN per full package.',
    "import type { TileFact } from '@/features/room-designer/retail-tiles';",
    ...blocks,
    'export const RETAIL_TILES: readonly TileFact[] = [' + names.map(n=>'...'+n).join(', ') + '];',
    '',
  ].join('\n')
);
for (const shop of Object.keys(productPaths)) {
  const rows = facts.filter((f) => f.store === shop);
  console.log(
    shop,
    rows.length,
    'priced',
    rows.filter((f) => f.value).length,
    'derived',
    rows.filter((f) => f.calculated).length
  );
}
console.log('Validation', counts);
