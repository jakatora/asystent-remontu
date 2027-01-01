/** Ship a compact, searchable subset when the server is unavailable. Product URLs are the sources. */
import { DatabaseSync } from 'node:sqlite';
import { writeFileSync } from 'node:fs';
const db = new DatabaseSync(process.argv[2], { readOnly: true });
if (db.prepare('PRAGMA user_version').get().user_version !== 1) throw Error('Incomplete index');
const rows = db
  .prepare(
    "SELECT store,sku,name,url,image FROM idx JOIN products ON products.id=idx.rowid WHERE idx MATCH 'finishcandidate' ORDER BY idx.rowid"
  )
  .all();
const counts = {};
const list = [];
for (const row of rows) {
  counts[row.store] = (counts[row.store] ?? 0) + 1;
  list.push([row.store, row.sku, row.name, row.url, row.image]);
}
if (!counts.bricomarche || !counts.leroymerlin || !counts.castorama || !counts.merkurymarket)
  throw Error('Missing shop');
console.log(counts, rows.length);
writeFileSync(
  new URL('../artifacts/mobile/data/designer-tiles.json', import.meta.url),
  '[\n' + list.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n'
);
db.close();
