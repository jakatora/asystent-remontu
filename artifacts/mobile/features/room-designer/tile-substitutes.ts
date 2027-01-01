import type { RoomDesign, WallId } from '@/types/room-designer';
import { cartonIssue, inStoreOnly, needsStockCheck } from './cartons';
import { FINISH_CATALOG, quantityForFinish, type FinishProduct } from './finish-catalog';
import { computeRoomAreas } from './geometry';
import { storeFor } from './store-finishes';
import { finishAreas, previousPurchase, surfaceArea } from './surface-measure';
import { tileSizeOf } from './tile-query';
import { isWithdrawn } from './withdrawn-products';

type Target = 'floor' | 'wall';
export interface TileSubstitute {
  product: FinishProduct;
  size: string;
  similarName: boolean;
  manual: boolean;
  unitPrice: number;
  packages: number;
  total: number;
  shared: boolean;
  extraPackages: number;
  extraCost: number;
}
const hexagon = /he(?:ks|x)agon|sześciokąt/i;

// Filter the saved retail offers once, only when someone actually opens the picker.
// A dated retail price isn't a guarantee of stock at the user's local store.
let index: { product: FinishProduct; size: string }[] | undefined;
function offers() {
  if (!index) {
    index = [];
    for (const product of FINISH_CATALOG) {
      const size = tileSizeOf(product);
      const url = product.sourceUrl;
      if (
        !size ||
        !product.image ||
        !product.fetchedAt ||
        !storeFor(url) ||
        product.priceKind !== 'zweryfikowana' ||
        !(product.packageM2 > 0) ||
        !(Number(product.packagePricePLN) > 0) ||
        isWithdrawn(url) ||
        inStoreOnly(url) ||
        needsStockCheck(url)
      )
        continue;
      index.push({ product, size });
    }
  }
  return index;
}

function tone(original: FinishProduct, product: FinishProduct) {
  // The neutral placeholder used when a retailer doesn't specify a colour isn't a shade.
  if (original.color === '#B6B2AC' || product.color === '#B6B2AC') return 2;
  if (product.color === original.color) return 0;
  if (original.colorFamily !== 'kolor' && product.colorFamily === original.colorFamily) return 1;
  return 2;
}

// Keep an identically named option in view, even when three substitutes cost less.
// Similar titles never prove a shared EAN or make two packs interchangeable.
const nameKey = (p: FinishProduct) =>
  p.namePl
    .toLowerCase()
    .replace(/(\d)\s*[x×/]\s*(\d)/g, '$1x$2')
    .replace(/\s*cm\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export function tileSubstitutes(
  design: RoomDesign,
  original: FinishProduct,
  target: Target,
  wall: WallId | 'all',
  otherSizes = false
) {
  const size = tileSizeOf(original);
  const area = target === 'floor' ? computeRoomAreas(design).floorM2 : surfaceArea(design, wall, true);
  if (!size || area <= 1e-8) return;
  const existing = new Map(finishAreas(design).map((g) => [g.product?.id, g.floor + g.wall]));
  const candidates: (TileSubstitute & { sameSurface: boolean })[] = [];
  const originalName = nameKey(original);
  let best = 2;
  for (const { product, size: candidateSize } of offers()) {
    if (
      (otherSizes ? candidateSize === size : candidateSize !== size) ||
      product.id === original.id ||
      product.sourceUrl === original.sourceUrl ||
      (target === 'floor' ? product.floorFinish : product.wallFinish) !== 'tiles' ||
      (product.appliesTo !== target && product.appliesTo !== 'both') ||
      (target === 'floor' && /\bglazura\b|ścienn/i.test(product.namePl)) ||
      (design.roomType === 'lazienka' && product.dryOnly) ||
      (!otherSizes && hexagon.test(product.namePl) !== hexagon.test(original.namePl))
    )
      continue;
    const match = tone(original, product);
    if (
      match > best ||
      cartonIssue(product.sourceUrl, design.roomType, target) ||
      previousPurchase(design, product)
    )
      continue;
    // Show the incremental expense when an existing pack also covers another surface.
    // Avoid replacing a manually entered line of shopping with an area measurement.
    const manual = design.priceOverrides?.[product.id];
    const priorArea = existing.get(product.id) ?? 0;
    const before = quantityForFinish(product, priorArea, manual);
    const qty = quantityForFinish(product, priorArea + area, manual);
    if (
      qty.totalPLN == null ||
      qty.unitPricePLN == null ||
      !Number.isFinite(qty.totalPLN) ||
      qty.unitPricePLN <= 0
    )
      continue;
    if (match < best) {
      candidates.length = 0;
      best = match;
    }
    candidates.push({
      product,
      size: candidateSize,
      similarName: !otherSizes && originalName === nameKey(product),
      sameSurface:
        original.surface !== 'inna' &&
        product.surface === original.surface &&
        (original.look === 'drewno') === (product.look === 'drewno'),
      manual: manual != null,
      packages: qty.packages,
      unitPrice: qty.unitPricePLN,
      total: qty.totalPLN,
      shared: priorArea > 0,
      extraPackages: qty.packages - before.packages,
      extraCost: (Math.round(qty.totalPLN * 100) - Math.round((before.totalPLN ?? 0) * 100)) / 100,
    });
  }
  // Match the finish if possible (e.g. glossy black instead of a printed wood pattern).
  // Sort the shortlist by actual spend, including any packs shared with another wall.
  const byCost = (a: TileSubstitute, b: TileSubstitute) =>
    a.extraCost - b.extraCost || a.total - b.total || a.product.id.localeCompare(b.product.id);
  // Always keep the least expensive option in the best available colour group.
  const cheapest = candidates.reduce((best, c) => (byCost(c, best) < 0 ? c : best), candidates[0]);
  candidates.sort(
    (a, b) =>
      Number(b === cheapest) - Number(a === cheapest) ||
      Number(b.similarName) - Number(a.similarName) ||
      Number(b.sameSurface) - Number(a.sameSurface) ||
      byCost(a, b)
  );
  return {
    size,
    area,
    usedElsewhere: (existing.get(original.id) ?? 0) > area + 1e-8,
    similarTone: best < 2,
    choices: candidates.slice(0, 3).sort(byCost),
  };
}
