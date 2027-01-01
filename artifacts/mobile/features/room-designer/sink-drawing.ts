import type { PlacedItem } from '@/types/room-designer';
import type { SinkCard } from './sink-products';

export function sinkLocal(base: PlacedItem, card: SinkCard, depth: number, side: 'left'|'right') {
  const width = card.widthCm / 100;
  const extra = Math.max(0, width - base.widthM);
  return {
    width,
    depth: card.depthCm / 100,
    x: ((side === 'left' ? -1 : 1) * extra) / 2,
    z: (depth / 100 - base.depthM) / 2,
  };
}

export const plannedTopThickness = 0.025;
export const roundedSink = (card: SinkCard) => card.form === 'okrągły' || card.form === 'owalny';

// Schematic, in metres relative to the centre of the product. Only the outside
// measurements are verified. Share proportions across plan, preview and mesh.
export function sinkDrawing(card: SinkCard, baseWidthM: number, side: 'left' | 'right') {
  const width = card.widthCm / 100,
    depth = card.depthCm / 100;
  const round = roundedSink(card);
  const drain = card.drainer ? Math.min(width * 0.5, Math.max(width - baseWidthM, width * 0.3)) : 0;
  const sign = side === 'left' ? -1 : 1;
  const double = (card.bowls ?? 1) > 1;
  const split = card.bowls === 1.5 ? 0.66 : 0.5;
  const fractions = double ? (sign > 0 ? [split, 1 - split] : [1 - split, split]) : [1];
  const rim = round ? 0.025 : 0.02;
  const gap = double ? 0.015 : 0;
  const inside = width - drain - rim * 2 - gap;
  let left = -width / 2 + rim + (sign < 0 ? drain : 0);
  const basins = fractions.map((fraction) => {
    const w = inside * fraction;
    const x = left + w / 2;
    left += w + gap;
    const d = round ? Math.min(depth - 2 * rim, w) : depth - 0.074;
    return { x, z: round ? 0 : 0.017, width: w, depth: d, radius: round ? Math.min(w, d) / 2 : 0 };
  });
  const grooves =
    drain > 0
      ? Array.from({ length: 5 }, (_, i) => ({
          x: sign * (width - drain) * 0.5,
          z: depth * (i - 2) * 0.105,
          width: drain * (round ? 0.58 : 0.72),
        }))
      : [];
  return { width, depth, basins, grooves, radius: round ? Math.min(width, depth) / 2 : 0 };
}
