// Read-only distribution copy for the designer HTTP handler. Always run imports against
// the full working database. This script never changes or replaces an existing snapshot.
// node --no-warnings scripts/designer-compact.mjs source.sqlite new.sqlite
import { strict as assert } from 'node:assert';
import { DatabaseSync } from 'node:sqlite';
import { constants, copyFileSync, existsSync, mkdtempSync, statSync, unlinkSync, rmdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const [, , source, target] = process.argv;
assert(source && target, 'Specify an original and an unused output path');
assert(!existsSync(target), 'Output already exists');
const db0 = new DatabaseSync(source, { readOnly: true });
try {
  assert.equal(db0.prepare('PRAGMA user_version').get().user_version, 1);
  assert.equal(db0.prepare("SELECT type FROM sqlite_master WHERE name='products'").get()?.type, 'table');
  assert.equal(db0.prepare('PRAGMA journal_mode').get().journal_mode, 'delete');
} finally {
  db0.close();
}
const scratch = mkdtempSync(join(dirname(resolve(target)), '.designer-stage-'));
const work = join(scratch, 'work.sqlite');
const packed = join(scratch, 'packed.sqlite');
const product = 'https://www.leroymerlin.pl/produkty/';
const media = 'https://media.adeo.com/mkp/';
const end = '/media.jpg';
try {
  copyFileSync(source, work, constants.COPYFILE_EXCL);
  const db = new DatabaseSync(work);
  try {
    // All modifications are in a disposable copy. Keep the original FTS5 index,
    // its tokens, the source manifest and every existing cursor in place.
    db.exec('PRAGMA journal_mode=OFF; PRAGMA synchronous=OFF; PRAGMA cache_size=-32768;');
    db.exec('CREATE TABLE cards(id INTEGER PRIMARY KEY, s, sku TEXT, name TEXT, path, pic)');
    db.prepare(
      "INSERT INTO cards SELECT id, CASE store WHEN 'leroymerlin' THEN 0 ELSE store END,sku,name," +
        "CASE WHEN store='leroymerlin' AND substr(url,1,length($product))=$product AND " +
        "length(url)>length($product)+length(sku)+6 AND substr(url,-length(sku)-6)='-'||sku||'.html' " +
        'THEN CAST(substr(url, length($product)+1, length(url)-length($product)-length(sku)-6) AS BLOB) ELSE url END,' +
        'CASE WHEN length(image)=length($media)+32+length($suffix) AND substr(image,1,length($media))=$media ' +
        "AND substr(image,-length($suffix))=$suffix AND substr(image,length($media)+1,32) NOT GLOB '*[^0-9a-f]*' " +
        'THEN unhex(substr(image,length($media)+1,32)) ELSE image END FROM products NOT INDEXED'
    ).run({ $product: product, $media: media, $suffix: end });
    db.exec('DROP TABLE products; CREATE INDEX cards_sku ON cards(sku)');
    db.exec(
      "CREATE VIEW products AS SELECT id,CASE s WHEN 0 THEN 'leroymerlin' ELSE s END AS store,sku,name," +
        "CASE typeof(path) WHEN 'blob' THEN '" +
        product +
        "'||CAST(path AS TEXT)||'-'||sku||'.html' ELSE path END AS url," +
        "CASE typeof(pic) WHEN 'blob' THEN '" +
        media +
        "'||lower(hex(pic))||'" +
        end +
        "' ELSE pic END AS image FROM cards"
    );
    db.prepare('VACUUM INTO ?').run(packed);
  } finally {
    db.close();
  }
  const check = new DatabaseSync(packed, { readOnly: true });
  try {
    check.prepare('ATTACH DATABASE ? AS full').run(resolve(source));
    check.exec('PRAGMA query_only=ON');
    assert.equal(check.prepare('PRAGMA main.quick_check').get().quick_check, 'ok');
    assert.equal(check.prepare('PRAGMA main.user_version').get().user_version, 1);
    const count = check.prepare('SELECT count(*) n FROM full.products').get().n;
    assert.equal(check.prepare('SELECT sum(products) n FROM main.sources').get().n, count);
    assert.equal(check.prepare('SELECT count(*) n FROM main.products').get().n, count);
    // Compare NULLs, transformed URLs and all other fields. A sample is not sufficient.
    const mismatch = check
      .prepare(
        'SELECT a.id FROM full.products a NOT INDEXED LEFT JOIN main.products b ON b.id=a.id ' +
          'WHERE b.id IS NULL OR a.store IS NOT b.store OR a.sku IS NOT b.sku OR a.name IS NOT b.name OR a.url IS NOT b.url OR a.image IS NOT b.image LIMIT 1'
      )
      .get();
    assert.equal(mismatch, undefined, 'Product difference at ' + mismatch?.id);
    const tables = ['sources', 'idx_data', 'idx_idx', 'idx_config'];
    if (check.prepare("SELECT 1 FROM full.sqlite_master WHERE name='product_codes'").get()) tables.push('product_codes');
    for (const table of tables) {
      for (const [a, b] of [
        ['main', 'full'],
        ['full', 'main'],
      ]) {
        assert.equal(
          check
            .prepare(
              'SELECT * FROM ' + a + '.' + table + ' EXCEPT SELECT * FROM ' + b + '.' + table + ' LIMIT 1'
            )
            .get(),
          undefined,
          table
        );
      }
    }
    const plan = (sql) =>
      check
        .prepare('EXPLAIN QUERY PLAN ' + sql)
        .all()
        .map((row) => row.detail)
        .join('; ');
    assert.match(
      plan("SELECT sku,store,url FROM products WHERE store='merkurymarket' AND sku=?"),
      /SEARCH cards USING INDEX cards_sku/
    );
    const fts =
      'SELECT products.id AS cursor,store,sku,name,url,image FROM idx JOIN products ON products.id=idx.rowid WHERE idx MATCH ? AND idx.rowid > ? ORDER BY idx.rowid LIMIT 21';
    assert.match(plan(fts), /SEARCH cards USING INTEGER PRIMARY KEY/);
    for (const phrase of [
      '"czarn" AND "plytka" AND "finishcandidate"',
      '"shopmerkurymarket"',
      '"shopcastorama"',
      '"shopbricomarche"',
      '"shopleroymerlin"',
    ]) {
      assert.ok(check.prepare(fts).all(phrase, 0).length);
    }
    console.log(
      JSON.stringify({ verified: count, original: statSync(source).size, compact: statSync(packed).size })
    );
  } finally {
    check.close();
  }
  copyFileSync(packed, target, constants.COPYFILE_EXCL);
} finally {
  // Only files created inside this operation's own new directory.
  for (const path of [work, packed]) if (existsSync(path)) unlinkSync(path);
  rmdirSync(scratch);
}
