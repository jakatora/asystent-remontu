import type { PlacedItem, RoomDesign } from '@/types/room-designer';
import { itemAabb, openingClearance, collisionLayer } from './geometry';
import { itemBaseYM } from './placement';
import { plannedTopThickness, sinkDrawing, sinkLocal } from './sink-drawing';
import { sinkNumber, type SinkCard } from './sink-products';
import { kitchenTap, type TapCard } from './tap-products';

export type TapSelection = Pick<NonNullable<PlacedItem['fittedSink']>, 'tapKey' | 'tapHeightMm'>;
type Side = 'left' | 'right';
export function tapSize(model: TapCard, manual?: number) {
  const height = model.heightMm ?? manual;
  return height != null && Number.isInteger(height) && height >= 75 && height <= 740 ? height : undefined;
}

// Cabinet-local coordinates. The bowl proportions and mounting point are schematic.
// Use the larger bowl as the target and mirror with the drainer.
export function tapDrawing(sink: SinkCard, baseWidth: number, side: Side, model?: TapCard) {
  const { basins, depth, radius } = sinkDrawing(sink, baseWidth, side);
  const main = basins.reduce((a, b) => (a.width >= b.width ? a : b));
  const x = main.x,
    z = radius ? main.z - main.depth / 2 - 0.012 : -depth / 2 + 0.026;
  const reach = model?.reachMm != null ? model.reachMm / 1000 : Math.min(0.22, main.z - z);
  return { x, z, reach, min: main.z - main.depth / 2 - z, max: main.z + main.depth / 2 - z };
}

export function tapClearance(
  room: RoomDesign,
  item: PlacedItem,
  sink: SinkCard,
  depth: number,
  side: Side,
  choice: TapSelection
) {
  const card = kitchenTap(choice.tapKey);
  if (!card) return;
  const height = tapSize(card, choice.tapHeightMm);
  const p = tapDrawing(sink, item.widthM, side, card);
  const offset = sinkLocal(item, sink, depth, side);
  const a = (item.rotationDeg * Math.PI) / 180;
  const x = item.x + Math.cos(a) * (offset.x + p.x) + Math.sin(a) * (offset.z + p.z);
  const y = item.y - Math.sin(a) * (offset.x + p.x) + Math.cos(a) * (offset.z + p.z);
  const baseY = item.heightM + plannedTopThickness + 0.008;
  let bottom = room.heightM;
  let limit = 'sufit';
  for (const other of room.items) {
    if (other.id === item.id || collisionLayer(other.kind) === 'none') continue;
    const box = itemAabb(other);
    if (x < box.minX || x > box.maxX || y < box.minY || y > box.maxY) continue;
    const low = itemBaseYM(other, room.heightM);
    if (low + other.heightM <= baseY || low >= bottom) continue;
    limit = other.name;
    bottom = low;
  }
  const available = Math.max(0, Math.floor((bottom - baseY) * 1000 + 1e-6));
  const problem = sink.tap
    ? 'Zlew ma już baterię w zestawie. Usuń dodatkową baterię lub zmień zlew.'
    : height == null
      ? 'Podaj wysokość całkowitą baterii od 7,5 do 74 cm.'
      : available < height
        ? 'Za mało miejsca nad zlewem. Brakuje ' +
          sinkNumber((height - available) / 10) +
          ' cm · ' +
          limit +
          '.'
        : undefined;
  const window = room.openings.some((o) => {
    if (o.kind !== 'window' || o.sillM + o.heightM <= baseY || o.sillM >= baseY + (height ?? 0) / 1000)
      return false;
    const box = openingClearance(room, o);
    const dx = Math.max(0, box.minX - x, x - box.maxX),
      dy = Math.max(0, box.minY - y, y - box.maxY);
    return o.wall === 'north' || o.wall === 'south'
      ? dx <= 0.03 && dy < o.widthM
      : dy <= 0.03 && dx < o.widthM;
  });
  const notes = [
    window ? 'Bateria przed oknem. Sprawdź, czy skrzydło się otworzy.' : '',
    !card.reachMm
      ? 'Zasięg wylewki na rysunku jest poglądowy.'
      : p.reach <= p.min || p.reach >= p.max
        ? 'Wylewka może wypadać poza komorą. Sprawdź miejsce otworu.'
        : '',
    sink.tap == null ? 'Sprawdź, czy zlew zawiera baterię.' : '',
  ].filter(Boolean);
  const margin = height == null ? undefined : available - height;
  const clearance =
    margin != null && margin >= 0
      ? 'Luz nad baterią · ' + sinkNumber(margin / 10) + ' cm (' + limit + ')'
      : '';
  return { card, height, available, limit, margin, clearance, problem, warning: notes.join(' '), x, y };
}
