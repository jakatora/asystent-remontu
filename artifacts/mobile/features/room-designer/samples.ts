import type { RoomDesign } from '@/types/room-designer';
import { getFinishProduct } from './finish-catalog';
import { isLinerioPanel } from './linerio-placement';
import { isWithdrawn } from './withdrawn-products';

export const SAMPLE_LIMIT = 3;
export type SampleTarget = 'floor' | 'wall';

export function suitableSample(id: string, target: SampleTarget, room?: RoomDesign['roomType']) {
  const product = getFinishProduct(id);
  return (
    !!product &&
    (!product.dryOnly || room !== 'lazienka' || (target === 'wall' && isLinerioPanel(product))) &&
    (product.appliesTo === 'both' || product.appliesTo === target)
  );
}
export function readSamples(value: unknown): RoomDesign['finishSamples'] {
  if (!value || typeof value !== 'object') return;
  const result: NonNullable<RoomDesign['finishSamples']> = {};
  for (const target of ['floor', 'wall'] as const) {
    const list = (value as Record<string, unknown>)[target];
    if (!Array.isArray(list)) continue;
    const ids = new Set<string>();
    for (const id of list) {
      if (typeof id === 'string' && suitableSample(id, target)) ids.add(id);
      if (ids.size >= SAMPLE_LIMIT) break;
    }
    if (ids.size) result[target] = [...ids];
  }
  return Object.keys(result).length ? result : undefined;
}
export function sampleIds(design: RoomDesign, target: SampleTarget) {
  // Keep the old selection in the file but don't recommend buying retired products.
  return (design.finishSamples?.[target] ?? []).filter(
    (id) => suitableSample(id, target, design.roomType) && !isWithdrawn(getFinishProduct(id)?.sourceUrl)
  );
}
