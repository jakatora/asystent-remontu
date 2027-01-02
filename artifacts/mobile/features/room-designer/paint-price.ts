import { WHITE_PAINTS } from '@/data/designer-white-paints';
import { CEILING_PAINTS } from '@/data/designer-ceiling-paints';

// Require identical cans. A new recommendation for yield changes quantity,
// not the displayed price difference for one can.
const prior = new Map(CEILING_PAINTS.map((p) => [p.sourceUrl, p]));
const latest = new Map(WHITE_PAINTS.map((p) => [p.sourceUrl, p]));
export function paintPriceChange(
  url: string | undefined,
  unit: string,
  value: number | null | undefined,
  count: number
) {
  if (!url || unit !== 'pusz.' || value == null || !Number.isSafeInteger(count) || count <= 0) return;
  const a = prior.get(url),
    b = latest.get(url);
  if (
    !a ||
    !b ||
    a.sku !== b.sku ||
    a.store !== b.store ||
    a.currency !== b.currency ||
    a.liters !== b.liters ||
    a.value == null ||
    a.fetchedAt >= b.fetchedAt ||
    value !== b.value
  )
    return;
  const delta = Math.round(b.value * 100) - Math.round(a.value * 100);
  if (!delta || !Number.isSafeInteger(delta * count)) return;
  return { priorAt: a.fetchedAt, priorValue: a.value, delta, total: delta * count };
}
