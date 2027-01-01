// Read the public product observations collected using designer-merkury.mjs --bath-fixtures.
// A missing price is allowed. A disputed SKU or footprint must not become a measured fixture.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { saveTrays } from './designer-bath.mjs';

const number = (s) =>
  typeof s === 'string' && /^\d+(?:[.,]\d{1,3})?$/.test(s) ? Number(s.replace(',', '.')) : undefined;
const inRange = (n, lo, hi) => Number.isFinite(n) && n >= lo && n <= hi;
const yes = (s) => (/^tak$/i.test(s) ? true : /^nie$/i.test(s) ? false : undefined);
const shape = (s) =>
  /półokrąg|półkole/i.test(s)
    ? 'round'
    : /pięciokąt|pentagon/i.test(s)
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
const pairs = (a, b, x, y, tolerance = 0) =>
  Math.min(Math.max(Math.abs(a - x), Math.abs(b - y)), Math.max(Math.abs(a - y), Math.abs(b - x))) <=
  tolerance;
export function readMkBath(t, row, reviewed) {
  const { name, sku, url, image, details: d, observed, article } = t;
  const reject = (why) => ({ why });
  if (
    row?.store !== 'merkurymarket' ||
    row.sku !== sku ||
    row.url !== url ||
    !d ||
    !name ||
    !/^\d+$/.test(sku) ||
    !/^\d{5,10}$/.test(article) ||
    !/^https:\/\/www\.merkurymarket\.pl\/produkt\/[^/?#]+,\d+\.html$/.test(url) ||
    !url.endsWith(',' + sku + '.html')
  )
    return reject('identity');
  const date = Date.parse(observed),
    day = Date.parse(reviewed);
  if (
    !Number.isFinite(day) ||
    new Date(day).toISOString().slice(0, 10) !== reviewed ||
    !Number.isFinite(date) ||
    date >= day + 86400000 ||
    date < day - 7 * 86400000 ||
    t.disabled
  )
    return reject('unavailable');
  const tray = /^brodzik /i.test(name),
    tub = /^wanna /i.test(name),
    shower = /^kabina /i.test(name);
  if (
    (!tub && !tray && !shower) ||
    name.split(' ')[0].toLowerCase() !== row.name.split(' ')[0].toLowerCase() ||
    /do brodzika|do wanny|zestaw mebli|akcesoria|zlewozmywak|ogrodow|kąpielowa dla dzieci/i.test(name)
  )
    return reject('type');
  const photo =
    row.image === image &&
    image?.startsWith('https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/' + sku + '/')
      ? image
      : undefined;
  const unit = number(t.price?.replace(/\s/g, '').match(/^(\d+(?:[,.]\d{1,2})?)zł\/szt\.?$/i)?.[1]);
  const one = t.offers?.[0];
  const value =
    t.cart &&
    one?.[0] === '1' &&
    /^1 szt\.?$/i.test(one[1]) &&
    inRange(unit, 1, 100000) &&
    number(t.currentTotal?.replace(/\s/g, '')) === unit
      ? unit
      : undefined;
  const base = {
    name,
    sku,
    store: 'merkurymarket',
    sourceUrl: url,
    image: photo,
    currency: 'PLN',
    fetchedAt: new Date(date).toISOString().slice(0, 10),
    value,
    colour: d.Kolor ?? d['Kolor profilu'],
  };
  const walkIn = shower && /walk[ -]?in|ścianka prysznicowa/i.test(name);
  // These are still genuine offers for shopping. Keep disputed dimensions
  // out of the model and matching-tray lists, even when the price is known.
  const manual = (why) => ({ why, manual: { ...base, article, why } });
  let a = number(d['Długość (cm)']),
    b = number(d['Szerokość (cm)']);
  const h = number(d['Wysokość całkowita (cm)'] ?? d['Wysokość (cm)']);
  if (!inRange(a, 40, 300) || (!walkIn && !inRange(b, 40, 300))) return manual('size');
  if (h != null && !inRange(h, tray ? 1 : tub ? 25 : 120, tray ? 65 : tub ? 115 : 300))
    return manual('height');
  const title = name.match(
    /\b(\d{2,3}(?:[.,]\d+)?)\s*[x×]\s*(\d{2,3}(?:[.,]\d+)?)(?:\s*[x×]\s*(\d{1,3}(?:[.,]\d+)?))?(?=\s|$|cm\b)/i
  );
  let titleHeightCm;
  if (title && !walkIn) {
    const [x, y, z] = title.slice(1).map(number);
    if (!pairs(a, b, x, y, 0.5)) return manual('title');
    if (z != null && h != null && Math.abs(z - h) > 0.001) {
      if (tray && inRange(z, 1, 65)) titleHeightCm = z;
      else if (tray || Math.abs(z - h) > 0.5) return manual('title');
    }
  }
  const form = d['Kształt'] ?? d[tray ? 'Kształt brodzika' : tub ? 'Kształt wanny' : 'Kształt kabiny'];
  let outline = shape(form) ?? shape(name);
  if (shape(form) && shape(name) && shape(form) !== shape(name)) return manual('shape conflict');
  if (outline === 'square' && a !== b) return manual('not square');
  if (outline === 'rectangle' && a === b) outline = 'square';
  const rawRadius = number(d['Promień (cm)']) ?? number(d['Promień (mm)']) / 10;
  const radiusCm = inRange(rawRadius, 5, Math.min(a, b)) ? rawRadius : undefined;
  if (tray) {
    if (
      !h ||
      !['square', 'rectangle', 'round', 'pentagon'].includes(outline) ||
      (outline === 'round' && a !== b)
    )
      return manual('tray');
    const outlet = number(d['Średnica odpływu (mm)']);
    return {
      tray: {
        ...base,
        article,
        shape: outline,
        widthCm: Math.max(a, b),
        depthCm: Math.min(a, b),
        heightCm: h,
        titleHeightCm,
        radiusCm,
        siphon: yes(d['Syfon w komplecie']),
        outletMm: inRange(outlet, 20, 150) ? outlet : undefined,
      },
    };
  }
  const bath = { shape: walkIn ? undefined : outline, article, radiusCm };
  if (shower) {
    const include = yes(d['Kabina z brodzikiem'] ?? d['Brodzik w zestawie']);
    const label = name + ' ' + (t.categories ?? []).join(' ');
    const fromTitle = /bez brodzika/i.test(label) ? false : /z brodzikiem/i.test(label) ? true : undefined;
    if (include != null && fromTitle != null && include !== fromTitle) return manual('kit conflict');
    if (!walkIn && !outline) return manual('shape');
    Object.assign(bath, {
      walkIn: walkIn || undefined,
      trayIncluded: walkIn ? undefined : (include ?? fromTitle),
      frame: d['Kolor profilu'],
      doors: d['Typ otwierania'],
    });
    const trayHeight = number(d['Wysokość brodzika (cm)']);
    if (bath.trayIncluded && inRange(trayHeight, 1, 60)) bath.trayHeightCm = trayHeight;
  } else {
    const capacity = number(d['Pojemność (l)']);
    const style = /przyścien|przyscien/i.test(name)
      ? 'wall'
      : /wolnostoj/i.test(name + ' ' + d.Typ)
        ? 'island'
        : /do zabudowy/i.test(name + ' ' + d.Typ)
          ? 'built-in'
          : undefined;
    Object.assign(bath, {
      style,
      siphon: yes(d['Syfon w komplecie']),
      support: yes(d['Stelaż w komplecie']),
      side: /\blewa\b/i.test(name) ? 'lewa' : /\bprawa\b/i.test(name) ? 'prawa' : undefined,
      capacityLitres:
        inRange(capacity, 25, 1200) && (!h || capacity < (a * b * h) / 1000) ? capacity : undefined,
    });
  }
  return {
    model: {
      ...base,
      bath,
      kind: tub ? 'bathtub' : 'shower',
      widthCm: a,
      depthCm: walkIn ? null : b,
      heightCm: h ?? null,
    },
  };
}
export function saveManual(manual) {
  writeFileSync(
    new URL('../artifacts/mobile/data/designer-bath-manual.ts', import.meta.url),
    [
      '// Generated by scripts/designer-mk-bath.mjs. For shopping only. No automatic fit.',
      'export const BATH_MANUAL: readonly {store:"merkurymarket";sku:string;name:string;sourceUrl:string;article:string;currency:"PLN";fetchedAt:string;value?:number;image?:string;colour?:string;why:string}[] = [',
      ...manual.flatMap((p) => ['  // source: ' + p.sourceUrl, '  ' + JSON.stringify(p) + ',']),
      '];',
      '',
    ].join('\n')
  );
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [dbFile, dir, output, reviewed, mode] = process.argv.slice(2);
  const db = new DatabaseSync(dbFile, { readOnly: true });
  const source = db
    .prepare("select * from products where store='merkurymarket'")
    .all()
    .filter((t) => /^(wanna|kabina|brodzik) /i.test(t.name));
  db.close();
  const bySku = new Map(source.map((t) => [t.sku, t]));
  const models = [],
    manual = [],
    trays = [],
    problems = [],
    seen = new Set();
  for (const file of readdirSync(dir)
    .filter((p) => /^\d+\.json$/.test(p))
    .sort()) {
    const t = JSON.parse(readFileSync(join(dir, file), 'utf8'));
    if (file !== t.sku + '.json' || seen.has(t.sku) || !bySku.has(t.sku))
      throw Error('Unknown product ' + file);
    const v = readMkBath(t, bySku.get(t.sku), reviewed);
    seen.add(t.sku);
    if (v.model) models.push(v.model);
    if (v.tray) trays.push(v.tray);
    if (v.manual) manual.push(v.manual);
    if (v.why) problems.push([t.sku, v.why, t.name]);
  }
  const missing = source.filter((t) => !seen.has(t.sku)).map((t) => t.sku);
  writeFileSync(output + '.audit.json', JSON.stringify({ missing, problems }));
  for (const [kind, rows] of Object.entries({ trays, models, manual }))
    console.log(
      kind,
      rows.length,
      'price',
      rows.filter((t) => t.value).length,
      'image',
      rows.filter((t) => t.image).length,
      'manual',
      rows.filter((t) => !t.heightCm || !t.depthCm || t.titleHeightCm).length
    );
  console.log('missing', missing.length, 'rejected', problems.length);
  writeFileSync(output, JSON.stringify(models));
  writeFileSync(output + '.manual.json', JSON.stringify(manual));
  writeFileSync(output + '.trays.json', JSON.stringify(trays));
  if (mode === '--publish') {
    if (!models.length || !trays.length || missing.length || problems.some((t) => t[1] === 'identity'))
      throw Error('Verify the complete capture before generating trays.');
    saveTrays(trays, ['merkurymarket']);
    saveManual(manual);
  }
}
