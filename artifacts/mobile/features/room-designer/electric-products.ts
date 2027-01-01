import type { RoomDesign, RoomGood, PlacedItem } from '@/types/room-designer';
import { deviceFor, deviceAliases, type DeviceKind } from './electric-kind';
import { asShopGood, isWithdrawn, linkedCards, observedPrice } from './local-shop';
import { parseProductLink } from './product-link';
import { shopQuery } from './products';
import { productTerms, matchesTerms } from './search';
import { alreadyOnList } from './fixture-products';

let stock: RoomGood[] | undefined;
export function deviceChoices(design: RoomDesign, kind: DeviceKind, query: string) {
  stock ??= Object.entries(linkedCards).flatMap(([url, card]) => {
    const ref = parseProductLink(url);
    if (!ref || isWithdrawn(url)) return [];
    const good = asShopGood({ ...ref, name: card.name, image: card.image });
    return deviceFor(good) ? [good] : [];
  });
  const { tokens, store } = shopQuery(query);
  const unique = new Map<string, RoomGood>();
  for (const good of [...(design.goods ?? []), ...stock]) {
    if (!good.url || unique.has(good.id) || deviceFor(good) !== kind || isWithdrawn(good.url)) continue;
    if (store && !good.id.startsWith('store:' + store + ':')) continue;
    if (
      tokens.length &&
      !matchesTerms(
        productTerms(
          [good.name, good.id.split(':').pop(), deviceAliases(good.name), linkedCards[good.url]?.ean].join(
            ' '
          )
        ),
        tokens
      )
    )
      continue;
    unique.set(good.id, good);
  }
  return [...unique.values()];
}
export function deviceOffer(d: RoomDesign, good: RoomGood, point?: PlacedItem) {
  if (!good.url || !deviceFor(good) || !parseProductLink(good.url)) return;
  const same = point?.model?.url === good.url;
  const saved = alreadyOnList(d, good.url);
  const observed = observedPrice(good.url);
  const price =
    same && point
      ? (d.priceOverrides?.[point.id] ?? point.model?.price)
      : ((saved && (d.priceOverrides?.[saved.id] ?? saved.price)) ?? good.price ?? observed?.value);
  const fetchedAt = observed?.unit === 'szt.' && price === observed.value ? observed.fetchedAt : undefined;
  return {
    model: { url: good.url, name: good.name, image: good.image, price, fetchedAt },
    move: !!saved && !same,
    owned:
      same && point ? !!d.ownedItemIds?.includes(point.id) : !!saved && !!d.ownedItemIds?.includes(saved.id),
  };
}
