/** Build a private, replaceable full-text index from official product sitemaps.
 * node scripts/designer-index.mjs <maps-directory> <new.sqlite>
 * Never infer a price, pack size, availability or tile suitability from a slug. */
import { DatabaseSync } from 'node:sqlite';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { productTerms, isTileTitle } from '../artifacts/mobile/features/room-designer/search.ts';
import { productPaths as sources } from '../artifacts/mobile/features/room-designer/product-link.ts';
const [directory, target] = process.argv.slice(2);
if (!directory || !target || existsSync(target)) throw Error('Provide input directory and a NEW index file');
const db = new DatabaseSync(target);
db.exec('PRAGMA journal_mode=OFF; PRAGMA synchronous=OFF; PRAGMA temp_store=MEMORY; PRAGMA cache_size=-64000;');
db.exec(
  'CREATE TABLE products (id INTEGER PRIMARY KEY, store TEXT, sku TEXT, name TEXT, url TEXT, image TEXT, UNIQUE(store,sku)); CREATE VIRTUAL TABLE idx USING fts5(words,content="", detail=none, columnsize=0); CREATE TABLE sources (store TEXT PRIMARY KEY, files INTEGER, products INTEGER, created TEXT)'
);
const insert = db.prepare('INSERT OR IGNORE INTO products(store, sku, name, url, image) VALUES (?,?,?,?,?)');
const add = db.prepare('INSERT INTO idx(rowid,words) VALUES (?,?)');
const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replace(/&(?:apos|#39);/g, "'")
    .replace(/&#(\d{1,6});/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&lt;.*?&gt;|<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
for (const [store, pattern] of Object.entries(sources)) {
  const dir = join(directory, store);
  if (!existsSync(dir)) continue;
  const files = readdirSync(dir)
    .filter((f) => /^\d+\.xml$/.test(f))
    .sort((a, b) => parseInt(a) - parseInt(b));
  let count = 0;
  for (const file of files) {
    const xml = readFileSync(join(dir, file), 'utf8');
    if (!xml.trimEnd().endsWith('</urlset>')) throw Error('Incomplete file ' + file);
    db.exec('BEGIN');
    for (const [entry] of xml.matchAll(/<url>[\s\S]*?<\/url>/g)) {
      const url = decode(entry.match(/<loc>(.*?)<\/loc>/)?.[1] ?? '');
      const match = url.match(pattern);
      if (!match || url.length > 700 || url.includes('\\')) continue;
      const sku = match[2] ?? match[1];
      const name = decode(
        entry.match(/<image:title>([\s\S]*?)<\/image:title>/)?.[1] ?? match[1].split('/').pop().replaceAll('-', ' ')
      ).slice(0, 240);
      if (!name) continue;
      const image = decode(entry.match(/<image:loc>(.*?)<\/image:loc>/)?.[1] ?? '');
      const valid =
        /^https:\/\/(?:media\.adeo\.com|www\.merkurymarket\.pl|media\d*\.castorama\.pl|www\.bricomarche\.pl)\//.test(
          image
        ) && image.length < 800;
      const row = insert.run(store, sku, name, url, valid ? image : null);
      if (!row.changes) continue;
      const tokens = productTerms(name + ' ' + sku);
      if (tokens.includes('plytka') && isTileTitle(name)) tokens.push('finishcandidate');
      const words = tokens.map((t) => t.replaceAll('.', 'd')).join(' ');
      add.run(row.lastInsertRowid, 'shop' + store + ' ' + words);
      count++;
    }
    db.exec('COMMIT');
    console.log(store, file, count);
  }
  db.prepare('INSERT INTO sources VALUES (?,?,?,?)').run(store, files.length, count, new Date().toISOString());
}
db.exec('PRAGMA user_version=1');
console.log(db.prepare('SELECT * FROM sources').all());
db.close();
