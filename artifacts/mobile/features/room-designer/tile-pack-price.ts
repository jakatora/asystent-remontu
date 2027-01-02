import { TILE_PRICE_REFERENCES } from '@/data/designer-tile-price-references';
import { FINISH_CATALOG, saleUnit, type FinishProduct } from './finish-catalog';
import { parseProductLink } from './product-link';
import { tileSizeOf } from './tile-query';
import { isWithdrawn } from './withdrawn-products';

const references = new Map(TILE_PRICE_REFERENCES.map((row) => [row.sourceUrl, row]));
// Saved historical products and separately entered tiles are not the current retailer pack.
const editable = new Set(
  FINISH_CATALOG.filter(
    (p) =>
      p.packagePricePLN == null &&
      p.packageM2 > 0 &&
      tileSizeOf(p) &&
      saleUnit(p) === 'opak.' &&
      !isWithdrawn(p.sourceUrl)
  )
);
export const canPriceTilePack = (product: FinishProduct) => editable.has(product);

export function tilePriceReference(product: FinishProduct, now = Date.now()) {
  const row = references.get(product.sourceUrl);
  if (!row || !canPriceTilePack(product)) return;
  const ref = parseProductLink(product.sourceUrl);
  if (
    ref?.store !== row.store ||
    ref.sku !== row.sku ||
    row.fetchedAt < product.fetchedAt ||
    row.count !== product.piecesPerPack ||
    row.pack !== product.packageM2
  )
    return;
  const age = now - Date.parse(row.fetchedAt + 'T00:00:00+01:00');
  return age >= 0 && age < 30 * 86400000 ? row : undefined;
}

export type PriceBasis = 'pack' | 'area' | 'piece';

// A price marked "szt." next to a rate for a full carton is ambiguous. A conflict
// between price per m² and carton area also rules out automatic conversion.
export function allowedBasis(product: FinishProduct): PriceBasis[] {
  if (!canPriceTilePack(product)) return [];
  const row = references.get(product.sourceUrl);
  if (row?.priceM2 != null) return ['pack'];
  return row?.unit === 'szt.' && row.count === product.piecesPerPack ? ['pack', 'piece'] : ['pack', 'area'];
}

export function previewTilePrice(product: FinishProduct, raw: string, basis: PriceBasis, packages: number) {
  const value = raw.trim().replace(',', '.');
  if (
    !allowedBasis(product).includes(basis) ||
    !/^\d{1,7}(?:\.\d{1,2})?$/.test(value) ||
    !Number.isSafeInteger(packages) ||
    packages < 0
  )
    return;
  const multiplier = basis === 'piece' ? product.piecesPerPack! : basis === 'area' ? product.packageM2 : 1;
  // Round each purchasable carton once, then add whole cartons in integer grosze.
  const cents = Math.round(Math.round(Number(value) * 100) * multiplier + 1e-8);
  if (!Number.isSafeInteger(cents * packages) || cents <= 0 || cents >= 1e9) return;
  return { pack: cents / 100, total: (cents * packages) / 100 };
}

export function surfaceRate(product: FinishProduct, override?: number | null) {
  if (override == null || !tileSizeOf(product) || !(product.packageM2 > 0)) return product.pricePerM2;
  return Math.round((override * 100) / product.packageM2 + 1e-8) / 100;
}
