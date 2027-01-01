import { type KitchenPreview, kitchenRows } from './kitchen-rows';
import { cmText, mountSegments, wallRelative } from './wall-mount';
import { mainSegment } from './room-shape';
import { itemBaseYM } from './placement';
import { clampOpening } from './geometry';
import type { RoomDesign } from '@/types/room-designer';
import { stores } from './store-finishes';
import { moduleCard } from './kitchen-modules';

export function kitchenElevation(p: KitchenPreview) {
  const s = p.wall;
  const max = Math.max(s.length, p.left + p.width);
  const scale = Math.min(560 / max, 300 / Math.max(1, p.room.heightM));
  const width = max * scale;
  const height = p.room.heightM * scale;
  const back: { x: number; y: number; w: number; h: number; kind: 'window' | 'door' | 'item' }[] = [];
  if (s.id === mainSegment(p.room, s.wall).id) {
    for (const raw of p.room.openings.filter((o) => o.wall === s.wall)) {
      const o = clampOpening(p.room, raw);
      const start = s.wall === 'south' || s.wall === 'west' ? s.length - o.offsetM - o.widthM : o.offsetM;
      back.push({
        x: start * scale,
        y: height - (o.sillM + o.heightM) * scale,
        w: o.widthM * scale,
        h: o.heightM * scale,
        kind: o.kind,
      });
    }
  }
  for (const i of p.room.items) {
    const b = wallRelative(s, i);
    if (b.gap > 0.65 || b.start >= s.length || b.start + b.width <= 0 || b.gap + b.depth <= 0) continue;
    const start = Math.max(b.start, 0),
      end = Math.min(s.length, b.start + b.width);
    back.push({
      x: start * scale,
      y: height - (itemBaseYM(i, p.room.heightM) + i.heightM) * scale,
      w: (end - start) * scale,
      h: i.heightM * scale,
      kind: 'item',
    });
  }
  const units = p.units.map((u, n) => ({
    x: (p.left + u.start) * scale,
    y: height - (p.bottom + u.item.heightM) * scale,
    w: u.item.widthM * scale,
    h: u.item.heightM * scale,
    color: u.item.color,
    conflict: !!u.problem,
    label: String(n + 1),
    size: cmText(u.item.widthM),
  }));
  return { width, height, wallWidth: s.length * scale, back, units, x: p.left * scale, span: p.span * scale };
}

// Group only connected modules of matching mounting height. If the user
// moves or removes a cabinet in 2D, a subsequent export describes the new row.
export function kitchenNotes(design: RoomDesign) {
  if (!design.items.some((i) => i.model && moduleCard(i.model.url))) return [];
  return kitchenRows(design)
    .filter((r) => r.parts.length)
    .map((r) => {
      const wall = mountSegments(design).find((s) => s.id === r.segment)!;
      let left = Number(r.left.replace(',', '.')) / 100;
      const lines = r.parts.map((part, n) => {
        const card = moduleCard(part.url)!;
        const start = left;
        left += card.widthCm / 100;
        return (
          n +
          1 +
          '. ' +
          cmText(start) +
          '–' +
          cmText(left) +
          ' cm · ' +
          card.name +
          ' · ' +
          stores[card.store] +
          ' · ' +
          [card.widthCm, card.depthCm, card.heightCm].map((x) => String(x).replace('.', ',')).join(' × ') +
          ' cm'
        );
      });
      const width = left - Number(r.left.replace(',', '.')) / 100;
      const unused = Number(r.span.replace(',', '.')) / 100 - width;
      return {
        title:
          wall.name +
          ' · ' +
          (r.level === 'upper' ? 'szafki górne' : 'szafki dolne i słupki') +
          ' · ' +
          cmText(width) +
          ' cm' +
          (unused > 0.00001 ? ' · zapas ' + cmText(unused) + ' cm z ' + r.span + ' cm' : ''),
        hint:
          'Od lewej krawędzi ściany, patrząc z wnętrza. ' +
          (r.level === 'upper' ? 'Dół szafek ' + r.bottom + ' cm nad podłogą. ' : '') +
          'Wymiary w kolejności szerokość, głębokość, wysokość.',
        lines,
      };
    });
}
