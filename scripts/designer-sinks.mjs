// Import observed product data. Never use the package dimensions or bowl depth as the footprint.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseProductLink } from '../artifacts/mobile/features/room-designer/product-link.ts';
const args = process.argv.slice(2);
const [dir, ...other] = args.filter((v) => v !== '--rebuild');
if (!dir) throw Error('Provide observations from designer-merkury.mjs --sinks');
const out = new URL('../artifacts/mobile/data/designer-sinks.ts', import.meta.url);
const existing = new Map();
const hosts = {
  bricomarche: 'api.bricomarche.pl',
  castorama: 'media2.castorama.pl',
  leroymerlin: 'media.adeo.com',
  merkurymarket: 'www.merkurymarket.pl',
};
function add(f) {
  const p = parseProductLink(f.sourceUrl);
  if (
    !p ||
    p.url !== f.sourceUrl ||
    p.sku !== f.sku ||
    p.store !== f.store ||
    !/^zlew(?:ozmywak)? /i.test(f.name) ||
    f.currency !== 'PLN' ||
    !/^\d{4}-\d\d-\d\d$/.test(f.fetchedAt)
  )
    throw Error('Invalid source ' + f.sku);
  if (f.image && !f.image.startsWith('https://' + hosts[f.store] + '/')) throw Error('Wrong photo ' + f.sku);
  if (f.value != null && (!Number.isFinite(f.value) || f.value <= 0 || f.value > 50000))
    throw Error('Wrong price');
  const between = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
  if (
    !between(f.widthCm, 20, 155) ||
    !between(f.depthCm, 22, 70) ||
    (f.minCm != null && !between(f.minCm, 25, 130)) ||
    (f.bowlDepthCm != null && !between(f.bowlDepthCm, 5, 50))
  ) {
    console.log('Verify dimensions', f.sku, f.widthCm, f.depthCm, f.minCm, f.bowlDepthCm);
    return;
  }
  if ((existing.get(f.sourceUrl)?.fetchedAt ?? '') <= f.fetchedAt) existing.set(f.sourceUrl, f);
}
const number = (v) => (/^\d+(?:[,.]\d+)?$/.test(v) ? Number(v.replace(',', '.')) : undefined);
const cm = (v) => (number(v) ? number(v) / 10 : undefined);
const answer = (x) => (x === 'tak' ? true : x === 'nie' ? false : undefined);
// A partial refresh cannot wipe unrelated stores or replace newer observations.
if (existsSync(out) && !args.includes('--rebuild')) {
  const saved = readFileSync(out, 'utf8')
    .split(/\r?\n/)
    .filter((line) => line.trim().startsWith('{'));
  if (!saved.length)
    throw Error('Cannot read previous catalog. Check the source or rebuild from all inputs.');
  for (const line of saved) add(JSON.parse(line.trim().replace(/,$/, '')));
}
for (const name of readdirSync(dir).filter((v) => /^\d+\.json$/.test(v))) {
  const {
    name: title,
    url,
    sku,
    observed,
    image,
    price,
    details: d,
  } = JSON.parse(readFileSync(join(dir, name), 'utf8'));
  if (!/^zlew(?:ozmywak)? /i.test(title)) continue;
  // Retire stale dimensions when the new specification contradicts the title.
  if ((existing.get(url)?.fetchedAt ?? '') > observed.slice(0, 10)) continue;
  existing.delete(url);
  const widthCm = cm(d['Szerokość (mm)']),
    depthCm = cm(d['Długość (mm)']);
  const size = title.match(/\b(\d{2,4}(?:[.,]\d)?)\s*x\s*(\d{2,4}(?:[.,]\d)?)(?=\s|x|$)/i);
  if (size && widthCm && depthCm) {
    const units = number(size[1]) >= 200 ? 10 : 1;
    const a = number(size[1]) / units,
      b = number(size[2]) / units;
    const matches = (x, y) => Math.abs(x - widthCm) <= 0.51 && Math.abs(y - depthCm) <= 0.51;
    if (!matches(a, b) && !matches(b, a)) {
      console.log('Verify title', sku, title, widthCm, depthCm);
      continue;
    }
  }
  if (d['Kształt/Forma'] === 'okrągły' && widthCm !== depthCm) {
    console.log('Verify round sink', sku);
    continue;
  }
  const material = d['Materiał'];
  const kit = d['Komora/Ociekacz'] ?? '';
  const bowls = number(d['Ilość komór']?.split(' ')[0] ?? kit.match(/^(\d+(?:,\d+)?) komor/i)?.[1]);
  const drainer =
    answer(d.Ociekacz) ?? (/bez ociekacz/i.test(kit) ? false : /ociekacz/i.test(kit) ? true : undefined);
  const siphon = d['Syfon w komplecie'];
  const value = number(price?.match(/^([\d,]+) zł \/ (?:szt|kpl)\.?$/i)?.[1]);
  add({
    sourceUrl: url,
    store: 'merkurymarket',
    sku,
    name: title,
    image,
    fetchedAt: observed.slice(0, 10),
    currency: 'PLN',
    value,
    kit: price?.includes('/ kpl') || undefined,
    widthCm,
    depthCm,
    minCm: number(d['Minimalna szerokość szafki (cm)']),
    bowlDepthCm: cm(d['Głębokość komory (mm)']),
    material,
    colour: d['Kolor/Powierzchnia'],
    form: d['Kształt/Forma'],
    mount: d['Typ zabudowy'],
    bowls,
    drainer,
    tap: answer(d['Bateria w zestawie']),
    siphon: answer(siphon) ?? (/z korkiem|z wyciąganym sitkiem/i.test(siphon) ? true : undefined),
  });
}
for (const path of other)
  for (const f of JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''))) add(f);
const values = Array.from(existing.values()).sort((a, b) => a.sourceUrl.localeCompare(b.sourceUrl, 'en'));
if (!values.length) throw Error('No kitchen sink cards');
writeFileSync(
  out,
  [
    '// Observed dimensions of the whole basin viewed from the front. PLN per product.',
    "import type { SinkCard } from '@/features/room-designer/sink-products';",
    'export const SINKS: readonly SinkCard[] = [',
    ...values.map((f) => '  // source: ' + f.sourceUrl + '\n  ' + JSON.stringify(f) + ','),
    '];',
    '',
  ].join('\n')
);
console.log(
  'Sinks',
  values.length,
  'priced',
  values.filter((c) => c.value).length,
  'cabinet minimum',
  values.filter((c) => c.minCm).length
);
