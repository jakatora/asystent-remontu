// Public basket observations with a selected national rate and a final VAT-inclusive amount.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { checkedRetailBasket } from './designer-cabinet-offers.mjs';

const read = (file) => readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
const data = (key) => new URL('../artifacts/mobile/data/designer-' + key + '.ts', import.meta.url);
const cards = (key) =>
  read(data(key))
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.startsWith('{"'))
    .map((s) => JSON.parse(s.replace(/,$/, '')));
const key = (o) => JSON.stringify([o.products.map((p) => [p.sku, p.quantity]), o.mode]);

export function checkedHandleBasket(observation, byCode) {
  const { items, lines } = observation;
  assert(items.some(([sku]) => byCode.get(sku)?.hardware));
  assert(items.length > 1 || items[0][1] > 1);
  assert(
    items.every(
      ([sku]) =>
        /^[1-9]\d*$/.test(sku) &&
        byCode.get(sku)?.sourceUrl.startsWith('https://www.merkurymarket.pl/produkt/') &&
        byCode.get(sku).sourceUrl.endsWith(',' + sku + '.html')
    )
  );
  // Chrome exposes the complete list of possible quantities in the select.
  // The chosen quantity is checked against the line total, never inferred from the options.
  const pay = lines.indexOf('Sposób płatności');
  const cleaned = lines.filter(
    (s, i) => i >= pay || (s !== 'Merkury cena' && !/^[1-9]\d* (?:SZT|OP\. = [1-9]\d* SZT)$/i.test(s))
  );
  return checkedRetailBasket({ ...observation, lines: cleaned }, byCode);
}

// For the two Atlas packs the price catalogue may predate the checkout.
// The checkout must independently confirm the product name, unit price, line
// totals and gross order total. Never update the catalogue date from this.
export function checkedAdhesiveBasket(observation, byCode) {
  const snapshot = new Map();
  for (const [sku] of observation.items) {
    const card = byCode.get(sku);
    assert(card && ['59114', '59115'].includes(sku) && card.sku === sku);
    assert(card.group === 'supplies' && card.currency === 'PLN' && card.fetchedAt <= observation.fetchedAt);
    assert(
      card.sourceUrl.startsWith('https://www.merkurymarket.pl/produkt/') &&
        card.sourceUrl.endsWith(',' + sku + '.html')
    );
    snapshot.set(sku, { ...card, fetchedAt: observation.fetchedAt });
  }
  return checkedRetailBasket(observation, snapshot);
}

// A confirmed panel shipment is for this exact list of profiles, quantities
// and prices. Neither the delivery teaser on a single card nor pickup qualifies.
export function checkedPanelBasket(observation, byCode) {
  assert.equal(observation.items.length, 1);
  const snapshot = new Map();
  for (const [sku, n] of observation.items) {
    const card = byCode.get(sku);
    assert(card && card.sku === sku && card.store === 'merkurymarket' && card.currency === 'PLN');
    assert(
      /^\d+$/.test(sku) && /^Panel lamelowy /i.test(card.name) && card.lengthMm >= 2600 && card.widthMm > 0
    );
    assert(
      card.fetchedAt <= observation.fetchedAt && Number.isSafeInteger(card.maxOrder) && n <= card.maxOrder
    );
    assert(
      card.sourceUrl.startsWith('https://www.merkurymarket.pl/produkt/') &&
        card.sourceUrl.endsWith(',' + sku + '.html')
    );
    snapshot.set(sku, { ...card, unit: 'szt.', fetchedAt: observation.fetchedAt });
  }
  return checkedRetailBasket(observation, snapshot, { panels: true });
}

// A pair of left and right trims, either on its own or with the matching
// panel. A one-piece courier rate must never stand in for a cart observation.
export function checkedTrimBasket(observation, byCode) {
  const snapshot = new Map();
  const ends = new Set();
  let matching;
  assert([2, 3].includes(observation.items.length));
  for (const [sku, n] of observation.items) {
    const card = byCode.get(sku);
    assert(card && card.sku === sku && card.store === 'merkurymarket' && card.currency === 'PLN');
    assert(/^\d+$/.test(sku) && card.lengthMm === 2650);
    assert(
      card.sourceUrl.startsWith('https://www.merkurymarket.pl/produkt/') &&
        card.sourceUrl.endsWith(',' + sku + '.html')
    );
    assert(
      card.fetchedAt <= observation.fetchedAt && Number.isSafeInteger(card.maxOrder) && n <= card.maxOrder
    );
    const name = card.name.match(/LINERIO ([SML])-LINE (Mocca|Natural|Chocolate|Szary|Antracyt|Biały) /i);
    assert(name);
    const code = name[0].toLowerCase();
    if (matching) assert.equal(code, matching);
    matching = code;
    if (card.mode) {
      assert(card.mode === 'left' || card.mode === 'right');
      assert.equal(card.unit, 'szt.');
      assert.equal(n, 1);
      assert.equal(card.series, name[1].toUpperCase());
      assert.equal(card.colour, name[2].toLowerCase());
      // source: https://api-bw.vox.pl/file/product/category/instruction/VOX-Instrukcja-monta%C5%BCu-Linerio-52024.pdf#page=3
      const dims = { S: [28, 35, 12], M: [42, 26, 12], L: [61, 32, 21] }[card.series];
      assert.equal(card.widthMm, dims[card.mode === 'left' ? 0 : 1]);
      assert.equal(card.depthMm, dims[2]);
      assert(card.name.startsWith('Listwa wykończeniowa ' + (card.mode === 'left' ? 'lewa' : 'prawa') + ' '));
      ends.add(card.mode);
    } else {
      assert(card.name.startsWith('Panel lamelowy VOX ') && card.widthMm === 122);
      const depth = name[1].toUpperCase() === 'L' ? 21 : 12;
      assert(card.name.endsWith(' ' + depth + 'x122x2650mm'));
      ends.add('panel');
    }
    snapshot.set(sku, { ...card, unit: 'szt.', fetchedAt: observation.fetchedAt });
  }
  assert(ends.has('left') && ends.has('right') && ends.size === observation.items.length);
  return checkedRetailBasket(observation, snapshot, { panels: true });
}

export function reviewHandleBaskets(observations, byCode, previous = [], check = checkedHandleBasket) {
  const next = observations.map((ob, i) => {
    try {
      return check(ob, byCode);
    } catch (err) {
      throw new Error(
        'Koszyk ' + (i + 1) + ' · ' + JSON.stringify(ob.items) + ' · ' + err.message.slice(0, 250),
        { cause: err }
      );
    }
  });
  // Keep the cheapest carrier for a panel model and count. The carrier may
  // change between reviews. Other catalogues retain separate rows per mode.
  const identity =
    check === checkedPanelBasket || check === checkedTrimBasket
      ? (o) => JSON.stringify(o.products.map((p) => [p.sku, p.quantity]))
      : key;
  const byKey = new Map(next.map((o) => [identity(o), o]));
  assert(next.length && byKey.size === next.length, 'Pusta lub powtórzona wycena');
  for (const entry of previous) {
    const row = byKey.get(identity(entry));
    assert(row && row.fetchedAt >= entry.fetchedAt, 'Brak lub starsza obserwacja ' + key(entry));
  }
  return next.sort(
    (a, b) => a.products.length - b.products.length || key(a).localeCompare(key(b), 'en', { numeric: true })
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const tops = process.argv[2] === '--worktops';
  const adhesives = process.argv[2] === '--adhesives';
  const panels = process.argv[2] === '--panels';
  const trims = process.argv[2] === '--trims';
  const products = new Map();
  if (panels || trims) {
    for (const card of [...cards('slat-panels'), ...(trims ? cards('linerio-trims') : [])]) {
      if (card.store !== 'merkurymarket') continue;
      assert(!products.has(card.sku));
      products.set(card.sku, card);
    }
    assert(products.size > 0);
  } else if (adhesives) {
    for (const card of cards('supplies')) {
      if (card.store !== 'merkurymarket' || !['59114', '59115'].includes(card.sku)) continue;
      assert(!products.has(card.sku));
      products.set(card.sku, card);
    }
    assert.equal(products.size, 2);
  } else {
    for (const card of cards(tops ? 'worktops' : 'handles')) {
      if (card.store === 'merkurymarket') products.set(card.sku, { ...card, hardware: true });
    }
    if (tops)
      for (const card of cards('handles')) {
        if (card.store !== 'merkurymarket') continue;
        assert(!products.has(card.sku));
        products.set(card.sku, card);
      }
    for (const [source, offers] of [
      ['models', 'cabinet-offers'],
      ['sinks', 'sink-offers'],
    ]) {
      const names = new Map(cards(source).map((c) => [c.sourceUrl, c.name]));
      for (const c of cards(offers)) {
        if (!c.sku || c.store !== 'merkurymarket' || !names.has(c.sourceUrl)) continue;
        assert(!products.has(c.sku));
        products.set(c.sku, { ...c, name: names.get(c.sourceUrl) });
      }
    }
  }
  const category = trims ? 'trim' : panels ? 'panel' : adhesives ? 'adhesive' : tops ? 'worktop' : 'handle';
  const id = category + '-delivery';
  const baskets = reviewHandleBaskets(
    process.argv.slice(tops || adhesives || panels || trims ? 3 : 2).flatMap((f) => JSON.parse(read(f))),
    products,
    existsSync(data(id)) ? cards(id) : [],
    trims
      ? checkedTrimBasket
      : panels
        ? checkedPanelBasket
        : adhesives
          ? checkedAdhesiveBasket
          : checkedHandleBasket
  );
  const file = [
    '// Generated from public basket totals by scripts/designer-handle-delivery.mjs.',
    "import type { RetailBasket } from '@/features/room-designer/reviewed-cabinets';",
    'export const ' + category.toUpperCase() + '_BASKETS: readonly RetailBasket[] = [',
    ...baskets.flatMap((c) => [
      '  // source: ' + c.sourceUrl + ' ' + c.products.map((p) => products.get(p.sku).sourceUrl).join(' '),
      '  ' + JSON.stringify(c) + ',',
    ]),
    '];',
    '',
  ];
  writeFileSync(data(id), file.join('\n'));
  console.log({
    quotes: baskets.length,
    mixed: baskets.filter((o) => o.products.length > 1).length,
    sku: new Set(
      baskets.flatMap((b) =>
        b.products
          .filter((p) => panels || trims || adhesives || products.get(p.sku).hardware)
          .map((p) => p.sku)
      )
    ).size,
  });
}
