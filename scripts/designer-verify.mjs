/** node scripts/designer-verify.mjs <index.sqlite> — exercise the actual HTTP handler and source manifest. */
import { strict as assert } from 'node:assert';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { DatabaseSync } from 'node:sqlite';
import { searchProducts } from '../artifacts/api-server/src/lib/designer.cjs';
import { searchTerms } from '../artifacts/mobile/features/room-designer/search.ts';
if (!process.argv[2]) throw Error('Pass the catalogue path');
process.env.REMONT_DESIGNER_DB = process.argv[2];
const db = new DatabaseSync(process.argv[2], { readOnly: true });
assert.equal(db.prepare('PRAGMA user_version').get().user_version, 1);
const rows = db.prepare('SELECT * FROM sources ORDER BY store').all();
assert.equal(
  db.prepare('SELECT count(*) n FROM products').get().n,
  rows.reduce((s, r) => s + r.products, 0)
);
const labels = db.prepare("SELECT 1 FROM sqlite_master WHERE name='product_codes'").get()
  ? db.prepare('SELECT code,productId,url FROM product_codes ORDER BY code,productId').all()
  : [];
const product = db.prepare('SELECT store,sku,url FROM products WHERE id=?');
const references = labels.map(({ code, productId, url }) => {
  const match = product.get(productId);
  assert.match(code, /^\d{6,14}$/);
  assert.equal(match?.url, url, 'Detached label ' + code);
  return { code, productId, url, ...match };
});
db.close();
const server = createServer(searchProducts);
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const get = (q) => fetch('http://127.0.0.1:' + server.address().port + '/api/designer/products?' + q);
try {
  const tiles = 'terms=' + encodeURIComponent(searchTerms('czarna płytka').join(' ') + ' finishcandidate');
  for (const name of ['castorama', 'leroymerlin', 'bricomarche', 'merkurymarket']) {
    const result = await (await get(tiles + '&store=' + name)).json();
    assert(result.items.length > 0, name);
    assert(result.items.every((hit) => hit.store === name && new URL(hit.url).hostname === 'www.' + name + '.pl'));
    assert.equal(result.sources.length, 4);
  }
  const first = await (await get(tiles)).json();
  assert(first.after > 0);
  const next = await (await get(tiles + '&after=' + first.after)).json();
  assert(next.items.length);
  assert(next.items.every((hit) => !first.items.some((other) => other.url === hit.url)));
  assert.equal((await get('terms=abc%22%20OR&store=castorama')).status, 400);
  assert.equal((await get('terms=abc&after=-1')).status, 400);
  assert.equal((await get('terms=abc&store=fake')).status, 400);
  assert.equal((await get('terms=')).status, 400);
  const sku = await (await get('terms=82800797&store=leroymerlin')).json();
  assert(sku.items.some((item) => item.sku === '82800797' && item.image));
  if (references.length) {
    // Start just before the expected hit so an earlier offer in the same store
    // cannot satisfy the assertion, including on an index with more than 20 hits.
    const all = process.argv.includes('--all-codes');
    const sample = all ? references : references.filter((_, n) => n % Math.ceil(references.length / 16) === 0);
    for (const { code, productId, url, store, sku } of sample) {
      const response = await get(`terms=${code}&store=${store}&after=${productId - 1}`);
      assert.equal(response.status, 200);
      const [hit] = (await response.json()).items;
      assert.deepEqual([hit?.cursor, hit?.url, hit?.store, hit?.sku], [productId, url, store, sku], code);
    }
    console.log('Verified product numbers through HTTP', sample.length, '/', references.length);
  }
  delete process.env.REMONT_DESIGNER_DB;
  assert.equal((await get(tiles)).status, 503);
  console.table(rows);
  console.log('OK: stores, matching, pagination, SKU, photo, input validation, missing index');
} finally {
  server.close();
}
