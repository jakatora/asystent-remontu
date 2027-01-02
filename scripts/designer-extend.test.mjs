import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtempSync, readFileSync, rmSync, existsSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { spawnSync } from 'node:child_process';

const script = fileURLToPath(new URL('./designer-extend.mjs', import.meta.url));
const handler = fileURLToPath(new URL('../artifacts/api-server/src/lib/designer.cjs', import.meta.url));
const code = '4003992570830';
const panel = {
  sku: 'panel-podlogowy-dab-lugano-ac5-8mm',
  store: 'bricomarche',
  url: 'https://www.bricomarche.pl/panel-podlogowy-dab-lugano-ac5-8mm',
  codes: [code],
};
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'room-designer-codes-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const base = join(dir, 'base.sqlite');
  const facts = join(dir, 'facts.gz');
  const patch = join(dir, 'labels.gz');
  const result = join(dir, 'merged.sqlite');
  const db = new DatabaseSync(base);
  db.exec(`PRAGMA user_version=1;
    CREATE TABLE products(id INTEGER PRIMARY KEY, store TEXT, sku TEXT, name TEXT, url TEXT, image TEXT, UNIQUE(store,sku));
    CREATE TABLE sources(store TEXT, products INTEGER, created TEXT);
    INSERT INTO sources VALUES ('castorama',1,'2027-01-01'),('bricomarche',1,'2027-01-01');
    CREATE VIRTUAL TABLE idx USING fts5(words,content='',detail=none,columnsize=0);`);
  const add = db.prepare('INSERT INTO products VALUES(?,?,?,?,?,NULL)');
  add.run(1, 'castorama', code, 'Panel', 'https://www.castorama.pl/panel/' + code + '_CAPL.prd');
  add.run(2, panel.store, panel.sku, 'Panel Lugano', panel.url);
  const words = db.prepare('INSERT INTO idx(rowid,words) VALUES(?,?)');
  words.run(1, 'shopcastorama panel ' + code);
  words.run(2, 'shopbricomarche panel lugano');
  db.close();
  writeFileSync(facts, gzipSync(JSON.stringify({ created: '2027-01-02T07:12:06.976Z', rows: [panel] })));
  const run = (...args) =>
    spawnSync(process.execPath, ['--no-warnings', script, ...args], { encoding: 'utf8' });
  const produced = run('supplement', facts, base, patch);
  assert.equal(produced.status, 0, produced.stderr);
  return { dir, base, facts, patch, result, run };
}

test('adding a label already present at another store keeps both offers and their row IDs', (t) => {
  const { dir, base, facts, patch, result, run } = fixture(t);
  const delta = JSON.parse(gunzipSync(readFileSync(patch)));
  assert.deepEqual(delta.references, [{ id: 2, ...panel }]);
  assert.deepEqual(delta.rows, []);
  const merged = run('merge', patch, base, result);
  assert.equal(merged.status, 0, merged.stderr);
  const empty = join(dir, 'empty.gz');
  const checked = run('supplement', facts, result, empty);
  assert.equal(checked.status, 0, checked.stderr);
  assert.equal(existsSync(empty), false);
  const api = spawnSync(
    process.execPath,
    [
      '--no-warnings',
      '-e',
      `
    process.env.REMONT_DESIGNER_DB = process.argv[1];
    const {searchProducts} = require(process.argv[2]);
    for (const suffix of ['', '&store=castorama', '&store=bricomarche', '&after=1', '&after=2', '+lugano', '+absent']) {
      const url = '/?terms=${code}'+suffix;
      searchProducts({url},{setHeader(){},end(s){console.log(JSON.stringify(JSON.parse(s).items.map(p=>p.cursor)))}});
    }
  `,
      result,
      handler,
    ],
    { encoding: 'utf8' }
  );
  assert.equal(api.status, 0, api.stderr);
  assert.deepEqual(
    api.stdout
      .trim()
      .split(/\r?\n/)
      .map((s) => JSON.parse(s)),
    [[1, 2], [1], [2], [2], [], [2], []]
  );
});

test('rejects a changed URL or snapshot before attaching shelf references', (t) => {
  const { base, patch, result, run } = fixture(t);
  const db = new DatabaseSync(base);
  db.exec("UPDATE products SET url='another' WHERE id=2");
  db.close();
  const rejected = run('merge', patch, base, result);
  assert.notEqual(rejected.status, 0);
  assert.match(rejected.stderr, /Changed label destination/);
  const original = new DatabaseSync(base, { readOnly: true });
  assert.equal(
    original.prepare("SELECT name FROM sqlite_master WHERE name='product_codes'").get(),
    undefined
  );
  original.close();
});
