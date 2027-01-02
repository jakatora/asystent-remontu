// From artifacts/mobile: pnpm exec tsx --tsconfig tsconfig.json scripts/check-designer-estimate.ts
// Offline audit only. Never fetch retailer sites or read a user's saved projects.
import { strict as assert } from 'node:assert';
import type { RoomDesign, WallFinish } from '@/types/room-designer';
import { createRoomDesign } from '@/features/room-designer/factory';
import { fillEstimate, gapProducts, gapSurface } from '@/features/room-designer/estimate-gaps';
import { FINISH_CATALOG } from '@/features/room-designer/finish-catalog';
import { estimateRoomCost } from '@/features/room-designer/room-cost';
import { parseDesign, serializeDesign } from '@/features/room-designer/serialize';
import { stores, storeFor } from '@/features/room-designer/store-finishes';

const finishes: ('floor' | WallFinish)[] = [
  'floor',
  'tiles',
  'paint',
  'wallpaper',
  'panels',
  'slats',
  'brick',
  'architectural-concrete',
];
const tested = new Set<string>();
let combinations = 0;
for (const roomType of ['lazienka', 'pokoj'] as const) {
  for (const finish of finishes) {
    const base: RoomDesign = {
      ...createRoomDesign({ roomType, withStarterLayout: true }),
      wallFinish: finish === 'floor' ? 'paint' : finish,
    };
    const category = finish === 'floor' ? 'podloga' : 'sciany';
    const line = estimateRoomCost(base).lines.find((l) => l.missing && l.category === category);
    assert(line, roomType + ' ' + finish);
    const surface = gapSurface(base, line);
    assert(surface, line.id);
    const offers = gapProducts(base, surface, '');
    const snapshot = serializeDesign(base);
    if (!offers.length) console.log(roomType, finish, '— brak ofert z obmiarem i ceną');
    for (const { product, qty } of offers) {
      const key = roomType + ' / ' + finish + ' / ' + product.id;
      const proposal = fillEstimate(base, [{ lineId: line.id, materialId: product.id }]);
      assert(proposal, key);
      const saved = parseDesign(serializeDesign(proposal.design));
      assert(saved, key);
      const after = estimateRoomCost(saved);
      const lines = after.lines.filter((l) => l.editableKey === product.id);
      assert.equal(lines.length, 1, key);
      assert.equal(lines[0].quantity, qty.packages, key);
      assert.equal(lines[0].totalPLN, qty.totalPLN, key);
      assert.equal(lines[0].url, product.sourceUrl, key);
      assert.equal(after.totalPLN, proposal.cost.totalPLN, key);
      assert(!after.lines.some((l) => l.id === line.id), key);
      tested.add(product.id);
      combinations++;
    }
    assert.equal(serializeDesign(base), snapshot, line.id);
  }
}
console.table(
  Object.entries(stores).map(([id, store]) => {
    const cards = FINISH_CATALOG.filter((p) => storeFor(p.sourceUrl) === id);
    const selected = cards.filter((p) => tested.has(p.id));
    return {
      store,
      measured: cards.length,
      tested: selected.length,
      withImageUrl: selected.filter((p) => p.image).length,
    };
  })
);
console.log('Sprawdzone produkty', tested.size, '· warianty pomieszczeń i powierzchni', combinations);
