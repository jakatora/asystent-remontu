// Produce verified fixture cards. Dimensions are the room footprint, not shipping dimensions.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { minAxisCm } from '../artifacts/mobile/features/room-designer/dimension-limits.ts';
import { parseProductLink } from '../artifacts/mobile/features/room-designer/product-link.ts';
const [dir, ...inputs] = process.argv.slice(2);
// Full refresh of the measured shower and tub cards only. Incremental imports
// cannot remove rows that were later found to contain contradictory kit data.
const refreshBath = inputs.includes('--replace-bath');
const other = inputs.filter(arg => arg !== '--replace-bath');
const bathSnapshot = refreshBath && other.length === 1 ? JSON.parse(readFileSync(other[0], 'utf8')) : null;
if (refreshBath && (!Array.isArray(bathSnapshot) || !bathSnapshot.length ||
    !bathSnapshot.every(f => f.bath && ['shower', 'bathtub'].includes(f.kind)) ||
    new Set(bathSnapshot.map(f => f.sourceUrl)).size !== bathSnapshot.length))
  throw Error('Supply only a complete bath snapshot for --replace-bath');
if (!dir) throw Error('Supply observations directory');
const refreshedStores = new Set((bathSnapshot??[]).map(t=>t.store));
const replaceBath = t => refreshedStores.has(t.store) && (t.bath || (t.store==='merkurymarket' && ['shower','bathtub'].includes(t.kind)));
const out = new URL('../artifacts/mobile/data/designer-models.ts', import.meta.url);
const existing = new Map();
if (existsSync(out)) {
  for (const line of readFileSync(out, 'utf8').split('\n')) {
    if (!line.startsWith('  {')) continue;
    const fact = JSON.parse(line.trim().replace(/,$/, ''));
    if (!replaceBath(fact)) add(fact);
  }
  if (!existing.size) throw Error('Previous snapshot unreadable');
}
const n = (s) => (/^[\d]+(?:[,.]\d+)?$/.test(s) ? Number(s.replace(',', '.')) : null);
function add(f) {
  // GR/DRL are corner units. A rectangular body would obstruct adjacent cabinets.
  if (f.cabinet && /\b(GR|DRL)\b/i.test(f.name)) return;
  if (f.cabinet === 'lower' && f.heightCm >= 160) {
    if (!/\bsłupek\b/i.test(f.name)) return;
    f.kind = 'wardrobe';
    f.cabinet = 'tower';
  }
  const ref = parseProductLink(f.sourceUrl);
  if (
    !ref ||
    ref.url !== f.sourceUrl ||
    ref.store !== f.store ||
    ref.sku !== f.sku ||
    !f.name ||
    !f.kind ||
    !/^\d{4}-\d\d-\d\d$/.test(f.fetchedAt) ||
    f.currency !== 'PLN'
  )
    throw Error('Invalid source');
  if (
    ![f.widthCm, f.depthCm, f.heightCm].every(
      (x, i) => Number.isFinite(x) && x >= minAxisCm(f.kind, i) && x <= 600
    )
  )
    return;
  if (f.vanity) {
    if (!verifiedVanity(f) || f.heightCm == null) throw Error('Invalid washstand ' + f.sku);
  } else if (f.kind === 'washbasin' && f.heightCm > f.depthCm) return;
  if (
    f.heightCm > 500 ||
    (f.value != null && (!Number.isFinite(f.value) || f.value <= 0 || f.value > 100000))
  )
    return;
  if (f.value == null) delete f.value;
  if (
    f.image &&
    !f.image.startsWith('https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/') &&
    !(f.store === 'leroymerlin' && /^https:\/\/media\.adeo\.com\/(?:media|mkp)\//.test(f.image)) &&
    !(f.store === 'bricomarche' && f.image.startsWith('https://api.bricomarche.pl/api/images/')) &&
    !(
      f.image.startsWith('https://media2.castorama.pl/is/image/CastoramaPL/') &&
      f.image.includes('~' + f.sku + '_')
    )
  )
    delete f.image;
  if (existing.get(f.sourceUrl)?.fetchedAt > f.fetchedAt) return;
  if (!f.image) f.image = existing.get(f.sourceUrl)?.image;
  existing.set(f.sourceUrl, f);
}
// A set has a different height from a bowl. Never promote sink-only measurements
// or shipping dimensions to the external size of an assembled cabinet.
function verifiedVanity(f) {
  const ref = parseProductLink(f.sourceUrl);
  const hosts = {
    castorama: 'media2.castorama.pl', leroymerlin: 'media.adeo.com',
    bricomarche: 'api.bricomarche.pl', merkurymarket: 'www.merkurymarket.pl',
  };
  return ref && ref.url === f.sourceUrl && ref.sku === f.sku && ref.store === f.store &&
    f.kind === 'washbasin' && ['hanging','standing'].includes(f.vanity) &&
    /szafk.*umywalk|umywalk.*szafk/i.test(f.name) && !/naroż|lustro/i.test(f.name) &&
    f.currency === 'PLN' && /^\d{4}-\d\d-\d\d$/.test(f.fetchedAt) &&
    f.image?.startsWith('https://' + hosts[f.store] + '/') &&
    (f.store !== 'castorama' || f.image.includes('~' + f.sku + '_')) &&
    (f.value == null || (Number.isFinite(f.value) && f.value > 0 && f.value <= 100000)) &&
    f.widthCm >= 25 && f.widthCm <= 250 && f.depthCm >= 15 && f.depthCm <= 100 &&
    (f.basinDimensions ? f.heightCm === null && f.store === 'leroymerlin' && f.value != null
      : Number.isFinite(f.heightCm) && f.heightCm >= 30 && f.heightCm <= 120);
}
function lightFacts(d, kind, name) {
  if (!['ceiling-lamp', 'floor-lamp'].includes(kind)) return;
  const flux = ['Całościowy strumień świetlny', 'Strumień świetlny (w lumenach)']
    .map((k) => Number(d[k]?.match(/^(\d{1,5})\s*(?:lm)?$/i)?.[1]))
    .filter((n) => n > 0 && n <= 50000);
  const K = Number(d['Barwa światła']?.match(/^(\d{4})\s*K$/i)?.[1]);
  const ip = d['Klasa szczelności'];
  return {
    form:
      kind === 'floor-lamp'
        ? 'floor'
        : /^plafon /i.test(name)
          ? 'flush'
          : /^lampa wisząca /i.test(name)
            ? 'pendant'
            : 'ceiling',
    lumens: flux.length && flux.every((n) => n === flux[0]) ? flux[0] : undefined,
    kelvin: K >= 1800 && K <= 8000 ? K : undefined,
    ip: /^IP\d{2}$/.test(ip) ? ip : undefined,
    adjustable: d['Regulator wysokości'] === 'tak' || undefined,
  };
}
function classifyFixture(name, d) {
  if (/^szafka kuchenna /i.test(name)) {
    if (/\bfront\b|\bnaroż|\b\d+x\d+\s+gn|\bzaślep|\bcokół|\bblenda|\b(GR|DRL)\b/i.test(name)) return;
    if (/^(?:BONO|LANGEN|LINEA|GARDENA|SYCYLIA)$/i.test(d.Kolekcja)) {
      // Reject triangular, corner and side pieces. A dishwasher fascia is
      // not a base unit. Tall codes occasionally appear under "lower".
      if (/\b(?:G60N|G60KS?N|D90N|WRN(?:36)?|DRP|DNP|[DG]25PZ|D\d+FZ[WN])\b/i.test(name)) return;
      const h = n(d['Wysokość (cm)']),
        depth = n(d['Głębokość (cm)']);
      if (!(depth >= 20 && depth <= 65) || !h) return;
      if (d['Typ kuchni'] === 'szafki kuchenne kolumnowe' && h < 160) return;
      if (d['Typ kuchni'] === 'szafki kuchenne dolne' && h >= 160) {
        if (/\bD(?:40SP|40SŁ|60(?:PKS|PM|R|ZL))(?=\s|$)/i.test(name) && depth >= 50) return 'wardrobe';
        return;
      }
    }
    if (d['Typ kuchni'] === 'szafki kuchenne górne') return 'wall-cabinet';
    if (d['Typ kuchni'] === 'szafki kuchenne dolne') return 'kitchen-counter';
    if (d['Typ kuchni'] === 'szafki kuchenne kolumnowe') return 'wardrobe';
  }
  if (/^szafka wisząca /i.test(name)) return 'wall-cabinet';
  if (/^umywalka /i.test(name)) return 'washbasin';
  if (/^kabina prysznicowa /i.test(name)) return 'shower';
  if (/^wanna /i.test(name)) return 'bathtub';
  if (/^lustro /i.test(name)) return 'mirror';
  if (/^grzejnik łazienkowy /i.test(name)) return 'towel-radiator';
  if (/^zlewozmywak /i.test(name)) return 'sink';
}

const partialOut = new URL('../artifacts/mobile/data/designer-partial-models.ts', import.meta.url);
const partial = new Map();
if (existsSync(partialOut)) {
  for (const line of readFileSync(partialOut, 'utf8').split('\n')) {
    if (line.startsWith('  {')) {
      const row = JSON.parse(line.trim().replace(/,$/, ''));
      if (!replaceBath(row)) partial.set(row.sourceUrl, row);
    }
  }
}

for (const file of readdirSync(dir).filter((f) => /^\d+\.json$/.test(f))) {
  const {
    sku,
    kind: initialKind,
    name,
    url,
    image,
    price,
    observed,
    details: d,
  } = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  const kind = initialKind ?? classifyFixture(name, d);
  if (!kind) continue;
  const value = n(price?.match(/^([\d,]+) zł \/ szt\.?$/i)?.[1]);
  const mm = (raw) => {
    const v = n(raw);
    return v == null ? null : v / 10;
  };
  const shape = d['Kształt lustra'] ?? d['Kształt'];
  const round = kind === 'mirror' && /^okrąg/i.test(shape);
  const diam = round ? (n(d['Średnica (cm)']) ?? mm(d['Średnica (mm)'])) : null;
  const w = n(d['Szerokość całkowita (cm)'] || d['Szerokość (cm)']) ?? mm(d['Szerokość (mm)']) ?? diam,
    depth = n(d['Głębokość całkowita (cm)'] || d['Głębokość (cm)']) ?? mm(d['Głębokość (mm)']),
    length = n(d['Długość (cm)'] || d['Długość przed rozłożeniem (cm)']) ?? mm(d['Długość (mm)']),
    height =
      n(
        d['Całkowita wysokość krzesła (cm)'] ||
          d['Wysokość całkowita (cm)'] ||
          d['Wysokość (cm)'] ||
          d['Wysokość całkowita minimalna']
      ) ??
      mm(d['Wysokość (mm)']) ??
      diam;
  const horizontal = ['bathtub', 'bed', 'dining-table', 'coffee-table', 'shower', 'sink'].includes(kind);
  const shortSideOnly = ['coffee-table', 'dining-table'].includes(kind) && !length && !depth;
  const widthCm = shortSideOnly ? null : horizontal && length && kind !== 'bed' ? length : w;
  const depthCm = shortSideOnly
    ? w
    : horizontal && length
      ? kind === 'bed'
        ? length
        : w
      : (depth ?? (kind === 'floor-lamp' || kind === 'ceiling-lamp' ? length : null));
  const minHeight = n(d['Wysokość całkowita minimalna']);
  const maxHeight = n(d['Wysokość całkowita maksymalna']);
  const adjustable = ['office-chair', 'armchair'].includes(kind) && minHeight && height === minHeight;
  const openCm = n(d['Długość po rozłożeniu (cm)']);
  const folding =
    ['dining-table', 'coffee-table'].includes(kind) &&
    widthCm &&
    depthCm &&
    height &&
    widthCm === n(d['Długość przed rozłożeniem (cm)']) &&
    d['Rozkładany blat']?.toLowerCase() !== 'nie' &&
    openCm &&
    openCm > widthCm &&
    openCm <= 600;
  const fact = {
    sourceUrl: url,
    fetchedAt: observed.slice(0, 10),
    store: 'merkurymarket',
    sku,
    name,
    image,
    kind,
    mirrorShape:
      kind === 'mirror'
        ? round && height === widthCm
          ? 'round'
          : /^owal/i.test(shape)
            ? 'oval'
            : undefined
        : undefined,
    light: lightFacts(d, kind, name),
    colour: d.Kolor ?? d['Kolor frontów'] ?? d['Kolor korpusu'],
    caseColour: d['Typ kuchni'] ? d['Kolor korpusu'] : undefined,
    cabinet: d['Typ kuchni']
      ? { 'wall-cabinet': 'upper', 'kitchen-counter': 'lower', wardrobe: 'tower' }[kind]
      : undefined,
    series: d['Typ kuchni'] ? d['Kolekcja'] : undefined,
    widthCm,
    depthCm,
    heightCm: height,
    minHeight: adjustable && maxHeight !== minHeight ? true : undefined,
    maxHeightCm: adjustable && maxHeight && maxHeight > minHeight && maxHeight <= 250 ? maxHeight : undefined,
    table: folding ? { closedCm: widthCm, openCm, depthCm, heightCm: height } : undefined,
    currency: 'PLN',
    value: value ?? undefined,
  };
  if (!widthCm || !depthCm || !height) {
    if (
      initialKind &&
      ![
        'sofa',
        'armchair',
        'coffee-table',
        'tv-stand',
        'shelf',
        'bed',
        'nightstand',
        'wardrobe',
        'dresser',
        'dining-table',
        'chair',
        'desk',
        'office-chair',
        'mirror',
        'floor-lamp',
        'ceiling-lamp',
      ].includes(kind)
    )
      continue;
    const ref = parseProductLink(url);
    const sizes = [widthCm, depthCm, height].filter((v) => v != null);
    if (
      ref?.store !== 'merkurymarket' ||
      ref.sku !== sku ||
      ref.url !== url ||
      !image?.startsWith('https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/')
    )
      continue;
    if (
      !sizes.length ||
      ![widthCm, depthCm, height].every(
        (v, i) => v == null || (Number.isFinite(v) && v >= minAxisCm(kind, i) && v <= 600)
      ) ||
      !value ||
      value > 100000
    )
      continue;
    if ((partial.get(url)?.fetchedAt ?? '') <= fact.fetchedAt) partial.set(url, fact);
  } else add(fact);
}
for (const path of other)
  for (const fact of bathSnapshot ?? JSON.parse(readFileSync(path, 'utf8'))) {
    if (fact.bath && (fact.heightCm==null || fact.depthCm==null)) {
      const ref=parseProductLink(fact.sourceUrl);
      if(!ref || ref.sku!==fact.sku || ref.url!==fact.sourceUrl || ref.store!==fact.store ||
         !['castorama','bricomarche','merkurymarket'].includes(ref.store)||!['shower','bathtub'].includes(fact.kind)||
         !/^\d{4}-\d\d-\d\d$/.test(fact.fetchedAt)||!fact.name||fact.currency!=='PLN'||
         ![fact.widthCm,fact.depthCm,fact.heightCm].every((v,i)=>i>0&&v===null||Number.isFinite(v)&&v>=5&&v<=300)||
         (fact.value!=null&&(!Number.isFinite(fact.value)||fact.value<=0||fact.value>100000)))
        throw Error('Invalid bath model '+fact.sku);
      if (!existing.has(fact.sourceUrl) && (partial.get(fact.sourceUrl)?.fetchedAt ?? '') <= fact.fetchedAt)
        partial.set(fact.sourceUrl, fact);
    } else if (fact.vanity && fact.heightCm == null) {
      if (!verifiedVanity(fact)) throw Error('Invalid partial washstand ' + fact.sku);
      if (!existing.has(fact.sourceUrl) && (partial.get(fact.sourceUrl)?.fetchedAt ?? '') <= fact.fetchedAt)
        partial.set(fact.sourceUrl, fact);
    } else if (fact.kind === 'mirror' && fact.depthCm == null) {
      const ref = parseProductLink(fact.sourceUrl);
      const host = {
        leroymerlin: 'media.adeo.com',
        bricomarche: 'api.bricomarche.pl',
        castorama: 'media2.castorama.pl',
      }[fact.store];
      if (
        !ref ||
        ref.sku !== fact.sku ||
        ref.url !== fact.sourceUrl ||
        ref.store !== fact.store ||
        !host ||
        !fact.image?.startsWith('https://' + host + '/') ||
        !fact.name ||
        !/^\d{4}-\d\d-\d\d$/.test(fact.fetchedAt) ||
        fact.currency !== 'PLN' ||
        ![fact.widthCm, fact.heightCm].every((n) => Number.isFinite(n) && n >= 5 && n <= 600)
      )
        throw Error('Invalid mirror');
      if (fact.value == null && fact.store !== 'bricomarche') continue;
      if (fact.value != null && (!Number.isFinite(fact.value) || fact.value <= 0 || fact.value > 100000))
        continue;
      if ((partial.get(fact.sourceUrl)?.fetchedAt ?? '') <= fact.fetchedAt) partial.set(fact.sourceUrl, fact);
    } else add(fact);
  }
// Refuse contradictory mounting types. Keep an ambiguous width open for
// manual measurement instead of using the number in the product name.
for (const [url, card] of existing) {
  if (card.store !== 'merkurymarket' || !card.cabinet) continue;
  const code = card.name.match(/\b([ndgwk])(\d+)/i);
  if (!code) continue;
  if (
    (/^d$/i.test(code[1]) && card.cabinet === 'upper') ||
    (/^[gw]$/i.test(code[1]) && card.cabinet === 'lower')
  ) {
    existing.delete(url);
    partial.delete(url);
    continue;
  }
  if (Number(code[2]) !== card.widthCm) {
    existing.delete(url);
    partial.set(url, { ...card, widthCm: null });
  }
}
if (bathSnapshot && bathSnapshot.some(f => !(existing.get(f.sourceUrl) ?? partial.get(f.sourceUrl))?.bath))
  throw Error('Incomplete bath import. Review the data before replacing existing cards.');
const sorted = [...existing.values()].sort((a, b) => a.sourceUrl.localeCompare(b.sourceUrl, 'en'));
if (!sorted.length) throw Error('No models');
// Typed batches keep TypeScript from constructing an enormous object-literal union.
const output = [
  '// Generated by scripts/designer-models.mjs. Snapshot prices per piece in PLN.',
  "import type { FixtureCard } from '@/features/room-designer/fixture-products';",
];
const batches = [];
for (let i = 0; i < sorted.length; i += 400) {
  const name = 'batch' + batches.length;
  batches.push(name);
  output.push('const ' + name + ': readonly FixtureCard[] = [');
  for (const f of sorted.slice(i, i + 400))
    output.push('  // source: ' + f.sourceUrl, '  ' + JSON.stringify(f) + ',');
  output.push('];');
}
output.push(
  'export const FIXTURES: readonly FixtureCard[] = [' + batches.map((name) => '...' + name).join(', ') + '];',
  ''
);
writeFileSync(out, output.join('\n'));
for (const url of existing.keys()) partial.delete(url);
writeFileSync(
  partialOut,
  [
    '// Individually observed fields only. Missing dimensions must be supplied by the user.',
    "import type { PartialFixtureCard } from '@/features/room-designer/fixture-products';",
    'export const PARTIAL_FIXTURES: readonly PartialFixtureCard[] = [',
    ...[...partial.values()]
      .sort((a, b) => a.sourceUrl.localeCompare(b.sourceUrl, 'en'))
      .map((f) => '  // source: ' + f.sourceUrl + '\n  ' + JSON.stringify(f) + ','),
    '];',
    '',
  ].join('\n')
);
console.log('Partial', partial.size);
console.log('Models', sorted.length, 'types', new Set(sorted.map((f) => f.kind)).size);
