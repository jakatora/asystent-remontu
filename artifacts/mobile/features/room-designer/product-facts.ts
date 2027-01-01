import { minAxisCm } from './dimension-limits';
import type { FixtureModel, FurnitureKind } from '@/types/room-designer';
import { parseProductLink } from './product-link';

export interface ProductFacts {
  sku: string;
  sourceUrl: string;
  checkedAt: string;
  currency: 'PLN';
  name: string;
  store: 'merkurymarket';
  piecePLN?: number;
  packagePLN?: number;
  conflicting?: true;
  carton?: {
    packM2?: number;
    priceM2?: number;
    pieces?: number;
    priceEach?: number;
  };
  onOrder?: boolean;
  leadTime?: string;
  dimensions?: {
    widthCm: number | null;
    lengthCm: number | null;
    depthCm: number | null;
    heightCm: number | null;
    extendedLengthCm?: number;
  };
  tile?: {
    packM2: number;
    count: number;
    priceM2: number;
    calculated: boolean;
    appliesTo: 'floor' | 'wall' | 'both';
  };
}

export function canLookup(url?: string) {
  return !!url && parseProductLink(url)?.store === 'merkurymarket';
}

const positive = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n > 0;
export function usableFacts(data: ProductFacts, url: string) {
  const ref = parseProductLink(url);
  if (
    !ref ||
    ref.store !== 'merkurymarket' ||
    !data ||
    data.sku !== ref.sku ||
    data.store !== ref.store ||
    typeof data.sourceUrl !== 'string' ||
    data.currency !== 'PLN' ||
    typeof data.name !== 'string' ||
    !data.name.trim() ||
    typeof data.checkedAt !== 'string' ||
    !Number.isFinite(Date.parse(data.checkedAt))
  )
    return false;
  const source = parseProductLink(data.sourceUrl);
  if (source?.sku !== ref.sku || source.store !== ref.store) return false;
  if (data.dimensions) {
    const { widthCm, lengthCm, depthCm, heightCm, extendedLengthCm } = data.dimensions;
    if (
      extendedLengthCm != null &&
      (!positive(extendedLengthCm) ||
        !positive(widthCm) ||
        !positive(heightCm) ||
        lengthCm == null ||
        extendedLengthCm <= lengthCm ||
        extendedLengthCm > 600 ||
        data.tile)
    )
      return false;
    const values = [widthCm, lengthCm, depthCm, heightCm].filter((n) => n != null);
    if (!values.length || !values.every(positive)) return false;
  }
  if (data.piecePLN != null && (!positive(data.piecePLN) || data.packagePLN != null)) return false;
  if (data.onOrder != null && typeof data.onOrder !== 'boolean') return false;
  if (
    data.leadTime != null &&
    (typeof data.leadTime !== 'string' ||
      !/^(?:do )?\d{1,3}(?:\s*[-–]\s*\d{1,3})? (?:dni roboczych|dni|dzień roboczy|godzin|h)$/i.test(
        data.leadTime
      ))
  )
    return false;
  if (data.packagePLN != null && !positive(data.packagePLN)) return false;
  if (data.conflicting != null && (data.conflicting !== true || data.tile || data.carton || !data.packagePLN))
    return false;
  if (data.carton != null) {
    const { packM2, priceM2, pieces, priceEach } = data.carton;
    if (!data.packagePLN || !positive(data.dimensions?.lengthCm) || !positive(data.dimensions?.widthCm))
      return false;
    const area =
      packM2 != null &&
      positive(packM2) &&
      packM2 >= 0.001 &&
      packM2 <= 100 &&
      positive(priceM2) &&
      pieces == null &&
      priceEach == null;
    const count =
      pieces != null &&
      Number.isInteger(pieces) &&
      pieces >= 1 &&
      pieces <= 1000 &&
      positive(priceEach) &&
      packM2 == null &&
      priceM2 == null &&
      !data.tile;
    if (!area && !count) return false;
    const rate = area ? priceM2! : priceEach!;
    if (
      Math.round(rate * 100) / 100 !== rate ||
      Math.round(rate * (area ? packM2! : pieces!) * 100 + 1e-8) / 100 !== data.packagePLN
    )
      return false;
    if (data.tile && (data.tile.packM2 !== packM2 || data.tile.priceM2 !== priceM2)) return false;
  }
  if (
    data.tile &&
    (!positive(data.tile.packM2) ||
      !positive(data.dimensions?.lengthCm) ||
      !positive(data.dimensions?.widthCm) ||
      !positive(data.packagePLN) ||
      !positive(data.tile.priceM2) ||
      !Number.isInteger(data.tile.count) ||
      data.tile.count <= 0 ||
      data.tile.packM2 > 100 ||
      typeof data.tile.calculated !== 'boolean' ||
      Math.abs(
        (data.dimensions!.widthCm! * data.dimensions!.lengthCm! * data.tile.count) / 10000 - data.tile.packM2
      ) > Math.max(0.01, data.tile.packM2 * 0.045) ||
      !['floor', 'wall', 'both'].includes(data.tile.appliesTo) ||
      Math.abs(data.tile.priceM2 * data.tile.packM2 - data.packagePLN!) > 0.03)
  )
    return false;
  return !!(data.piecePLN || data.packagePLN || data.dimensions);
}

// Compare the same unit only. A package of sheets with a user-entered area
// can be matched on sheet count, never by dividing two prices.
export function comparablePrice(result: ProductFacts, unit: string, area?: number, expectedPieces?: number) {
  if (result.conflicting) return;
  if (unit === 'szt.') return result.piecePLN;
  if (unit !== 'opak.' || !result.packagePLN) return;
  if (expectedPieces != null || result.carton?.pieces != null)
    return expectedPieces != null && expectedPieces === result.carton?.pieces ? result.packagePLN : undefined;
  const observed = result.tile?.packM2 ?? result.carton?.packM2;
  if (area != null && (observed == null || Math.abs(area - observed) > 0.00001)) return;
  return result.packagePLN;
}

export async function fetchProductFacts(endpoint: string, url: string): Promise<ProductFacts> {
  const ref = parseProductLink(url);
  if (!endpoint || !ref || ref.store !== 'merkurymarket') throw Error('unavailable');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12500);
  try {
    const response = await fetch(endpoint + '?store=merkurymarket&facts=' + encodeURIComponent(ref.sku), {
      signal: controller.signal,
    });
    if (!response.ok) throw Error(response.status === 429 ? 'busy' : 'unavailable');
    const data = await response.json();
    if (!usableFacts(data, url)) throw Error('invalid');
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export function fulfilment(data?: ProductFacts) {
  return [data?.onOrder ? 'Na zamówienie' : '', data?.leadTime ? 'Czas realizacji ' + data.leadTime : '']
    .filter(Boolean)
    .join(' · ');
}

export function observedModelFields(kind: FurnitureKind, data: ProductFacts) {
  if (!data.dimensions || data.tile || data.packagePLN) return;
  const { widthCm: w, depthCm: d, lengthCm: l, heightCm: h } = data.dimensions;
  const along = ['bathtub', 'dining-table', 'coffee-table', 'shower', 'sink'].includes(kind);
  const shortSideOnly = (kind === 'coffee-table' || kind === 'dining-table') && !l && !d;
  const fields = shortSideOnly
    ? [null, w, h]
    : [
        (along && l) || w,
        along && l
          ? w
          : (kind === 'bed' || ((kind === 'floor-lamp' || kind === 'ceiling-lamp') && !d)) && l
            ? l
            : d,
        h,
      ];
  if (kind === 'washbasin' && d && h && h > d) return;
  return fields.map((n, i) =>
    n != null && positive(n) && n >= minAxisCm(kind, i) && n <= 600 ? n : undefined
  );
}
export function modelFields(kind: FurnitureKind, data: ProductFacts) {
  const fields = observedModelFields(kind, data);
  if (fields?.every((n) => n != null)) return fields as number[];
}
export function confirmedTop(kind: FurnitureKind, data: ProductFacts): FixtureModel['table'] {
  if (kind !== 'dining-table' && kind !== 'coffee-table') return;
  const dims = modelFields(kind, data);
  const openCm = data.dimensions?.extendedLengthCm;
  if (!dims || !openCm || openCm <= dims[0] || openCm > 600) return;
  return { closedCm: dims[0], openCm, depthCm: dims[1], heightCm: dims[2] };
}

export function fillModelFields(
  kind: FurnitureKind,
  data: ProductFacts,
  previous: string[],
  edited?: ReadonlySet<number>
) {
  const dims = observedModelFields(kind, data) ?? [];
  return previous.map((current, i) => {
    if (edited && (edited.has(i) || current.trim().length)) return current;
    const observed = i === 3 ? data.piecePLN : dims[i];
    return observed == null ? current : String(observed).replace('.', ',');
  });
}
