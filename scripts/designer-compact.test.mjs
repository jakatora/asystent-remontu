import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtempSync, readFileSync, rmSync, existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { spawnSync } from 'node:child_process';
const script = fileURLToPath(new URL('./designer-compact.mjs', import.meta.url));
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'room-designer-index-'));
  const src = join(dir, 'input.sqlite'),
    out = join(dir, 'out.sqlite');
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const db = new DatabaseSync(src);
  db.exec(`PRAGMA user_version=1;
 CREATE TABLE products(id INTEGER PRIMARY KEY, store TEXT, sku TEXT, name TEXT, url TEXT, image TEXT);
 CREATE TABLE sources(store TEXT, products INTEGER);
 CREATE VIRTUAL TABLE idx USING fts5(title, content='');`);
  const media = 'https://media.adeo.com/mkp/0123456789abcdef0123456789abcdef/media.jpg';
  const base = 'https://www.leroymerlin.pl/produkty/';
  const data = [
    [1, 'leroymerlin', '001', 'Płytka łódź', base + 'ceramika-łódź-001.html', media],
    [3, 'merkurymarket', '22', 'Model', 'https://www.merkurymarket.pl/test', null],
    [
      9,
      'bricomarche',
      'ab',
      'Gniazdo',
      'https://www.bricomarche.pl/ab',
      'https://api.bricomarche.pl/test.jpg',
    ],
    [15, 'castorama', '001', 'Grunt', 'https://www.castorama.pl/001', ''],
    [23, 'leroymerlin', '030', 'Inny format', base + 'karta-001.html', media.toUpperCase()],
    [24, 'leroymerlin', '040', 'Różne formaty', base + 'karta-040.html?legacy', media.replace('abc', 'ABC')],
  ];
  for (const row of data) {
    db.prepare('INSERT INTO products VALUES(?,?,?,?,?,?)').run(...row);
    db.prepare('INSERT INTO idx(rowid,title) VALUES(?,?)').run(
      row[0],
      'shop' + row[1] + ' czarn plytka finishcandidate'
    );
  }
  db.exec('INSERT INTO sources SELECT store,count(*) FROM products GROUP BY store');
  db.close();
  const run = () => spawnSync(process.execPath, ['--no-warnings', script, src, out], { encoding: 'utf8' });
  return { src, out, data, run };
}
test('lossless URLs, photos, Polish characters, NULLs, repeated SKUs and sparse FTS cursors', (t) => {
  const { src, out, data, run } = fixture(t),
    original = readFileSync(src);
  const r = run();
  assert.equal(r.status, 0, r.stderr);
  const db = new DatabaseSync(out, { readOnly: true });
  try {
    assert.deepEqual(
      db
        .prepare('SELECT * FROM products ORDER BY id')
        .all()
        .map((row) => Object.values(row)),
      data
    );
    assert.equal(db.prepare("SELECT count(*) n FROM cards WHERE typeof(pic)='blob'").get().n, 1);
    assert.deepEqual(
      db
        .prepare("SELECT rowid FROM idx WHERE idx MATCH 'shopleroymerlin' AND rowid>1 ORDER BY rowid")
        .all()
        .map((o) => o.rowid),
      [23, 24]
    );
  } finally {
    db.close();
  }
  assert.deepEqual(readFileSync(src), original);
});
test('refuses to overwrite a snapshot', (t) => {
  const { out, run } = fixture(t);
  writeFileSync(out, 'existing');
  assert.notEqual(run().status, 0);
  assert.equal(readFileSync(out, 'utf8'), 'existing');
});
test('rejects inconsistent source counts without publishing output', (t) => {
  const { src, out, run } = fixture(t);
  const db = new DatabaseSync(src);
  db.exec('UPDATE sources SET products=0');
  db.close();
  assert.notEqual(run().status, 0);
  assert.equal(existsSync(out), false);
});
