import type { FinishProduct } from './finish-catalog';
import { isTileTitle } from './search';

// A tile can be rotated. A door or a cabinet with the same pair of dimensions cannot.
const pair =
  /(^|[\s(])(\d{1,4}(?:[.,]\d{1,3})?)\s*(mm|cm|m)?\s*(?:x|×|\/|\bna\b)\s*(\d{1,4}(?:[.,]\d{1,3})?)\s*(mm|cm|m)?(?=$|[\s)])/i;
// Check the size itself. A separate area such as 0,48 m² is not a length unit.
export function dimensionHasUnit(title: string) {
  const match = pair.exec(title);
  return !!(match?.[3] || match?.[5]);
}
const bathroom = /(^|\s)(?:do\s+[łl]azienki|[łl]azienkow[aye])(?=$|\s)/gi;
export function sizeKey(a: number, b: number) {
  const clean = (n: number) => Math.round(n * 1000) / 1000;
  return [clean(a), clean(b)].sort((x, y) => x - y).join('x');
}
export const sizeLabel = (key: string) => key.replace(/\./g, ',').replace('x', ' × ');
export function tileSizeOf(p: FinishProduct) {
  if (!(p.floorFinish === 'tiles' || p.wallFinish === 'tiles') || !p.tileWM || !p.tileHM) return;
  return sizeKey(p.tileWM * 100, p.tileHM * 100);
}
export function withoutTileSize(query: string) {
  return query
    .replace(pair, '$1')
    .replace(/\(\s*\)/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}
export function tileRequest(input: string, inBathroom = false) {
  if (input.length > 240 || /:\/\//.test(input)) return;
  const text = (inBathroom ? input.replace(bathroom, ' ') : input).trim().replace(/\s+/g, ' ');
  const match = pair.exec(text);
  // Only rewrite a pair in a tile search. Do not interpret SKUs or fractions in painting tools.
  // A slug such as "29 8 x 89 8 cm" has lost decimal separators.
  // Never interpret the middle fragment as an 8 × 89 cm format.
  if (match && (/\d\s+$/.test(text.slice(0,match.index+match[1].length)) ||
       /^\s+\d{1,3}\s*(?:cm|mm)\b/i.test(text.slice(match.index+match[0].length)))) return;
  const base = match ? withoutTileSize(text) : text;
  if (!isTileTitle(base)) return;
  if (!match) return { query: text, base, size: undefined };
  const [, , first, u, second, v] = match;
  const unit = (u || v || 'cm').toLowerCase();
  const cm = (n: string, m: string) => Number(n.replace(',', '.')) * (m === 'mm' ? 0.1 : m === 'm' ? 100 : 1);
  const a = cm(first, unit);
  const b = cm(second, (v || unit).toLowerCase());
  if (
    Math.min(a, b) < 0.1 ||
    Math.max(a, b) > 600 ||
    pair.test(base) ||
    /^\s*[x×/]\s*\d/.test(text.slice(match.index + match[0].length))
  )
    return;
  const size = sizeKey(a, b);
  return { query: base + ' ' + size, base, size };
}
export function popularTileSizes(items: readonly FinishProduct[], limit = 3) {
  const counts = new Map<string, number>();
  for (const p of items) {
    const size = tileSizeOf(p);
    if (size) counts.set(size, (counts.get(size) ?? 0) + 1);
  }
  return [...counts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([k]) => k);
}
