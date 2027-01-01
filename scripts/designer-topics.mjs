// Summarise the same title queries used by the app. No data from unverified links.
import { DatabaseSync } from 'node:sqlite';
import { writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { allTopics } from '../artifacts/mobile/features/room-designer/online-kinds.ts';
import { productPaths } from '../artifacts/mobile/features/room-designer/product-link.ts';
if (!process.argv[2]) throw Error('Provide the read-only SQLite index.');
const db = new DatabaseSync(process.argv[2], { readOnly: true });
assert.equal(db.prepare('pragma user_version').get().user_version, 1);
const result = {};
for (const shop of db.prepare('select * from sources order by store').all()) {
  assert.ok(Object.hasOwn(productPaths, shop.store));
  assert.equal(db.prepare('select count(*) n from products where store=?').get(shop.store).n, shop.products);
  assert.equal(new Date(shop.created).toISOString(), shop.created);
  result[shop.store] = { created: shop.created, products: shop.products, counts: {} };
}
assert.equal(Object.keys(result).length, 4);
const stmt = db.prepare('select count(*) n from idx where idx match ?');
for (const { words } of allTopics) {
  assert.match(words, /^[a-z0-9]+(?: [a-z0-9]+)*$/);
  let total = 0;
  for (const [shop, info] of Object.entries(result)) {
    const tokens = [...words.split(' '), 'shop' + shop];
    const query = tokens.map((w) => '"' + w + '"').join(' AND ');
    const n = stmt.get(query).n;
    assert.ok(n <= info.products);
    assert.ok(!Object.hasOwn(info.counts, words));
    info.counts[words] = n;
    total += n;
  }
  assert.equal(
    total,
    stmt.get(
      words
        .split(' ')
        .map((w) => '"' + w + '"')
        .join(' AND ')
    ).n
  );
  if (total < 8) console.log('Rare', words, total);
}
db.close();
console.log(
  allTopics.length,
  'topics',
  Object.values(result).map((x) => Object.values(x.counts).filter((n) => n > 0).length)
);
writeFileSync(
  new URL('../artifacts/mobile/data/designer-topics.json', import.meta.url),
  JSON.stringify(result, null, 2) + '\n'
);
