import { itemAabb, wallNetM2 } from './geometry';
import { mainSegment, wallSegments } from './room-shape';
import type { RoomDesign } from '@/types/room-designer';

// Estimates use the actual wall orientation even for alcoves. A wet wall is
// the union of the projections, clipped to the segment and its openings.
export function wetZoneM2(design: RoomDesign, floorM2: number) {
  const wet = design.items.filter((x) => x.kind === 'bathtub' || x.kind === 'shower');
  let total = floorM2;
  for (const s of wallSegments(design)) {
    const along = s.wall === 'north' || s.wall === 'south';
    const a = along ? Math.min(s.x1, s.x2) : Math.min(s.y1, s.y2);
    const length = along ? Math.abs(s.x2 - s.x1) : Math.abs(s.y2 - s.y1);
    const isMain = s.id === mainSegment(design, s.wall).id;
    const bands = wet.flatMap((i) => {
      const b = itemAabb(i);
      const gap =
        s.wall === 'north'
          ? b.minY - s.y1
          : s.wall === 'south'
            ? s.y1 - b.maxY
            : s.wall === 'east'
              ? s.x1 - b.maxX
              : b.minX - s.x1;
      const start = Math.max(0, (along ? b.minX : b.minY) - a),
        end = Math.min(length, (along ? b.maxX : b.maxY) - a);
      if (gap > 0.350001 || gap < -1e-5 || end - start <= 1e-6) return [];
      return [{ start, end, height: Math.min(design.heightM, i.kind === 'shower' ? 2 : 1.2) }];
    });
    const edges = [...new Set(bands.flatMap((b) => [b.start, b.end]))].sort((a, b) => a - b);
    for (let i = 1; i < edges.length; i++) {
      const startM = edges[i - 1],
        endM = edges[i];
      const h = Math.max(0, ...bands.filter((b) => b.start < endM && b.end > startM).map((b) => b.height));
      if (h > 0) total += isMain ? wallNetM2(design, s.wall, h, { startM, endM }) : (endM - startM) * h;
    }
  }
  return Math.round(total * 100) / 100;
}
