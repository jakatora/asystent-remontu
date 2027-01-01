// Build dated paint, floor, wall panel and wallpaper facts, preserving incomplete refreshes.
// node scripts/designer-surfaces.mjs <observations> [verified retailer cards.json ...]
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseProductLink } from '../artifacts/mobile/features/room-designer/product-link.ts';
const [dir, ...extras] = process.argv.slice(2);
if (!dir) throw Error('Provide observations directory');
const out = new URL('../artifacts/mobile/data/designer-surfaces.ts', import.meta.url);
const rows = new Map();
const counters = {};
function skip(reason) {
  counters[reason] = (counters[reason] ?? 0) + 1;
}
const positive = (x, max = 100000) => Number.isFinite(x) && x > 0 && x <= max;
const number = (s) => (typeof s === 'string' && /^\d+([.,]\d+)?$/.test(s) ? Number(s.replace(',', '.')) : undefined);
const hosts = {
  merkurymarket: 'www.merkurymarket.pl',
  bricomarche: 'api.bricomarche.pl',
  leroymerlin: 'media.adeo.com',
  castorama: 'media2.castorama.pl',
};
function add(c) {
  const ref = parseProductLink(c.sourceUrl);
  if (
    !ref ||
    ref.sku !== c.sku ||
    ref.store !== c.store ||
    ref.url !== c.sourceUrl ||
    !c.name ||
    !/^\d{4}-\d\d-\d\d$/.test(c.fetchedAt) ||
    c.currency !== 'PLN'
  )
    throw Error('Invalid card ' + c.sourceUrl);
  const id = c.store + ':' + c.sku;
  const old = rows.get(id);
  if (old?.fetchedAt > c.fetchedAt) return;
  if (
    c.image &&
    (!c.image.startsWith('https://' + hosts[c.store] + '/') ||
      c.image.length > 800 ||
      (c.store === 'castorama' && !c.image.includes('~' + c.sku + '_')))
  )
    delete c.image;
  if (!c.image) c.image = old?.image ?? undefined;
  if (!positive(c.value)) delete c.value;
  if (c.kind === 'paint') {
    if (!positive(c.liters, 50) || !positive(c.coverage, 40) || !Number.isInteger(c.coats) || !positive(c.coats, 5))
      return skip('paint yield');
  } else if (c.kind === 'wallpaper') {
    if (
      !positive(c.lengthM, 100) ||
      c.lengthM < 7 ||
      !positive(c.widthM, 2) ||
      c.widthM < 0.15 ||
      ![c.repeatCm, c.shiftCm].every((x) => Number.isFinite(x) && x >= 0 && x <= 150) ||
      (c.shiftCm && c.shiftCm >= c.repeatCm)
    )
      return skip('pattern or roll length');
  } else if (c.kind === 'floor-panel' || c.kind === 'wall-panel') {
    if (!positive(c.widthMm, 4000) || !positive(c.lengthMm, 5000) || !positive(c.pack, 100))
      return skip('dimensions');
    const area = (c.widthMm * c.lengthMm) / 1e6;
    if (!positive(c.priceM2)) delete c.priceM2;
    const count = c.count ?? Math.round(c.pack / area);
    if (
      !Number.isInteger(count) ||
      !positive(count, 200) ||
      Math.abs(c.pack - count * area) > Math.max(0.006, c.pack * 0.021)
    )
      return skip('inconsistent pack');
    if (c.priceM2 && c.value && Math.abs(c.priceM2 * c.pack - c.value) > 0.025) {
      delete c.priceM2;
      skip('omit inconsistent price per m²');
    }
    if (!c.value && positive(c.priceM2)) {
      c.calculated = true;
      c.value = Math.round((c.priceM2 * c.pack + 1e-8) * 100) / 100;
    }
  } else throw Error('Unexpected type');
  rows.set(id, c);
}
if (existsSync(out)) {
  for (const l of readFileSync(out, 'utf8').split('\n'))
    if (l.startsWith('  {')) add(JSON.parse(l.trim().slice(0, -1)));
  if (!rows.size) throw Error('Existing snapshot unreadable');
}
for (const file of readdirSync(dir).filter((x) => /^\d+\.json$/.test(x))) {
  const { sku, url, name, image, details: d, observed, price } = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  const source = {
    sku,
    name,
    sourceUrl: url,
    store: 'merkurymarket',
    currency: 'PLN',
    image,
    fetchedAt: observed.slice(0, 10),
  };
  const piece = number(price?.match(/^([\d,]+) zł \/ szt\.?(?: Cena jednostkowa: [\d,]+ zł \/ l)?$/i)?.[1]);
  if (/^tapeta /i.test(name)) {
    const pattern = d['Przesunięcie wzoru (cm)']?.toLowerCase();
    const match = pattern?.match(/^(?:przesunięcie )?([\d,.]+)\s*\/\s*([\d,.]+)(?: cm)?$/);
    const free = /^(brak|brak przesunięcia wzoru|bez dopasowania(?: wzoru)?|układanie dowolne|0)$/.test(pattern);
    add({
      ...source,
      kind: 'wallpaper',
      value: piece,
      colour: d.Kolor,
      detail: [d.Typ, d.Wzór].filter(Boolean).join(' · '),
      widthM: number(d['Szerokość (m)']),
      lengthM: number(d['Długość (m)'] ?? d['Długość']),
      repeatCm: free ? 0 : number(match?.[1]),
      shiftCm: free ? 0 : number(match?.[2]),
    });
  } else if (/^farba /i.test(name)) {
    // source: https://www.sniezka.pl/produkt/sniezka-barwy-natury/160-gorska-sciezka
    const nature = /^farba barwy natury (?!plus)/i.test(name) && d['Marka produktu']?.toLowerCase() === 'śnieżka';
    const coverage = number(d['Wydajność (m2/l)'] ?? d.Wydajność);
    const coats = number(d['Liczba warstw'] ?? d['Ilość warstw']);
    add({
      ...source,
      kind: 'paint',
      value: piece,
      colour: d['Odcień farby'],
      liters: number(d['Zawartość opakowania']?.match(/^([\d,.]+)\s*l$/i)?.[1]),
      coverage: coverage ?? (nature ? 14 : undefined),
      coats: coats ?? (nature ? 2 : undefined),
      detail: d['Marka produktu'],
      familySpec: (nature && (!coats || !coverage)) || undefined,
    });
  } else if (/^panele? (podłogow|winylow|ścienn)/i.test(name)) {
    const wall = /^panele? ścienn/i.test(name);
    const widthMm = number(d['Szerokość (mm)']),
      lengthMm = number(d['Długość (mm)']);
    const pair = price?.match(/^([\d,]+) zł \/ m2(?: Cena jednostkowa: ([\d,]+) zł \/ (op|szt)\.?)?$/i);
    const each = pair?.[3]?.toLowerCase() === 'szt' || !!piece;
    const count = number(d['Ilość sztuk w opakowaniu']);
    const pack = number(d['Ilość m2 w opakowaniu']);
    const area = (widthMm * lengthMm) / 1e6;
    if (each && pack && count && Math.abs(count * area - pack) > Math.max(0.006, 0.021 * pack)) {
      skip('piece size');
      continue;
    }
    add({
      ...source,
      kind: wall ? 'wall-panel' : 'floor-panel',
      widthMm,
      lengthMm,
      pack: each ? area : pack,
      count: each ? 1 : count,
      soldByPiece: each || undefined,
      priceM2: number(pair?.[1]),
      value: piece ?? number(pair?.[2]),
      colour: [d.Kolor ?? d.Dekor, d['Gama kolorystyczna']].filter(Boolean).join(' '),
      detail: [
        d.Materiał,
        d['Wzór paneli'] ?? d.Wzór,
        d['Klasa ścieralności'],
        d['Grubość (mm)'] && d['Grubość (mm)'] + ' mm',
      ]
        .filter(Boolean)
        .join(' · '),
    });
  }
}
for (const file of extras) for (const card of JSON.parse(readFileSync(file, 'utf8'))) add(card);
const facts = [...rows.values()].sort((a, b) => a.sourceUrl.localeCompare(b.sourceUrl, 'en'));
if (!facts.length) throw Error('No matching facts');
writeFileSync(
  out,
  [
    '// Generated by scripts/designer-surfaces.mjs. Dated observations, no inventory guarantee.',
    "import type { SurfaceFact } from '@/features/room-designer/retail-surfaces';",
    'export const SURFACE_FACTS: readonly SurfaceFact[] = [',
    ...facts.map((c) => '  // source: ' + c.sourceUrl + '\n  ' + JSON.stringify(c) + ','),
    '];',
    '',
  ].join('\n')
);
for (const key of ['kind', 'store'])
  console.log(
    key,
    Object.fromEntries(Object.entries(Object.groupBy(facts, (x) => x[key])).map(([k, a]) => [k, a.length]))
  );
console.log(
  facts.length,
  'priced',
  facts.filter((c) => c.value).length,
  'images',
  facts.filter((c) => c.image).length,
  counters
);
