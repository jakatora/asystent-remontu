// Read a small cross-section of home furnishings for each room. Only public, listed product pages.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { setTimeout as pause } from 'node:timers/promises';
import { join } from 'node:path';
const [index, dir, limit] = process.argv.slice(2);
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
const products = db.prepare("SELECT sku,name,url,image FROM products WHERE store='merkurymarket' ORDER BY id").all();
const byType = Object.entries(kinds).map(([keyword, kind]) =>
  products
    .filter(
      (p) =>
        p.image &&
        p.name.toLowerCase().startsWith(keyword + ' ') &&
        !/ogrodow|turystycz|dziecięc|zabawk|stelaż do|\bsiedzisko|fotelik|zapasow|wieszak|fotel biurowy|regał na wino/i.test(
          p.name
        ) &&
        !(kind === 'chair' && /biurowe/.test(p.name.toLowerCase()))
    )
    .map((p) => ({ ...p, kind }))
);
db.close();
const keys = new Set([
  'Długość (cm)',
  'Szerokość (cm)',
  'Głębokość (cm)',
  'Wysokość (cm)',
  'Kolor',
  'Wysokość całkowita (cm)',
  'Średnica (cm)',
  'Wysokość całkowita minimalna',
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
