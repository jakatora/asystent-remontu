import type { RoomDesign, WallId } from '@/types/room-designer';
import { similarFinish } from './finish-properties';
import { cartonIssue, inStoreOnly, needsStockCheck } from './cartons';
import { FINISH_CATALOG, quantityForFinish, type FinishProduct } from './finish-catalog';
import { previewFinishes } from './compare-finishes';
import type { Destination } from './designer-delivery';
import { compareSampleOrders, quoteFinishShipment } from './finish-delivery';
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
  sameEan?: string;
  order?: ReturnType<typeof compareSampleOrders>[number];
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

// Keep a second store's price on its own card. The same code alone is not
// sufficient when either retailer uses a different pack or nominal format.
export function matchingTileCarton(a: FinishProduct, b: FinishProduct) {
  if (
    !a.tileEan ||
    a.tileEan !== b.tileEan ||
    a.sourceUrl === b.sourceUrl ||
    !storeFor(a.sourceUrl) ||
    !storeFor(b.sourceUrl) ||
    storeFor(a.sourceUrl) === storeFor(b.sourceUrl) ||
    !tileSizeOf(a) ||
    tileSizeOf(a) !== tileSizeOf(b) ||
    !(a.packageM2 > 0) ||
    a.packageM2 !== b.packageM2 ||
    !a.piecesPerPack ||
    a.piecesPerPack !== b.piecesPerPack ||
    !!a.soldByPiece !== !!b.soldByPiece
  )
    return;
  return a.tileEan;
}

type Candidate = TileSubstitute & { sameSurface: boolean };
const byCost = (a: Candidate, b: Candidate) =>
  a.extraCost - b.extraCost || a.total - b.total || a.product.id.localeCompare(b.product.id);

function shortlist(candidates: Candidate[], destination?: Destination): TileSubstitute[] {
  // Always keep a matching carton, even when cheaper tiles have a different print.
  const cheapest = candidates.reduce((best, c) => (byCost(c, best) < 0 ? c : best), candidates[0]);
  candidates.sort(
    (a, b) =>
      Number(!!b.sameEan) - Number(!!a.sameEan) ||
      Number(b === cheapest) - Number(a === cheapest) ||
      Number(b.similarName) - Number(a.similarName) ||
      Number(b.sameSurface) - Number(a.sameSurface) ||
      byCost(a, b)
  );
  if (!destination) return candidates.slice(0, 3).sort(byCost);
  // Consider every eligible offer, not just the first three by material cost.
  // Avoid rebuilding the entire room for thousands of tiles on every postcode edit.
  const amounts = new Map<Candidate, number>();
  for (const c of candidates) {
    const { total } = quoteFinishShipment(c.product, c.packages, c.total, destination, c.manual);
    if (total != null) amounts.set(c, total);
  }
  if (!amounts.size) return candidates.slice(0, 3).sort(byCost);
  const shipped = (a: Candidate, b: Candidate) => (amounts.get(a) ?? Infinity) - (amounts.get(b) ?? Infinity);
  // The cheapest shared pack can be cheaper than ordering another product
  // separately, including when a wall fits into a box already on the list.
  const kept = candidates.filter((c) => c.sameEan || (c === cheapest && c.shared));
  const options = new Set([...kept, ...candidates.sort(shipped)]);
  const primary = Array.from(options)
    .slice(0, 3)
    .sort((a, b) => shipped(a, b) || byCost(a, b));
  // A shared shipment may already be free thanks to the other purchases.
  // Check the lowest incremental material costs as well, even if a separate
  // delivery missed a threshold or another wall needs a lot of this tile.
  const additional = Array.from(amounts.keys()).sort(byCost).slice(0, 3);
  return Array.from(new Set([...primary, ...additional]));
}

export function tileSubstitutes(
  design: RoomDesign,
  original: FinishProduct,
  target: Target,
  wall: WallId | 'all',
  otherSizes = false,
  destination?: Destination
) {
  const size = tileSizeOf(original);
  const area = target === 'floor' ? computeRoomAreas(design).floorM2 : surfaceArea(design, wall, true);
  if (!size || area <= 1e-8) return;
  const existing = new Map(finishAreas(design).map((g) => [g.product?.id, g]));
  const allWalls = target === 'wall' && wall === 'all';
  const candidates: Candidate[] = [];
  const matches: Candidate[] = [];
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
      // Mosaic sheets affect grout quantities. A gold wall tile is not a gold mosaic.
      (original.look === 'mozaika') !== (product.look === 'mozaika') ||
      (design.roomType === 'lazienka' && product.dryOnly) ||
      (!otherSizes && hexagon.test(product.namePl) !== hexagon.test(original.namePl))
    )
      continue;
    const sameEan = otherSizes ? undefined : matchingTileCarton(original, product);
    const match = tone(original, product);
    if (
      (!sameEan && match > best) ||
      cartonIssue(product.sourceUrl, design.roomType, target) ||
      previousPurchase(design, product)
    )
      continue;
    // Show the incremental expense when an existing pack also covers another surface.
    // Avoid replacing a manually entered line of shopping with an area measurement.
    const manual = design.priceOverrides?.[product.id];
    const used = existing.get(product.id);
    const priorArea = used ? used.floor + used.wall : 0;
    // Applying to all walls also replaces accent walls already using this SKU.
    // Count those packs as already budgeted but never add their area twice.
    const retained = allWalls ? (used?.floor ?? 0) : priorArea;
    const before = quantityForFinish(product, priorArea, manual);
    const qty = quantityForFinish(product, retained + area, manual);
    if (
      qty.totalPLN == null ||
      qty.unitPricePLN == null ||
      !Number.isFinite(qty.totalPLN) ||
      qty.unitPricePLN <= 0
    )
      continue;
    if (!sameEan && match < best) {
      candidates.length = 0;
      best = match;
    }
    (sameEan ? matches : candidates).push({
      sameEan,
      product,
      size: candidateSize,
      similarName: !sameEan && !otherSizes && originalName === nameKey(product),
      sameSurface: similarFinish(original, product),
      manual: manual != null,
      packages: qty.packages,
      unitPrice: qty.unitPricePLN,
      total: qty.totalPLN,
      shared: priorArea > 0,
      extraPackages: qty.packages - before.packages,
      extraCost: (Math.round(qty.totalPLN * 100) - Math.round((before.totalPLN ?? 0) * 100)) / 100,
    });
  }
  const choices = shortlist([...matches, ...candidates], destination);
  if (destination && choices.length) {
    const previews = previewFinishes(
      design,
      target,
      wall,
      choices.map((c) => c.product)
    );
    const orders = compareSampleOrders(previews, destination);
    choices.forEach((c, i) => {
      c.order = orders[i];
    });
    // Rank room totals only if every displayed basket is fully quoted.
    if (orders.every((o) => o.extra != null)) {
      const byRoom = (a: TileSubstitute, b: TileSubstitute) => a.order!.extra! - b.order!.extra!;
      choices.sort((a, b) => Number(!!b.sameEan) - Number(!!a.sameEan) || byRoom(a, b));
      choices.splice(3);
      choices.sort(byRoom);
    }
  }
  const old = existing.get(original.id);
  return {
    size,
    area,
    usedElsewhere: allWalls ? (old?.floor ?? 0) > 1e-8 : !!old && old.floor + old.wall > area + 1e-8,
    similarTone: best < 2,
    choices: choices.slice(0, 3),
  };
}
