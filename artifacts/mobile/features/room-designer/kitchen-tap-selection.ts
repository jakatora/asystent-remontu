import type { RoomDesign } from '@/types/room-designer';
import { priceModels } from './fixture-delivery';
import type { Destination } from './designer-delivery';
import { sinkKey } from './sink-products';
import { searchTaps, type TapCard } from './tap-products';
import type { Store } from './store-finishes';

export function tapPrice(design: RoomDesign, p: TapCard) {
  const id = sinkKey(p);
  return design.ownedItemIds?.includes(id)
    ? 0
    : (design.priceOverrides?.[id] ?? design.goods?.find((g) => g.id === id)?.price ?? p.value);
}

export function parseTapPrice(input: string) {
  const raw = input.trim();
  if (!raw) return;
  const price = /^\d{1,6}(?:[.,]\d{1,2})?$/.test(raw) ? Number(raw.replace(',', '.')) : NaN;
  return price > 0 ? price : NaN;
}

type Filter = {
  query: string;
  store?: Store;
  maxMm?: number;
  priced?: boolean;
  fits?: (tap: TapCard) => boolean;
  destination?: Destination;
};

export function selectKitchenTaps(
  design: RoomDesign,
  { query, store, maxMm, priced, fits, destination }: Filter
) {
  const options = searchTaps(query, store)
    .filter(
      (t) =>
        (!priced || tapPrice(design, t) != null) &&
        (maxMm == null || (t.heightMm != null && t.heightMm <= maxMm)) &&
        (!fits || (t.heightMm != null && fits(t)))
    )
    .sort((a, b) => a.name.localeCompare(b.name, 'pl'));
  const selection = priceModels(design, options, destination, 'sku');
  // A low shelf or a window makes a measured height valuable. Once delivery
  // is enabled, compare all complete estimates first, regardless of height.
  if (!destination)
    selection.sorted.sort(
      (a, b) =>
        Number(!a.heightMm) - Number(!b.heightMm) ||
        (tapPrice(design, a) ?? Infinity) - (tapPrice(design, b) ?? Infinity)
    );
  return selection;
}
