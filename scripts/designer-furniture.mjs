// Read a small cross-section of home furnishings for each room. Only public, listed product pages.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, existsSync, writeFileSync, readdirSync, readFileSync } from 'node:fs';
import { setTimeout as pause } from 'node:timers/promises';
import { join } from 'node:path';
const [index, dir, limit, area, previous] = process.argv.slice(2);
if (!index || !dir) throw Error('Provide the read-only catalogue and observations directory');
const db = new DatabaseSync(index, { readOnly: true });
mkdirSync(dir, { recursive: true });
const kinds = {
  sofa: 'sofa',
  fotel: 'armchair',
  'stolik kawowy': 'coffee-table',
  'szafka rtv': 'tv-stand',
  regał: 'shelf',
  łóżko: 'bed',
  'szafka nocna': 'nightstand',
  szafa: 'wardrobe',
  komoda: 'dresser',
  zlewozmywak: 'sink',
  stół: 'dining-table',
  krzesło: 'chair',
  wanna: 'bathtub',
  'kabina prysznicowa': 'shower',
  'kompakt wc': 'toilet',
  umywalka: 'washbasin',
  biurko: 'desk',
  'krzesło biurowe': 'office-chair',
  'lampa podłogowa': 'floor-lamp',
  lustro: 'mirror',
};
if (area === '--bathroom') {
  for (const key of Object.keys(kinds)) delete kinds[key];
  Object.assign(kinds, {
    lustro: 'mirror',
    'szafka lustrzana': 'wall-cabinet',
    kompakt: 'toilet',
  });
}
if (area === '--lighting') {
  for (const key of Object.keys(kinds)) delete kinds[key];
  Object.assign(kinds, {
    'plafon': 'ceiling-lamp',
    'lampa sufitowa': 'ceiling-lamp',
    'lampa wisząca': 'ceiling-lamp',
    'lampa podłogowa': 'floor-lamp',
  });
}
if (area === '--living') {
  for (const key of ['wanna', 'kabina prysznicowa', 'kompakt wc', 'umywalka', 'lustro', 'zlewozmywak'])
    delete kinds[key];
  Object.assign(kinds, {
    'fotel biurowy': 'office-chair',
    'stolik nocny': 'nightstand',
    ława: 'coffee-table',
    kanapa: 'sofa',
  });
}
const products = db
  .prepare("SELECT sku,name,url,image FROM products WHERE store='merkurymarket' ORDER BY id")
  .all();
const byType = Object.entries(kinds).map(([keyword, kind]) =>
  products
    .filter(
      (p) =>
        p.image &&
        p.name.toLowerCase().startsWith(keyword + ' ') &&
        !/ogrodow|turystycz|dziecięc|zabawk|stelaż do|\bsiedzisko|fotelik|zapasow|wieszak|regał na wino|\bkomplet|zestaw|ze stołem|z krzesłami|ława do|ława ogrodowa|łóżko piętrowe/i.test(
          p.name
        ) &&
        !(kind === 'mirror' && /stojąc|kosmetycz|wolnostoj|stołow|ścienne na pasku|zegar|podłogow/i.test(p.name)) &&
        !(kind === 'armchair' && /biurowy|gamingow/i.test(p.name)) &&
        !(kind === 'chair' && /biurowe/.test(p.name.toLowerCase()))
    )
    .map((p) => ({ ...p, kind }))
);
db.close();
if (area === '--adjustable') {
  const indexBySku = new Map(products.map((p) => [p.sku, p]));
  const selected = [];
  for (const name of readdirSync(previous).filter((n) => /^\d+\.json$/.test(n))) {
    const row = JSON.parse(readFileSync(join(previous, name), 'utf8'));
    const product = indexBySku.get(row.sku);
    if (!product || product.url !== row.url) continue;
    if (
      (['office-chair', 'armchair'].includes(row.kind) && row.details['Wysokość całkowita minimalna']) ||
      (['coffee-table', 'dining-table'].includes(row.kind) && /rozkład/i.test(product.name))
    )
      selected.push({ ...product, kind: row.kind });
  }
  byType.splice(0, byType.length, selected);
}
const keys = new Set([
  'Długość (cm)',
  'Szerokość (cm)',
  'Głębokość (cm)',
  'Wysokość (cm)',
  'Kolor',
  'Wysokość całkowita (cm)',
  'Głębokość całkowita (cm)',
  'Szerokość całkowita (cm)',
  'Wysokość krzesła (cm)',
  'Szerokość krzesła (cm)',
  'Głębokość krzesła (cm)',
  'Wymiary',
  'Średnica (cm)',
  'Średnica (mm)',
  'Grubość (cm)',
  'Grubość (mm)',
  'Głębokość (mm)',
  'Wysokość (mm)',
  'Szerokość (mm)',
  'Długość (mm)',
  'Kształt',
  'Kształt lustra',
  'Oświetlenie',
  'Rodzaj montażu',
  'Sposób montażu',
  'Szerokość lustra (cm)',
  'Wysokość lustra (cm)',
  'Podwieszenie (cm)',
  'Barwa światła',
  'Całościowy strumień świetlny',
  'Strumień świetlny (w lumenach)',
  'Klasa szczelności',
  'Regulator wysokości',
  'Rodzaj źródła światła',
  'Z żarówką w komplecie',
  'Wysokość całkowita minimalna',
  'Wysokość całkowita maksymalna',
  'Długość po rozłożeniu (cm)',
  'Rozkładany blat',
  'Całkowita wysokość krzesła (cm)',
  'Długość przed rozłożeniem (cm)',
]);
let failures = 0;
for (let i = 0; i < Number(limit ?? 4); i++)
  for (const group of byType) {
    const card = group[i];
    if (!card) continue;
    const { sku, kind, url } = card;
    const file = join(dir, sku + '.json');
    if (existsSync(file)) continue;
    if (!/^https:\/\/www\.merkurymarket\.pl\/produkt\/[^/?#]+,\d+\.html$/.test(url) || !/^\d+$/.test(sku))
      throw Error('Invalid URL');
    await pause(3100);
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(16000), redirect: 'error' });
      if ([403, 401, 429].includes(r.status)) throw Error('Blocked ' + r.status);
      if (!r.ok) throw Error('HTTP ' + r.status);
      const s = await r.text();
      const currentName = s
        .match(/<h1\b[^>]*>([\s\S]{1,600}?)<\/h1>/i)?.[1]
        ?.replace(/<[^>]*>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!currentName || currentName.toLowerCase() !== card.name.replace(/\s+/g, ' ').trim().toLowerCase()) {
        console.log('Skipped inconsistent title', sku);
        continue;
      }
      if (s.match(/<link rel="canonical" href="([^"]+)"/i)?.[1]?.replace(/%2C/gi, ',') !== url)
        throw Error('Product mismatch');
      const details = {};
      for (const [, label, raw] of s.matchAll(
        /<div class="label">([^<]+)<\/div>\s*<div class="value [^"]*">([^<]+)<\/div>/g
      )) {
        const field = label.trim().replace(/:+$/, '');
        if (keys.has(field)) details[field] = raw.trim();
      }
      const price = s
        .match(/<p class="cena cena_hu_produkt[^"]*">([\s\S]{1,1600}?)<\/p>/i)?.[1]
        ?.replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      writeFileSync(file, JSON.stringify({ ...card, details, price, observed: new Date().toISOString() }), {
        flag: 'wx',
      });
      failures = 0;
      console.log(kind, sku, price?.slice(0, 40));
    } catch (e) {
      console.error(sku, e.message);
      if (e.message.startsWith('Blocked') || ++failures >= 3) throw e;
    }
  }
