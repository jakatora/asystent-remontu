import { test } from 'node:test';
import assert from 'node:assert/strict';
import { priceLine, classify, compile } from './designer-cast-tiles.mjs';
// source: https://www.castorama.pl/glazura-sabaudia-32-8-x-89-8-cm-black-1-77-m2/5900199215627_CAPL.prd
const box = {
  shop: 'castorama',
  sku: '5900199215627',
  name: 'Glazura Sabaudia 32,8 x 89,8 cm black 1,77 m2',
  url: 'https://www.castorama.pl/glazura-sabaudia-32-8-x-89-8-cm-black-1-77-m2/5900199215627_CAPL.prd',
  date: '2027-01-01',
  ready: true,
  w: 32.8,
  h: 89.8,
  pack: 1.77,
  count: null,
  use: 'Ściana',
  room: 'Dowolne pomieszczenie',
  cost: ['148 zł / m²261,96 zł / opak.'],
};
test('sales must specify a single unambiguous unit and PLN amount', () => {
  assert.deepEqual(priceLine(box.cost), { value: 261.96, rate: 148, byPiece: false });
  assert.deepEqual(priceLine(['Oryginalna cena 64,98 zł~~64,98 zł~~ -80%12,98 zł / szt.110 zł / m²']), {
    value: 12.98,
    rate: 110,
    byPiece: true,
  });
  for (const line of [
    ['1 zł'],
    ['1 zł / m²'],
    ['0 zł / szt.'],
    ['1 zł / opak.', '2 zł / opak.'],
    ['1 zł / szt. zamiast 2 zł'],
  ])
    assert.equal(priceLine(line), undefined);
});
test('retains explicit area without inventing piece counts, rejects contradictory coverage', () => {
  const tile = classify(box).tile;
  assert.equal(tile.count, null);
  assert.equal(tile.use, 'wall');
  assert.equal(tile.pack, 1.77);
  for (const edit of [{ count: 2 }, { pack: 0.09 }, { cost: ['20 zł / m²261,96 zł / opak.'] }]) {
    const r = classify({ ...box, ...edit });
    assert.equal(r.tile, undefined);
    assert.equal(r.partial.conflicting, true);
  }
  assert.equal(classify({ ...box, area: 'Zewnętrzne' }).partial.usage, 'external');
  assert.equal(classify({ ...box, room: 'Do suchych wnętrz' }).tile.wetUnknown, true);
});
test('uses the single sheet sale price even when transport boxes contain several sheets', () => {
  const r = { ...box, w: 30, h: 30, pack: 0.72, count: 8, cost: ['27 zł / szt.300 zł / m²'] };
  const t = classify(r).tile;
  assert.deepEqual([t.soldByPiece, t.count, t.pack, t.value], [true, 1, 0.09, 27]);
  assert.equal(classify({ ...r, pack: 1.08 }).partial.conflicting, true);
  assert.equal(classify({ ...r, pack: undefined, cost: ['27 zł / szt.'] }).partial.unit, 'szt.');
});
test('skips unknown sale status, rejects a wrong SKU, an unrelated picture or a duplicate source', () => {
  assert.throws(() => classify({ ...box, sku: '123' }), /SKU/);
  assert.throws(
    () =>
      classify({ ...box, image: 'https://media2.castorama.pl/is/image/CastoramaPL/other~5900199215628_01' }),
    /Photo/
  );
  assert.throws(() => compile([box, box]), /Duplicate/);
  assert.equal(classify({ ...box, ready: false }), undefined);
  assert.deepEqual(compile([{ ...box, ready: false, stationary: true }]).stationary, [box.url]);
  assert.deepEqual(compile([{ ...box, withdrawn: true }]).retired, [box.url]);
});
