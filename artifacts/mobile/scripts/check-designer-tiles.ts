// Offline, from artifacts/mobile:
// pnpm exec tsx --tsconfig tsconfig.json scripts/check-designer-tiles.ts
// The same default bathroom as the browser tests. No user data, network or orders.
import { strict as assert } from 'node:assert';
import type { RoomDesign } from '@/types/room-designer';
import { createRoomDesign } from '@/features/room-designer/factory';
import { filterFinishCatalog, type FinishProduct } from '@/features/room-designer/finish-catalog';
import {
  previewPattern,
  patternSearch,
  patternStores,
  currentPattern,
  type RoomPattern,
} from '@/features/room-designer/room-pattern';
import { createEditorState, currentDesign, reduceEditor } from '@/features/room-designer/reducer';
import { parseDesign, serializeDesign } from '@/features/room-designer/serialize';
import { selectedPatternFloor, patternStore } from '@/features/room-designer/tile-kit-selection';
import { stores } from '@/features/room-designer/store-finishes';
import type { Destination } from '@/features/room-designer/designer-delivery';

const room = createRoomDesign({
  roomType: 'lazienka',
  heightM: 2.6,
  widthM: 2.2,
  lengthM: 2.6,
  withStarterLayout: true,
});
const now = Date.now();
const address = { postcode: '00-002', now };
const city = { postcode: '30-001', now };
const products = (surface: 'floor' | 'wall') =>
  filterFinishCatalog({ roomType: 'lazienka', appliesTo: surface, query: '' }).filter((p) =>
    patternStore(p, surface)
  );
const allFloors = products('floor'),
  allWalls = products('wall');
const single = (destination: Destination) =>
  [...patternSearch(room, '', destination)].filter((r): r is RoomPattern => !!r);

function verify(base: RoomDesign, row: RoomPattern, dest: Destination) {
  const id = (row.fixed?.product.id ?? row.product.id) + ' / ' + row.product.id;
  const editor = createEditorState(base);
  const next = reduceEditor(editor, row.action);
  assert.notEqual(next, editor, id);
  const restored = parseDesign(serializeDesign(currentDesign(next)));
  assert.ok(restored, id);
  if (row.fixed) {
    assert.equal(restored.floorColor, base.floorColor, id);
    assert.equal(restored.floorTileOffset, base.floorTileOffset, id);
  }
  const again = currentPattern(restored, dest);
  assert.ok(again, id);
  assert.equal(again.fixed?.product.id, row.fixed?.product.id, id);
  assert.equal(again.product.id, row.product.id, id);
  assert.equal(again.store, row.store, id);
  assert.equal(again.fixed?.cost, row.fixed?.cost, id);
  assert.equal(again.fixed?.packages, row.fixed?.packages, id);
  for (const field of ['packages', 'tiles', 'subtotal', 'total', 'kg'] as const)
    assert.equal(again[field], row[field], id);
  assert.equal(again.pack.cost, row.pack.cost, id);
  if (row.tiles == null || (row.fixed && row.fixed.cost == null)) {
    assert.equal(row.subtotal, undefined, id);
    assert.equal(row.total, undefined, id);
  } else {
    assert.equal(row.subtotal, row.pack.cost + row.tiles + (row.fixed?.cost ?? 0), id);
    assert.equal(row.total, row.fee?.grosze == null ? undefined : row.subtotal! + row.fee.grosze, id);
  }
}

const poland = single(address),
  krakow = single(city);
for (const row of poland) verify(room, row, address);
for (const row of krakow) verify(room, row, city);
assert.deepEqual(new Set(poland.map((r) => r.product.id)), new Set(krakow.map((r) => r.product.id)));
const summary = [];
for (const store of patternStores) {
  const floors = allFloors.filter((p) => patternStore(p, 'floor') === store);
  const walls = allWalls.filter((p) => patternStore(p, 'wall') === store);
  const same = poland.filter((r) => r.store === store);
  const overlap = new Set(walls.map((p) => p.id));
  const shared = floors.filter((p) => overlap.has(p.id));
  assert.deepEqual(new Set(same.map((r) => r.product.id)), new Set(shared.map((r) => r.id)));
  const tested = new Set<string>();
  let combinations = 0;
  // Exercise every floor and every wall at least once. This is linear,
  // not a claim that every possible pair has a shipping quote or was tested.
  function check(f: FinishProduct, w: FinishProduct) {
    const base: RoomDesign = {
      ...room,
      floorMaterialId: f.id,
      floorColor: '#634619',
      floorTileOffset: '1/2',
      floorFinish: 'tiles',
    };
    assert.equal(selectedPatternFloor(base)?.product.id, f.id);
    const offer = previewPattern(base, w, address, undefined, { materialId: f.id });
    assert.ok(offer, f.id + ' / ' + w.id);
    assert.equal(offer.fixed?.product.id, f.id);
    assert.equal(offer.store, store);
    verify(base, offer, address);
    tested.add(w.id);
    combinations++;
  }
  for (const f of floors) check(f, walls.find((w) => w.id !== f.id)!);
  for (const w of walls) if (!tested.has(w.id)) check(floors.find((f) => f.id !== w.id)!, w);
  assert.equal(tested.size, walls.length);
  summary.push({
    sklep: stores[store],
    podłogi: floors.length,
    ściany: walls.length,
    'sprawdzone pary': combinations,
    'jeden wzór': same.length,
    'z ceną': same.filter((r) => r.subtotal != null).length,
    'z dostawą 00-002': same.filter((r) => r.total != null).length,
    'z dostawą 30-001': krakow.filter((r) => r.store === store && r.total != null).length,
  });
}
console.table(summary);
console.log(
  'Testy zapisu i odczytu dwóch różnych wzorów',
  summary.reduce((n, r) => n + r['sprawdzone pary'], 0)
);
console.log('Testy zapisu i odczytu jednego wzoru', poland.length + krakow.length);
