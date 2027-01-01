import type { FurnitureKind } from '@/types/room-designer';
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
  dimensions?: {
    widthCm: number | null;
    lengthCm: number | null;
    depthCm: number | null;
    heightCm: number | null;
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
    const { widthCm, lengthCm, depthCm, heightCm } = data.dimensions;
    const values = [widthCm, lengthCm, depthCm, heightCm].filter((n) => n != null);
    if (!values.length || !values.every(positive)) return false;
  }
  if (data.piecePLN != null && (!positive(data.piecePLN) || data.packagePLN != null)) return false;
  if (data.packagePLN != null && !positive(data.packagePLN)) return false;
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

export function modelFields(kind: FurnitureKind, data: ProductFacts) {
  if (!data.dimensions || !data.piecePLN) return;
  const { widthCm: w, depthCm: d, lengthCm: l, heightCm: h } = data.dimensions;
  const along = ['bathtub', 'dining-table', 'coffee-table', 'shower', 'sink'].includes(kind);
  const fields = [(along && l) || w, along && l ? w : kind === 'bed' && l ? l : d, h];
  if (kind === 'washbasin' && d && h && h > d) return;
  if (fields.every((n) => n != null && positive(n) && n >= 5 && n <= 600)) return fields as number[];
}
