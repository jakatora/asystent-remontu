import { WHITE_PAINTS } from '@/data/designer-white-paints';
import type { RoomDesign } from '@/types/room-designer';
import { inStoreOnly, needsStockCheck, sellerFor } from './cartons';
import { getFinishProduct, quantityForFinish, type FinishProduct } from './finish-catalog';
import { computeRoomAreas } from './geometry';
import { parseProductLink } from './product-link';
import type { Store } from './store-finishes';
import { finishAreas, previousPurchase } from './surface-measure';
import { isWithdrawn } from './withdrawn-products';

// Restrict the comparison to documented whites sold by the chain itself.
// No shade matching by screen colour. Third-party sellers ship separately.
const sources: Record<Store, readonly string[]> = {
  merkurymarket: WHITE_PAINTS.map((c) => c.sku),
  castorama: [
    '5902829029208',
    '5902829037890',
    '5904000810698',
    '5904000000709',
    '5904078206898',
    '5904078206904',
  ],
  leroymerlin: ['82648374'],
  bricomarche: [
    'farba-lateksowa-perfekcyjna-plus-10-l-jedynka',
    'farba-lateksowa-premium-white-10-l',
    'farba-dulux-idealny-sufit-9-l',
  ],
};

// Only assign a can to blank surfaces. Tiled zones, hand-priced walls,
// individual wall choices, artwork and the ceiling already in use stay put.
export function whiteTarget(d: RoomDesign, ceilingOnly: boolean) {
  const ceiling = d.ceilingPaintId ? 0 : computeRoomAreas(d).ceilingM2;
  const plain =
    !ceilingOnly &&
    d.wallFinish === 'paint' &&
    !d.wallMaterialId &&
    !Object.values(d.wallMaterialOverrides ?? {}).some(Boolean) &&
    !Object.values(d.wallOverrides ?? {}).some(Boolean) &&
    !Object.values(d.wallTileZones ?? {}).some(Boolean) &&
    d.priceOverrides?.['legacy-sciany-paint'] == null;
  const wall = plain
    ? finishAreas(d)
        .filter((g) => g.finish === 'paint' && !g.product)
        .reduce((sum, g) => sum + g.wall, 0)
    : 0;
  return { wall, ceiling, area: wall + ceiling };
}
export type WhiteTarget = ReturnType<typeof whiteTarget>;
export type WhiteCan = {
  product: FinishProduct;
  sku: string;
  target: WhiteTarget;
  count: number;
  liters: number;
  unit: number;
  amount: number;
};
export function whiteChoices(d: RoomDesign, shop: Store, target: WhiteTarget): WhiteCan[] {
  if (!(target.area > 0)) return [];
  const inUse = new Set(finishAreas(d).map((g) => g.product?.id));
  const result: WhiteCan[] = [];
  for (const sku of sources[shop]) {
    const id = 'store:' + shop + ':' + sku;
    const product = getFinishProduct('finish:' + id);
    if (
      !product ||
      product.wallFinish !== 'paint' ||
      !product.ceiling ||
      !product.canLiters ||
      product.priceKind !== 'zweryfikowana' ||
      !product.packagePricePLN ||
      (d.roomType === 'lazienka' && product.dryOnly) ||
      inUse.has(product.id) ||
      previousPurchase(d, product) ||
      d.priceOverrides?.[product.id] != null ||
      d.ownedItemIds?.includes(id) ||
      d.ownedItemIds?.includes(product.id) ||
      sellerFor(product.sourceUrl) ||
      inStoreOnly(product.sourceUrl) ||
      needsStockCheck(product.sourceUrl) ||
      isWithdrawn(product.sourceUrl)
    )
      continue;
    if (target.wall > 0 && product.paintSeries === 'dulux-idealny') continue;
    const link = parseProductLink(product.sourceUrl);
    if (link?.store !== shop || link.sku !== sku) continue;
    const qty = quantityForFinish(product, target.area);
    if (!qty.liters || !qty.packages || qty.totalPLN == null) continue;
    result.push({
      product,
      sku,
      target,
      count: qty.packages,
      liters: qty.liters,
      unit: Math.round(product.packagePricePLN * 100),
      amount: Math.round(qty.totalPLN * 100),
    });
  }
  return result.sort(
    (a, b) =>
      a.amount - b.amount ||
      a.count * a.product.canLiters! - b.count * b.product.canLiters! - a.liters + b.liters ||
      a.count - b.count
  );
}
export function paintSurface(can: WhiteCan): Partial<RoomDesign> {
  const { product, target } = can;
  return {
    ...(target.wall > 0 ? { wallColor: product.color, wallMaterialId: product.id } : {}),
    ...(target.ceiling > 0 ? { ceilingPaintId: product.id } : {}),
  };
}
