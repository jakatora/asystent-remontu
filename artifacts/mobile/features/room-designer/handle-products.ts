import type { RoomDesign, RoomGood } from '@/types/room-designer';
import { HANDLES } from '@/data/designer-handles';
import { cabinetKit } from './retail-cabinets';
import { productTerms, matchesTerms } from './search';
import { stores } from './store-finishes';

import { handleById, handleId, handleTerms, type HandleCard } from './handle-index';
export type { HandleCard } from './handle-index';
const catalog = HANDLES.map((c) => ({
  c,
  terms: productTerms([c.name, c.sku, stores[c.store], handleTerms(c)].join(' ')),
}));
export function handleNeeds(design: RoomDesign) {
  const owned = new Set(design.ownedItemIds);
  const kit = cabinetKit(
    design.items.filter((i) => !!i.model && !owned.has(i.id)).map((i) => ({ url: i.model!.url, quantity: 1 }))
  );
  const fronts = kit?.frontsWithoutHandles ?? 0;
  let listed = 0;
  for (const good of design.goods ?? []) {
    const c = handleById(good.id);
    if (c && c.unit === good.unit) listed += good.quantity * c.pieces;
  }
  return { fronts, listed, missing: Math.max(0, fronts - listed) };
}

export function handleQuote(design: RoomDesign, c: HandleCard, count: number) {
  if (!Number.isSafeInteger(count) || count <= 0 || count > 9999 || handleById(handleId(c)) !== c) return;
  const id = handleId(c);
  const prev = design.goods?.find((g) => g.id === id);
  if (prev && (prev.unit !== c.unit || design.ownedItemIds?.includes(id))) return;
  const add = Math.ceil(count / c.pieces);
  const quantity = (prev?.quantity ?? 0) + add;
  if (!Number.isSafeInteger(quantity) || quantity > 9999) return;
  const price = design.priceOverrides?.[id] ?? prev?.price ?? c.value;
  if (!Number.isFinite(price) || price <= 0) return;
  const good: RoomGood = prev
    ? { ...prev, quantity, price: prev.price ?? c.value }
    : {
        id,
        quantity,
        unit: c.unit,
        kind: 'material',
        url: c.sourceUrl,
        name: c.name,
        image: c.image,
        price: c.value,
        store: stores[c.store] + ' · ' + c.fetchedAt.split('-').reverse().join('.'),
      };
  return {
    good,
    add,
    previous: prev?.quantity ?? 0,
    price,
    total: Math.round(price * 100) * add,
    spare: add * c.pieces - count,
  };
}

export function handleChoices(
  design: RoomDesign,
  query: string,
  count: number,
  spacing?: number,
  shop?: HandleCard['store']
) {
  const tokens = productTerms(query);
  return catalog
    .flatMap(({ c, terms }) => {
      if (
        (shop && shop !== c.store) ||
        (spacing != null && !c.spacing?.includes(spacing)) ||
        !matchesTerms(terms, tokens)
      )
        return [];
      const offer = handleQuote(design, c, count);
      return offer ? [{ c, ...offer }] : [];
    })
    .sort((a, b) => a.total - b.total || a.spare - b.spare || a.c.name.localeCompare(b.c.name, 'pl'));
}
