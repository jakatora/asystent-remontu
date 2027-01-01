// Public bath product observations. Export fixtures through designer-models.mjs
// and generate only trays with a known footprint, shape and overall height.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { strict as assert } from 'node:assert';
const parse = (s) => Number(s.replace(',', '.'));
const date = (s) =>
  typeof s === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s;
const cm = (s) => {
  const m = typeof s === 'string' && s.trim().match(/^(\d+(?:[,.]\d+)?)\s*(mm|cm)$/);
  return m ? parse(m[1]) / (m[2] === 'mm' ? 10 : 1) : null;
};
const flag = (s) => (/^tak$/i.test(s) ? true : /^nie$/i.test(s) ? false : undefined);
const form = (s) =>
  /półokr[ąa]g|półkolist/i.test(s)
    ? 'round'
    : /pięciokąt|pentagonal/i.test(s)
      ? 'pentagon'
      : /asymetr/i.test(s)
        ? 'asymmetric'
        : /kwadrat/i.test(s)
          ? 'square'
          : /prostokąt/i.test(s)
            ? 'rectangle'
            : /owal/i.test(s)
              ? 'oval'
              : undefined;
const valid = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;
export function readBath(t, reviewed, photo, previous) {
  const { store, sku, url, name, fields: d } = t;
  const ca = store === 'castorama';
  if (!date(reviewed) || !d || !name || t.withdrawn || t.local) return;
  if (ca) {
    if (
      !/^\d{13}$/.test(sku) ||
      d['Kod produktu'] !== sku ||
      !/^https:\/\/www\.castorama\.pl\/[a-z0-9-]+\/\d{13}_CAPL\.prd$/.test(url) ||
      !url.endsWith('/' + sku + '_CAPL.prd')
    )
      return;
  } else if (
    store !== 'bricomarche' ||
    !/^[a-z0-9-]+$/.test(sku) ||
    url !== 'https://www.bricomarche.pl/' + sku ||
    !/^\d{13}$/.test(d.EAN)
  )
    return;
  const image =
    photo === t.image &&
    photo &&
    (ca
      ? photo.startsWith('https://media2.castorama.pl/is/image/CastoramaPL/') &&
        photo.includes('~' + sku + '_')
      : photo.startsWith('https://api.bricomarche.pl/api/images/'))
      ? photo
      : undefined;
  const fresh = (s) => date(s) && s <= reviewed && (Date.parse(reviewed) - Date.parse(s)) / 86400000 <= 7;
  const price =
    t.priceLines?.length === 1 &&
    t.priceLines[0].replace(/[\u00a0\u202f ]/g, '').match(/^(\d+(?:[,.]\d{1,2})?)zł\/szt\.$/);
  const sale =
    price &&
    fresh(t.date) &&
    (ca ? t.seller === 'Castorama Polska' : t.available) &&
    valid(parse(price[1]), 0.01, 100000);
  const prior =
    previous?.sourceUrl === url &&
    previous.sku === sku &&
    fresh(previous.fetchedAt) &&
    valid(previous.value, 0.01, 100000) &&
    (!previous.unit || previous.unit === 'szt.');
  const useOld = prior && (!sale || previous.fetchedAt > t.date);
  const value = useOld ? previous.value : sale ? parse(price[1]) : undefined;
  const common = {
    store,
    sku,
    name,
    sourceUrl: url,
    image,
    currency: 'PLN',
    fetchedAt: useOld ? previous.fetchedAt : sale ? t.date : reviewed,
    value,
    colour: d['Kolor'],
  };
  let shape = form(d['Kształt produktu'] || d['Kształt'] || d['Typ kabiny prysznicowej'] || '') ?? form(name);
  const dispenser = cm(d['Średnica odpływu']);
  const outletMm = dispenser ? Math.round(dispenser * 10) : undefined;
  if (/^Brodzik /i.test(name)) {
    const a = cm(d['Długość (cm)'] ?? d['Długość produktu'] ?? d['Długość']),
      b = cm(d['Szerokość (cm)'] ?? d['Szerokość produktu'] ?? d['Szerokość']);
    const heightCm = cm(d['Wysokość (cm)'] ?? d['Wysokość produktu'] ?? d['Wysokość']);
    if (
      !valid(a, 50, 250) ||
      !valid(b, 50, 250) ||
      !valid(heightCm, 1, 65) ||
      !['round', 'rectangle', 'square', 'pentagon'].includes(shape)
    )
      return;
    if (shape === 'square' && a !== b) return;
    if (shape === 'rectangle' && a === b) shape = 'square';
    if (shape === 'round' && a !== b) return;
    const pair = name.match(/\b(\d{2,3})\s*[x×]\s*(\d{2,3})(?:\s*(?:cm|x|×)|\b)/i);
    const titleHeight = name.match(/\b\d{2,3}\s*[x×]\s*\d{2,3}\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*cm\b/i);
    if (titleHeight && parse(titleHeight[1]) !== heightCm) return;
    if (
      pair &&
      [a, b].sort((a, b) => a - b).join() !==
        pair
          .slice(1)
          .map(Number)
          .sort((a, b) => a - b)
          .join()
    )
      return;
    return {
      tray: {
        ...common,
        shape,
        widthCm: Math.max(a, b),
        depthCm: Math.min(a, b),
        heightCm,
        outletMm,
        siphon: flag(d['Syfon w komplecie']),
        radiusCm: cm(d['Promień']) ?? undefined,
      },
    };
  }
  const tub = /^Wanna /i.test(name);
  if (!tub && !/^Kabina /i.test(name)) return;
  const walkIn =
    !tub && /walk[ -]?in|panel szklany|ścianka prysznicowa/i.test(name + ' ' + d['Typ produktu']);
  const width = cm(d['Szerokość produktu'] ?? d['Szerokość kabiny'] ?? d['Szerokość']);
  const length = cm(
    tub ? (d['Długość produktu'] ?? d['Długość']) : (d['Głębokość produktu'] ?? d['Długość kabiny'])
  );
  let widthCm = tub ? length : (width ?? (!walkIn && length ? cm(d['Długość produktu']) : null)),
    depthCm = walkIn ? null : tub ? width : length;
  let heightCm = cm(d['Wysokość produktu'] ?? d['Wysokość kabiny'] ?? d['Wysokość']);
  const triple = name.match(
    /\b(\d{2,3}(?:[.,]\d+)?)\s*[x×]\s*(\d{2,3}(?:[.,]\d+)?)\s*[x×]\s*(\d{2,3}(?:[.,]\d+)?)\s*cm\b/i
  );
  let fromName;
  if (!tub && !walkIn && triple) {
    const [x, y, z] = triple.slice(1).map(parse);
    const fit = (a, b) => (widthCm == null || widthCm === a) && (depthCm == null || depthCm === b);
    if ((!fit(x, y) && !fit(y, x)) || (heightCm != null && heightCm !== z)) return;
    if (widthCm == null || depthCm == null || heightCm == null) {
      const reverse = !fit(x, y);
      widthCm = reverse ? y : x;
      depthCm = reverse ? x : y;
      heightCm = z;
      fromName = true;
    }
  }
  if (!tub && !walkIn && widthCm && depthCm && shape === 'square' && widthCm !== depthCm) return;
  if (
    !valid(widthCm, 40, 300) ||
    (depthCm != null && !valid(depthCm, 40, 300)) ||
    (heightCm != null && !valid(heightCm, tub ? 25 : 120, tub ? 115 : 300))
  )
    return;
  const explicit = flag(d['Brodzik w komplecie'] ?? d['Brodzik prysznicowy w zestawie']);
  const included = /bez brodzika/i.test(name + ' ' + d['Typ produktu'])
    ? false
    : /brodzikiem|i brodzik\b|(?:niski|wysoki) brodzik\b/i.test(name + ' ' + d['Typ produktu']) ||
        /(?:^|, | i |niski |wysoki )brodzik(?:,|$| )/i.test(d['W zestawie'] ?? '')
      ? true
      : undefined;
  if (explicit != null && included != null && explicit !== included) return;
  const trayIncluded = tub || walkIn ? undefined : (explicit ?? included);
  const trayHeight = trayIncluded && cm(d['Wysokość brodzika']);
  const bath = {
    shape: walkIn ? undefined : shape,
    walkIn: walkIn || undefined,
    fromName,
    doors: d['Typ drzwi'] ?? d['Sposób otwierania'],
    side: /^(lewa|prawa)$/i.test(d.Typ) ? d.Typ.toLowerCase() : undefined,
    trayIncluded,
    trayHeightCm: valid(trayHeight, 1, 60) ? trayHeight : undefined,
    radiusCm: cm(d['Promień']) ?? undefined,
  };
  return { model: { ...common, kind: tub ? 'bathtub' : 'shower', widthCm, depthCm, heightCm, bath } };
}
// A full refresh of one chain preserves the other chains in the catalogue.
export function saveTrays(trays, stores) {
  const path = new URL('../artifacts/mobile/data/designer-trays.ts', import.meta.url);
  const old = readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.startsWith('  {'))
    .map((l) => JSON.parse(l.trim().slice(0, -1)))
    .filter((t) => !stores.includes(t.store));
  assert(
    stores.every((store) => trays.some((p) => p.store === store)) &&
      trays.every((t) => stores.includes(t.store))
  );
  const all = [...old, ...trays].sort((a, b) => a.sourceUrl.localeCompare(b.sourceUrl, 'en'));
  assert(new Set(all.map((t) => t.sourceUrl)).size === all.length);
  writeFileSync(
    path,
    "// Generated by scripts/designer-bath.mjs and designer-mk-bath.mjs. Dimensions of one tray in cm.\nimport type { ShowerTray } from '@/features/room-designer/shower-trays';\nexport const SHOWER_TRAYS: readonly ShowerTray[] = [\n" +
      all.map((t) => '  // source: ' + t.sourceUrl + '\n  ' + JSON.stringify(t) + ',').join('\n') +
      '\n];\n'
  );
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [input, photos, output, reviewed] = process.argv.slice(2);
  const json = (file) => JSON.parse(readFileSync(file, 'utf8'));
  const pictures = json(photos),
    models = [],
    trays = [],
    seen = new Set(),
    existing = new Map();
  for (const dataset of ['shop-prices', 'models']) {
    const rows = readFileSync(
      new URL('../artifacts/mobile/data/designer-' + dataset + '.ts', import.meta.url),
      'utf8'
    ).split(/\r?\n/);
    for (const line of rows.filter((l) => l.startsWith('  {'))) {
      const t = JSON.parse(line.trim().slice(0, -1));
      if (t.value != null) existing.set(t.sourceUrl, t);
    }
  }
  for (const rec of json(input)) {
    assert(!seen.has(rec.url), 'Duplicate article');
    seen.add(rec.url);
    const x = readBath(rec, reviewed, pictures[rec.sku], existing.get(rec.url));
    if (x?.tray) trays.push(x.tray);
    if (x?.model) models.push(x.model);
  }
  assert(models.length && trays.length);
  writeFileSync(output, JSON.stringify(models));
  saveTrays(trays, ['castorama', 'bricomarche']);
  for (const [kind, list] of Object.entries({ trays, models }))
    console.log(
      kind,
      list.length,
      'complete',
      list.filter((t) => t.depthCm && t.heightCm).length,
      'prices',
      list.filter((t) => t.value).length,
      'photos',
      list.filter((t) => t.image).length
    );
}
