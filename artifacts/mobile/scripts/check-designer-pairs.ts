// Run in artifacts/mobile with pnpm exec tsx --tsconfig tsconfig.json scripts/check-designer-pairs.ts
// The compact ranking and the ordinary editor must yield the same shopping amounts.
// Offline. Uses a new room, without a database or any store interaction.
import { strict as assert } from 'node:assert';
import { createRoomDesign } from '@/features/room-designer/factory';
import { filterFinishCatalog } from '@/features/room-designer/finish-catalog';
import {
  searchPatternPairs,
  type PairRequest,
  type PairResult,
} from '@/features/room-designer/pattern-pairs';
import {
  comparePatterns,
  currentPattern,
  patternSearch,
  patternStores,
  type RoomPattern,
} from '@/features/room-designer/room-pattern';
import { parseDesign, serializeDesign } from '@/features/room-designer/serialize';
import { createEditorState, currentDesign, reduceEditor } from '@/features/room-designer/reducer';
import { stores } from '@/features/room-designer/store-finishes';
import { patternStore } from '@/features/room-designer/tile-kit-selection';

const room = createRoomDesign({
  roomType: 'lazienka',
  heightM: 2.6,
  widthM: 2.2,
  lengthM: 2.6,
  withStarterLayout: true,
});
const now = Date.now();
const query = { floor: 'czarna płytka', wall: 'biała płytka' };
const all = { floor: '', wall: '' };
const summary: Array<Record<string, string | number | undefined>> = [];
let comparisons = 0,
  saved = 0;

function verify(row: RoomPattern) {
  const state = createEditorState(room);
  const next = reduceEditor(state, row.action);
  assert.notEqual(next, state);
  const restored = parseDesign(serializeDesign(currentDesign(next)));
  assert.ok(restored);
  const repeated = currentPattern(restored, row.address);
  assert.ok(repeated);
  const facts = (q: RoomPattern) => [
    q.fixed?.product.id,
    q.product.id,
    q.fixed?.packages,
    q.packages,
    q.pack.cost,
    q.fixed?.cost,
    q.tiles,
    q.subtotal,
    q.fee?.grosze,
    q.total,
    q.fee?.cast?.rate,
  ];
  assert.deepEqual(facts(repeated), facts(row));
  saved++;
}

function check(request: PairRequest, postcode: string, exhaustive = false) {
  const address = { postcode, now };
  const results = [...searchPatternPairs(room, request, address)].filter((r): r is PairResult => !!r);
  const catalog = (appliesTo: 'floor' | 'wall') =>
    filterFinishCatalog({ roomType: 'lazienka', appliesTo, query: request[appliesTo] });
  const floors = catalog('floor'),
    walls = catalog('wall');
  for (const store of patternStores) {
    const fast = results.find((r) => r.store === store);
    assert.ok(fast, store);
    assert.equal(fast.mismatch, false, store);
    const left = floors.filter((p) => patternStore(p, 'floor') === store);
    const right = new Set(walls.filter((p) => patternStore(p, 'wall') === store).map((p) => p.id));
    const count = left.reduce((sum, p) => sum + right.size - Number(right.has(p.id)), 0);
    assert.equal(fast.count, count, store);
    for (const row of new Set([fast.goods, fast.confirmed, fast.projected, fast.example]))
      if (row) verify(row);
    if (exhaustive) {
      const leaders = new Set<RoomPattern>();
      let counted = 0,
        priced = 0,
        quoted = 0,
        estimated = 0;
      for (const p of left) {
        const rows = [...patternSearch(room, request.wall, address, { materialId: p.id })].filter(
          (r): r is RoomPattern => !!r
        );
        const rank = comparePatterns(rows);
        counted += rows.length;
        priced += rank.priced;
        quoted += rank.complete;
        estimated += rank.projected.length;
        for (const row of [rank.cheapest, rank.listing[0], rank.projected[0]]) if (row) leaders.add(row);
      }
      const exact = comparePatterns([...leaders]);
      assert.deepEqual(
        [fast.count, fast.priced, fast.delivered, fast.estimated],
        [counted, priced, quoted, estimated],
        store
      );
      assert.equal(fast.goods?.subtotal, exact.cheapest?.subtotal, store);
      assert.equal(fast.confirmed?.total, exact.lowest, store);
      assert.deepEqual(fast.projected?.fee?.cast?.rate, exact.projected[0]?.fee?.cast?.rate, store);
      comparisons += counted;
    }
    summary.push({
      kod: postcode,
      filtr: request === all ? 'wszystkie' : 'czarna + biała',
      sklep: stores[store],
      pary: fast.count,
      wycenione: fast.priced,
      dostawa: fast.delivered,
      szacunki: fast.estimated,
      produkty: fast.goods?.subtotal,
      zDostawą: fast.confirmed?.total,
      szacunekDo: fast.projected?.fee?.cast?.rate?.highTotal,
    });
  }
}
for (const postcode of ['00-002', '30-001']) {
  check(query, postcode, true);
  check(all, postcode);
}
console.table(summary);
console.log(
  'Kwoty w groszach. Porównania z pełnym koszykiem',
  comparisons,
  'Zapisane i ponownie otwarte zestawy',
  saved
);
