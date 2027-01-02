import type { RoomDesign, WallId } from '@/types/room-designer';
import { SLAT_CARDS } from '@/data/designer-slat-panels';
import type { FinishProduct } from './finish-catalog';
import { itemAabb } from './geometry';
import { wallSegments } from './room-shape';
import { WALL_IDS, WALL_LABELS_PL } from './walls';

// source: https://api-bw.vox.pl/file/product/category/instruction/VOX-Instrukcja-monta%C5%BCu-Linerio-52024.pdf#page=2
// source: https://api-bw.vox.pl/file/product/category/instruction/VOX-Instrukcja-monta%C5%BCu-Linerio-52024.pdf#page=3
export const linerioInstructions =
  'https://api-bw.vox.pl/file/product/category/instruction/VOX-Instrukcja-monta%C5%BCu-Linerio-52024.pdf#page=2';
// source: https://media2.castorama.pl/is/content/CastoramaPL/5905952290439_SDS_PL_CPpdf
// Only the confirmed profiles, not lookalike panels. XS uses a different pattern.
const profiles = new Map(
  SLAT_CARDS.filter(
    (c) =>
      /\bVOX\b/i.test(c.name) &&
      /\bLinerio [SML]-Line\b/i.test(c.name) &&
      c.widthMm === 122 &&
      c.lengthMm === 2650
  ).map((c) => ['finish:store:' + c.store + ':' + c.sku, c.sourceUrl])
);

export function isLinerioPanel(p?: FinishProduct): p is FinishProduct & { wallFinish: 'slats' } {
  return (
    !!p &&
    p.wallFinish === 'slats' &&
    !!p.sourceUrl &&
    profiles.get(p.id) === p.sourceUrl &&
    p.tileWM === 0.122 &&
    p.tileHM === 2.65
  );
}

const productCodes = new Set(
  SLAT_CARDS.filter((c) => profiles.has('finish:store:' + c.store + ':' + c.sku))
    .flatMap((c) => [c.sku, c.article, c.ean])
    .filter(Boolean)
);
export function linerioQuery(q: string) {
  return (
    /lamel|linerio/i.test(q) ||
    (/panel/i.test(q) && /(?:[łl]azien|vox\b)/i.test(q)) ||
    productCodes.has(q.trim())
  );
}

export const linerioLimit = 'Lamele VOX Linerio tylko poza bezpośrednim kontaktem z wodą.';

// This is the 35 cm screening distance used by the existing wet-zone estimate,
// NOT a manufacturer's safe distance. A plan alone cannot confirm dryness.
// Check all returns of an L-shaped room or alcove with the same orientation.
export function linerioWall(d: RoomDesign, wall: WallId | 'all') {
  if (wall === 'all' || !WALL_IDS.includes(wall))
    return { block: 'Wybierz jedną ścianę łazienki.', basin: undefined };
  const segments = wallSegments(d).filter((s) => s.wall === wall);
  const horizontal = wall === 'north' || wall === 'south';
  let basin: 'umywalka' | 'zlew' | undefined;
  for (const item of d.items) {
    const kind = item.kind;
    if (
      kind !== 'shower' &&
      kind !== 'bathtub' &&
      kind !== 'washbasin' &&
      kind !== 'sink' &&
      kind !== 'stove' &&
      !item.fittedSink
    )
      continue;
    const b = itemAabb(item);
    const near = segments.some((s) => {
      const start = horizontal
        ? Math.max(b.minX, Math.min(s.x1, s.x2))
        : Math.max(b.minY, Math.min(s.y1, s.y2));
      const end = horizontal
        ? Math.min(b.maxX, Math.max(s.x1, s.x2))
        : Math.min(b.maxY, Math.max(s.y1, s.y2));
      if (end - start <= 1e-6) return false;
      const gap =
        wall === 'north'
          ? b.minY - s.y1
          : wall === 'south'
            ? s.y1 - b.maxY
            : wall === 'east'
              ? s.x1 - b.maxX
              : b.minX - s.x1;
      const far =
        wall === 'north'
          ? b.maxY - s.y1
          : wall === 'south'
            ? s.y1 - b.minY
            : wall === 'east'
              ? s.x1 - b.minX
              : b.maxX - s.x1;
      return gap <= 0.350001 && far > 1e-6;
    });
    if (!near) continue;
    if (kind === 'shower' || kind === 'bathtub' || kind === 'stove') {
      const fixture = kind === 'shower' ? 'prysznic' : kind === 'bathtub' ? 'wanna' : 'kuchenka';
      return {
        block: WALL_LABELS_PL[wall] + ' · przy tej ścianie jest ' + fixture + '. Wybierz inne wykończenie.',
        basin: undefined,
      };
    }
    basin = kind === 'washbasin' ? 'umywalka' : 'zlew';
  }
  return { block: undefined, basin };
}

export function remainingWalls(d: RoomDesign) {
  return WALL_IDS.filter((w) => !linerioWall(d, w).block)
    .map((w) => WALL_LABELS_PL[w])
    .join(', ');
}

// Keep the ordinary bathroom filters conservative. Only an explicit single
// wall can opt in, never a floor, all-wall estimate or an unverified profile.
export function allowsLinerio(d: RoomDesign, wall: WallId | 'all', p?: FinishProduct) {
  return d.roomType === 'lazienka' && isLinerioPanel(p) && !linerioWall(d, wall).block;
}

// Re-evaluate the current geometry on every estimate, including after reload,
// moving fixtures or changing the room outline. Do not remove the user's finish.
export function linerioReview(d: RoomDesign, p: FinishProduct, sides: readonly WallId[]) {
  if (d.roomType !== 'lazienka' || !isLinerioPanel(p) || !sides.length) return;
  const walls = [...new Set(sides)];
  const hits = walls.map((w) => linerioWall(d, w));
  const blocked = hits.flatMap((r) => (r.block ? [r.block] : []));
  if (blocked.length) return { conflict: true, text: 'Sprawdź lamele. ' + blocked.join(' ') };
  const near = hits.find((r) => r.basin)?.basin;
  return {
    conflict: false,
    text:
      walls.map((w) => WALL_LABELS_PL[w]).join(', ') +
      ' · ' +
      linerioLimit +
      (near ? ' Sprawdź zachlapania przy ' + (near === 'umywalka' ? 'umywalce' : 'zlewie') + '.' : ''),
  };
}
