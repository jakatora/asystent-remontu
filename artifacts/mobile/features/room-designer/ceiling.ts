import type { RoomDesign } from '@/types/room-designer';
import { quantityForFinish, filterFinishCatalog, type FinishProduct } from './finish-catalog';
import { finishAreas, priceForFinish, previousPurchase } from './surface-measure';
import { computeRoomAreas } from './geometry';
import type { Store } from './store-finishes';

export function ceilingOffer(design: RoomDesign) {
  const area = computeRoomAreas(design).ceilingM2;
  const walls = new Map(
    finishAreas(design)
      .filter((g) => g.product?.ceiling && g.wall > 0)
      .map((g) => [g.product!.id, g.wall])
  );
  return (product: FinishProduct) => {
    const wall = walls.get(product.id) ?? 0;
    const override = priceForFinish(design, product);
    const qty = quantityForFinish(product, area + wall, override);
    const added = qty.packages - (wall ? quantityForFinish(product, wall, override).packages : 0);
    const increment =
      added === 0 ? 0 : qty.unitPricePLN == null ? null : Math.round(added * qty.unitPricePLN * 100) / 100;
    return {
      product,
      wall,
      area,
      qty,
      added,
      increment,
      custom: override != null,
      prior: previousPurchase(design, product),
    };
  };
}
export type CeilingOption = ReturnType<ReturnType<typeof ceilingOffer>>;

// Compare extra cans against the walls alone, never against a different room or seller.
// Free leftover paint is useful even if the price of the original can is unknown.
export function ceilingChoices(design: RoomDesign, query = '', store?: Store) {
  const quote = ceilingOffer(design);
  return filterFinishCatalog({ roomType: design.roomType, category: 'farby', store, query })
    .filter((p) => p.ceiling && p.canLiters && p.wallFinish === 'paint')
    .map(quote)
    .sort(
      (a, b) =>
        (a.increment ?? Infinity) - (b.increment ?? Infinity) ||
        b.wall - a.wall ||
        a.qty.packages * a.product.canLiters! - b.qty.packages * b.product.canLiters! ||
        a.product.namePl.localeCompare(b.product.namePl, 'pl')
    );
}

export function paintOptions(current: FinishProduct, all: readonly CeilingOption[]) {
  if (!current.paintSeries || !current.paintShade) return [];
  return all.filter(
    ({ product: p }) => p.paintSeries === current.paintSeries && p.paintShade === current.paintShade
  );
}
