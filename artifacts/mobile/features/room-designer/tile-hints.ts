import { ceramicCandidate } from './search';
import { tileRequest, dimensionHasUnit } from './tile-query';
import { parseDecimal } from './products';

// Titles are hints for editable fields, not technical specifications or verified prices.
export function tileHint(name: string) {
  if (!ceramicCandidate(name)) return;
  const request = tileRequest(name);
  if (!request?.size) return;
  const [width, height] = request.size.split('x').map(Number);
  if (width < 1 || height > 400) return;
  const assumeCm = !dimensionHasUnit(name);
  if (assumeCm && (width < 2 || height > 240 || /\d\s*(?:in|cal|["”″])(?:\s|$)/i.test(name))) return;
  const areas = [...name.matchAll(/(?:^|[\s=(])(\d+(?:[.,]\d{1,5})?)\s*m(?:²|2)(?![a-z0-9])/gi)];
  const counts = [
    ...name.matchAll(/(?:opakowanie|karton|paczka)\s*[:=–-]?\s*(\d{1,4})\s*szt(?:\.|uk(?:i)?\b|\b)/gi),
  ];
  const area = areas.length === 1 ? parseDecimal(areas[0][1], 0.001, 100) : undefined;
  const count = counts.length === 1 ? Number(counts[0][1]) : undefined;
  const pack =
    area && count && Math.abs(area - (width * height * count) / 10000) < 0.001001 ? area : undefined;
  return { width, height, pack: assumeCm ? undefined : pack, assumeCm };
}

// Bounding rectangles overstate coverage for interlocking sheets. These
// hints are opt-in, and never written back as verified shop specifications.
export function coverageFromSize(name: string, values: string[], pieces = 1) {
  if (
    /heks|hex|chevron|jodeł|arabesk|octag|oktag|trójkąt|triangle|okrąg|circle|rybia|łusk|romb|trapez|nieregular|stopnic|listwa/i.test(
      name
    )
  )
    return;
  if (!Number.isInteger(pieces) || pieces < 1 || pieces > 1000) return;
  const w = parseDecimal(values[0] ?? '', 1, 400);
  const h = parseDecimal(values[1] ?? '', 1, 400);
  if (!w || !h) return;
  const result = Number(((w * h * pieces) / 10000).toFixed(8));
  return result >= 0.001 && result <= 100 ? result : undefined;
}

export function priceForArea(rate: string, coverage: string) {
  if (!/^\d+(?:[,.]\d{1,2})?$/.test(rate.trim())) return;
  const amount = parseDecimal(rate, 0.01, 999999.99);
  const area = parseDecimal(coverage, 0.001, 100);
  if (!amount || !area) return;
  const cents = Math.round(Math.round(amount * 100) * area + 1e-8);
  if (cents > 0 && cents < 100000000) return cents / 100;
}
