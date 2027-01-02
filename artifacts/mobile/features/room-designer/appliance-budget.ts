import type { PlacedItem, RoomDesign } from '@/types/room-designer';
import { alreadyOnList, fixtureMissing, type PartialFixtureCard } from './fixture-products';
import { applianceSpec } from './appliance-catalog';
import { itemUnitPrice } from './room-cost';

// Use the same price as the model form. A saved item can have a different price
// from a second unit of the same model on the shopping list.
export function applianceOffer(room: RoomDesign, item: PlacedItem, card: PartialFixtureCard) {
  const saved = item.model?.url === card.sourceUrl;
  const listed = saved ? undefined : alreadyOnList(room, card.sourceUrl);
  const key = saved ? item.id : listed?.id;
  const override = key ? room.priceOverrides?.[key] : undefined;
  const owned = !!key && !!room.ownedItemIds?.includes(key);
  const price = override ?? (saved ? item.model?.price : (listed?.price ?? card.value));
  const manual = override != null || (saved && !item.model?.fetchedAt) || (!!listed && price !== card.value);
  return { price, manual, owned, listed, saved };
}

// Compare the estimate before delivery. Moving a unit from the shopping list
// removes that unit's previous cost as well as replacing the current machine.
export function applianceChange(
  room: RoomDesign,
  item: PlacedItem,
  card: PartialFixtureCard,
  price?: number | null,
  replaceId?: string
) {
  if (
    item.kind !== card.kind ||
    !applianceSpec(card) ||
    price == null ||
    price < 0 ||
    !Number.isFinite(price)
  )
    return;
  const offer = applianceOffer(room, item, card);
  const original = room.items.find((entry) => entry.id === (replaceId ?? item.id));
  if (replaceId && original?.kind !== item.kind) return;
  const currentOwned = original && room.ownedItemIds?.includes(original.id);
  if (original && !currentOwned && fixtureMissing(original, room)) return;
  const previous = !original || currentOwned ? 0 : itemUnitPrice(original, room.priceOverrides, room);
  const listed = offer.listed;
  const moving = listed && !offer.owned ? (room.priceOverrides?.[listed.id] ?? listed.price) : 0;
  if (
    moving == null ||
    (listed && (listed.unit !== 'szt.' || !Number.isInteger(listed.quantity) || listed.quantity < 1))
  )
    return;
  const delta =
    (offer.owned ? 0 : Math.round(price * 100)) - Math.round(previous * 100) - Math.round(moving * 100);
  return { delta: delta / 100, owned: offer.owned, moved: !!listed };
}
