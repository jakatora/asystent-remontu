// Produce data on the development machine, then merge into a NEW copy of the
// immutable FTS5 catalogue. The production process only needs this file and the data.
// node scripts/designer-extend.mjs pack facts.json.gz
// node scripts/designer-extend.mjs delta facts.json.gz old.sqlite delta.json.gz
// node scripts/designer-extend.mjs merge facts.json.gz old.sqlite new.sqlite
// node scripts/designer-extend.mjs supplement facts.json.gz old.sqlite server-patch.json.gz
import { strict as assert } from 'node:assert';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { constants, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { gzipSync, gunzipSync } from 'node:zlib';

const [command, facts, original, target] = process.argv.slice(2);
const host =
  /^(?:www|api)\.bricomarche\.pl$|^media\.adeo\.com$|^www\.merkurymarket\.pl$|^media\d*\.castorama\.pl$/;

if (command === 'pack') {
  const { parseProductLink } = await import('../artifacts/mobile/features/room-designer/product-link.ts');
  const { productTerms, isTileTitle } = await import('../artifacts/mobile/features/room-designer/search.ts');
  const { CAST_TILES, CAST_PARTIAL, CAST_RETIRED } = await import('../artifacts/mobile/data/designer-cast-tiles.ts');
  const { LM_REVIEWED, LM_REVIEW_PARTIAL } = await import('../artifacts/mobile/data/designer-lm-reviewed.ts');
  const { LM_TILES, LM_PARTIAL } = await import('../artifacts/mobile/data/designer-lm-offers.ts');
  const { MK_TILES, MK_PARTIAL } = await import('../artifacts/mobile/data/designer-merkury-tiles.ts');
  const { RETAIL_TILES } = await import('../artifacts/mobile/data/designer-finishes.ts');
  const { MURALS,PAPER_ROLLS } = await import('../artifacts/mobile/data/designer-murals.ts');
  const { HANDLES } = await import('../artifacts/mobile/data/designer-handles.ts');
  const { WORKTOPS } = await import('../artifacts/mobile/data/designer-worktops.ts');
  const { SURFACE_FACTS } = await import('../artifacts/mobile/data/designer-surfaces.ts');
  const { CARTONS } = await import('../artifacts/mobile/data/designer-cartons.ts');
  const { KITCHEN_TAPS } = await import('../artifacts/mobile/data/designer-taps.ts');
  const { SINKS } = await import('../artifacts/mobile/data/designer-sinks.ts');
  const { OPENING_MODELS } = await import('../artifacts/mobile/data/designer-openings.ts');
  const { BATH_TAPS } = await import('../artifacts/mobile/data/designer-bath-taps.ts');
  const { BATH_MANUAL } = await import('../artifacts/mobile/data/designer-bath-manual.ts');
  const { SHOWER_TRAYS } = await import('../artifacts/mobile/data/designer-trays.ts');
  const { HEAT_CARDS } = await import('../artifacts/mobile/data/designer-radiators.ts');
  const { BED_MODELS, BED_MANUAL, BED_PARTS } = await import('../artifacts/mobile/data/designer-bedroom.ts');
  const { FIXTURES } = await import('../artifacts/mobile/data/designer-models.ts');
  const rugs=JSON.parse(readFileSync(new URL('../artifacts/mobile/data/designer-rugs.json',import.meta.url),'utf8'));
  const { PARTIAL_FIXTURES } = await import('../artifacts/mobile/data/designer-partial-models.ts');
  const { INSTALLATION_CARDS } = await import('../artifacts/mobile/data/designer-supplies.ts');
  const { MATCHED_CARDS, WITHDRAWN } = await import('../artifacts/mobile/data/designer-compared.ts');
  const links = JSON.parse(
    readFileSync(new URL('../artifacts/mobile/data/designer-links.json', import.meta.url), 'utf8')
  );
  const { PACK_LABELS } = await import('../artifacts/mobile/data/designer-pack-labels.ts');
  const reviewed = new Map(PACK_LABELS.map(p => [p.sourceUrl, p]));
  const all = new Map();
  const identity = (ref) => ref.store + ':' + ref.sku;
  const withdrawn = new Set([...WITHDRAWN,...CAST_RETIRED,...rugs.retired].map((url) => identity(parseProductLink(url))));
  function add(url, item) {
    const ref = parseProductLink(url);
    if (!ref || withdrawn.has(identity(ref))) return;
    if (item.sku != null) assert.equal(String(item.sku), ref.sku);
    const prev = all.get(identity(ref));
    const { name } = item;
    let image = item.image || prev?.image || null;
    if (image && (!image.startsWith('https://') || !host.test(new URL(image).hostname))) image = null;
    const label = reviewed.get(ref.url);
    // Both codes are search terms on a shared listing, neither identifies it uniquely.
    const ean = label ? (label.other ? undefined : label.ean) : item.ean || prev?.ean;
    const terms = productTerms([name, ref.sku, ean, label?.ean, label?.other, item.article].join(' '));
    if (terms.includes('plytka') && isTileTitle(name)) terms.push('finishcandidate');
    all.set(identity(ref), {
      store: ref.store,
      sku: ref.sku,
      name,
      url: ref.url,
      image,
      ean,
      words: terms.map((t) => t.replaceAll('.', 'd')).join(' '),
    });
  }
  for (const [url, item] of Object.entries(links)) add(url, item);
  for (const item of [
    ...RETAIL_TILES,
    ...LM_REVIEWED,
    ...LM_REVIEW_PARTIAL,
    ...LM_TILES,
    ...LM_PARTIAL,
    ...MK_TILES,
    ...MK_PARTIAL,
    ...CAST_TILES,
    ...CAST_PARTIAL,
    ...MURALS,...PAPER_ROLLS,
    ...SURFACE_FACTS,
    ...BATH_TAPS,
    ...BATH_MANUAL,
    ...SHOWER_TRAYS,
    ...FIXTURES,
    ...PARTIAL_FIXTURES,
    ...rugs.cards,
    ...OPENING_MODELS,
    ...CARTONS,
    ...SINKS,
    ...KITCHEN_TAPS,
    ...MATCHED_CARDS,
    ...INSTALLATION_CARDS,
    ...HEAT_CARDS,
    ...BED_MODELS,
    ...BED_MANUAL,
    ...BED_PARTS,
  ])
    add(item.sourceUrl, item);
  for (const item of [...HANDLES, ...WORKTOPS]) {
    const ean = item.store === 'bricomarche' ? item.article : item.store === 'castorama' ? item.sku : undefined;
    add(item.sourceUrl, { ...item, ean });
  }
  // The original, hand-checked finishes are part of the app catalogue too.
  // Resolve its Expo aliases only in the local pack step. The standalone
  // server-side merge must continue to work with just Node and the bundle.
  const require = createRequire(import.meta.url);
  const previous = process.env.TSX_TSCONFIG_PATH;
  process.env.TSX_TSCONFIG_PATH = fileURLToPath(
    new URL('../artifacts/mobile/tsconfig.json', import.meta.url)
  );
  const unregister = require('tsx/cjs/api').register();
  try {
    const { FINISH_CATALOG } = require('../artifacts/mobile/features/room-designer/finish-catalog.ts');
    for (const item of FINISH_CATALOG) {
      const ref = parseProductLink(item.sourceUrl);
      if (ref && !all.has(identity(ref))) add(item.sourceUrl, { name: item.namePl, image: item.image });
    }
    const { localDepartment, productCodes } = require('../artifacts/mobile/features/room-designer/shop-browser.ts');
    for (const { good, finish } of localDepartment()) {
      const ref = parseProductLink(good.url);
      assert(ref && all.has(identity(ref)), 'Missing app product: ' + good.id);
      // Product names can contain dimensions, reference models and even other
      // products' numbers. Use only primary codes checked by the app.
      const card = all.get(identity(ref));
      if (card.url !== good.url) continue;
      const codes = productCodes({ good, finish }).filter(c => c !== card.sku);
      if (codes.length) {
        card.codes = codes;
        card.words = [...new Set([...card.words.split(' '), ...codes])].join(' ');
      }
    }
  } finally {
    unregister();
    if (previous == null) delete process.env.TSX_TSCONFIG_PATH;
    else process.env.TSX_TSCONFIG_PATH = previous;
  }
  const bundle = { created: new Date().toISOString(), rows: [...all.values()] };
  writeFileSync(facts, gzipSync(JSON.stringify(bundle)), { flag: 'wx' });
  console.log(all.size, 'distinct cards');
} else if ((command === 'delta' || command === 'supplement') && original && target) {
  // Select only new cards and missing photos. A renamed slug is eligible for
  // a photo only after parsing both links back to the same shop and SKU.
  const { parseProductLink } = await import('../artifacts/mobile/features/room-designer/product-link.ts');
  const db = new DatabaseSync(original, { readOnly: true });
  try {
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, 1);
    const { created, rows } = JSON.parse(gunzipSync(readFileSync(facts)));
    assert.equal(new Date(created).toISOString(), created);
    assert.ok(Array.isArray(rows) && rows.length);
    const current = db.prepare('SELECT id,url,image FROM products WHERE store=? AND sku=?');
    // A code can already exist at a different store. Compare actual cursors:
    // a contentless FTS5 MATCH with rowid=? can return other rows on Node 24.
    const indexed = db.prepare('SELECT rowid FROM idx WHERE idx MATCH ?');
    const labels = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='product_codes'").get()
      ? db.prepare('SELECT 1 FROM product_codes WHERE code=? AND productId=? AND url=?')
      : undefined;
    const references = [];
    const changes = [];
    const seen = new Set();
    let added = 0,
      photos = 0,
      aliases = 0;
    for (const card of rows) {
      const { url, store, sku, image } = card;
      const key = store + ':' + sku;
      assert(!seen.has(key), 'Duplicate card ' + key);
      seen.add(key);
      const ref = parseProductLink(url);
      assert(ref && ref.store === store && ref.sku === sku && ref.url === url, 'Invalid app link ' + key);
      const prev = current.get(store, sku);
      if (command === 'supplement' && prev && prev.url === url && card.codes?.length) {
        // The mounted FTS5 file is contentless and read-only. Add verified
        // alternative identifiers separately, without changing its postings.
        assert(Array.isArray(card.codes) && card.codes.every(c => typeof c === 'string' && /^\d{6,14}$/.test(c)));
        const codes = card.codes.filter(c => !labels?.get(c, prev.id, url) && !indexed.all('"' + c + '"').some(r => r.rowid === prev.id));
        if (codes.length) references.push({ id: prev.id, store, sku, url, codes });
      }
      if (!prev) {
        changes.push(card);
        added++;
      } else if (image && !prev.image) {
        if (url !== prev.url) {
          const existing = parseProductLink(prev.url);
          assert(
            existing && existing.store === store && existing.sku === sku,
            'Ambiguous catalogue link ' + key
          );
          aliases++;
        }
        // Keep the index URL and the original FTS terms for an existing product.
        changes.push({ ...card, url: prev.url, photoOnly: true });
        photos++;
      }
    }
    const base = db.prepare('SELECT store,products FROM sources ORDER BY store').all();
    const lastId = db.prepare('SELECT MAX(id) id FROM products').get().id;
    console.log(JSON.stringify({ scanned: rows.length, added, photos, aliases }));
    const extra = command === 'supplement'
      ? { references, snapshot: db.prepare('SELECT store,created FROM sources ORDER BY store').all() }
      : {};
    if (command === 'supplement') console.log('Additional codes', references.reduce((n, r) => n + r.codes.length, 0));
    if (changes.length || references.length)
      writeFileSync(target, gzipSync(JSON.stringify({ created, rows: changes, base, lastId, ...extra })), {
        flag: 'wx',
      });
  } finally {
    db.close();
  }
} else if (command === 'merge' && original && target) {
  const { created, rows, base, lastId, references = [], snapshot } = JSON.parse(gunzipSync(readFileSync(facts)));
  assert.ok(Array.isArray(rows) && (rows.length > 0 || (base && references.length > 0)));
  assert.equal(new Date(created).toISOString(), created);
  copyFileSync(original, target, constants.COPYFILE_EXCL);
  const db = new DatabaseSync(target);
  try {
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, 1);
    if (base) {
      const counts = db.prepare('SELECT store,products FROM sources ORDER BY store').all();
      assert.equal(JSON.stringify(counts), JSON.stringify(base), 'Different index manifest');
      assert.equal(db.prepare('SELECT MAX(id) id FROM products').get().id, lastId, 'Different last cursor');
    }
    if (snapshot) {
      const stamps = db.prepare('SELECT store,created FROM sources ORDER BY store').all();
      assert.equal(JSON.stringify(stamps), JSON.stringify(snapshot), 'Different index timestamps');
    }
    const manifests = new Map(
      db
        .prepare('SELECT * FROM sources')
        .all()
        .map((row) => [row.store, row])
    );
    const count = db.prepare('SELECT count(*) n FROM products WHERE store=?');
    const insert = db.prepare('INSERT OR IGNORE INTO products(store,sku,name,url,image) VALUES(?,?,?,?,?)');
    const photo = db.prepare(
      'UPDATE products SET image=? WHERE store=? AND sku=? AND image IS NULL AND url=?'
    );
    const index = db.prepare('INSERT INTO idx(rowid,words) VALUES(?,?)');
    const update = db.prepare('UPDATE sources SET products=?, created=? WHERE store=?');
    db.exec('BEGIN IMMEDIATE');
    let photos = 0;
    for (const { store, sku, name, url, image, words, photoOnly } of rows) {
      assert.ok(manifests.has(store) && /^[a-z0-9-]+$/.test(sku));
      assert.ok(url.startsWith('https://www.' + store + '.pl/') && name.trim() && !/[\n\r<>]/.test(name));
      assert.ok(!image || (image.startsWith('https://') && host.test(new URL(image).hostname)));
      assert.ok(/^[a-z0-9 ]+$/.test(words));
      if (photoOnly) {
        assert.ok(base && image);
        assert.equal(photo.run(image, store, sku, url).changes, 1, 'Missing or changed photo destination');
        photos++;
        continue;
      }
      const row = insert.run(store, sku, name, url, image);
      if (base) assert.equal(row.changes, 1, 'Card already present');
      if (row.changes) {
        index.run(row.lastInsertRowid, 'shop' + store + ' ' + words);
        manifests.get(store).added = (manifests.get(store).added ?? 0) + 1;
      } else if (image) photos += photo.run(image, store, sku, url).changes;
    }
    if (references.length) {
      // A separate table keeps original contentless FTS postings intact.
      db.exec('CREATE TABLE IF NOT EXISTS product_codes(code TEXT, productId INTEGER, url TEXT, PRIMARY KEY(code,productId)) WITHOUT ROWID');
      const bind = db.prepare('INSERT INTO product_codes(code,productId,url) VALUES(?,?,?)');
      const exact = db.prepare('SELECT id FROM products WHERE store=? AND sku=? AND url=?');
      for (const { id, store, sku, url, codes } of references) {
        assert.equal(exact.get(store, sku, url)?.id, id, 'Changed label destination');
        for (const code of codes) {
          assert(typeof code === 'string' && /^\d{6,14}$/.test(code));
          bind.run(code, id, url);
        }
      }
      console.log('Labelled cards', references.length);
    }
    for (const [store, { products, added = 0 }] of manifests) {
      const current = count.get(store).n;
      assert.equal(current, products + added);
      if (added) update.run(current, created, store);
      console.log(store, current, 'added', added);
    }
    console.log('Missing image URLs filled', photos);
    db.exec('COMMIT');
    assert.equal(db.prepare('PRAGMA quick_check').get().quick_check, 'ok');
  } finally {
    db.close();
  }
} else throw Error('Use pack <bundle>, delta or supplement <bundle> <original> <patch> or merge <bundle> <original> <new>');
