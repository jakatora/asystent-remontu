import type { PlacedItem, RoomDesign } from '@/types/room-designer';
import { applianceByUrl } from './appliance-catalog';
import { fitsAtPosition, wallPlacement } from './fixture-placement';
import { layoutIssues } from './opening-products';

// Only a proposal for a free-standing cooker next to a single generic run.
// Never ungroup, shorten or detach an existing kitchen, appliance or sink.
export function stoveSpace(room: RoomDesign, item: PlacedItem) {
  if (
    item.kind !== 'stove' ||
    room.roomType !== 'kuchnia' ||
    (room.shape && room.shape !== 'rect') ||
    item.kitchenRow ||
    room.items.some(
      (i) =>
        i.id === item.id ||
        i.kitchenRow ||
        i.fittedSink ||
        i.kind === 'sink' ||
        i.kind === 'wall-cabinet' ||
        i.kind === 'stove'
    )
  )
    return;
  const card = applianceByUrl(item.model?.url);
  if (
    !card?.stove ||
    card.widthCm / 100 !== item.widthM ||
    card.depthCm / 100 !== item.depthM ||
    card.heightCm / 100 !== item.heightM
  )
    return;
  const counters = room.items.filter((i) => i.kind === 'kitchen-counter');
  if (counters.length !== 1) return;
  const counter = counters[0];
  if (
    counter.model ||
    room.ownedItemIds?.includes(counter.id) ||
    room.priceOverrides?.[counter.id] != null ||
    counter.rotationDeg !== 0 ||
    Math.abs(counter.y - counter.depthM / 2) > 1e-6 ||
    layoutIssues(room).length
  )
    return;
  const initial = wallPlacement(room, item, 'auto');
  if (
    !initial ||
    !layoutIssues({ ...room, items: [...room.items, initial] }).some(
      (issue) => issue.itemId === counter.id && issue.reason === 'front'
    )
  )
    return;
  const end = counter.widthM / 2 + item.widthM;
  const positions = [room.lengthM - end, end].sort(
    (a, b) => Math.abs(a - counter.x) - Math.abs(b - counter.x)
  );
  for (const x of positions) {
    const deltaCm = Math.round((x - counter.x) * 100);
    if (!deltaCm || Math.abs(deltaCm) > card.widthCm || Math.abs(x - counter.x - deltaCm / 100) > 1e-6)
      continue;
    const moved = { ...counter, x };
    if (!fitsAtPosition(room, moved, counter.id)) continue;
    const shifted = { ...room, items: room.items.map((i) => (i === counter ? moved : i)) };
    const placed = wallPlacement(shifted, item, 'auto');
    if (
      !placed ||
      placed.rotationDeg !== 0 ||
      Math.abs(Math.abs(placed.x - x) - (item.widthM + counter.widthM) / 2) > 1e-6
    )
      continue;
    if (!layoutIssues({ ...shifted, items: [...shifted.items, placed] }).length)
      return { room: shifted, deltaCm, placed };
  }
}
