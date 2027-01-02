import type { RoomDesign } from '@/types/room-designer';
import type { Destination } from './designer-delivery';
import { cabinetCurrent } from './reviewed-cabinets';
import { buildOrders } from './room-orders';
import { supplyOffer, type PackSet } from './supply-range';

// Show only the relevant merchant subtotal for this room, before the
// checklist. Do not disturb a manual pack, an owned item or a custom price.
export function previewTileKit(room: RoomDesign, pack: PackSet, kgPerM2?: number, address?: Destination) {
  if (
    pack.store !== 'merkurymarket' ||
    !pack.choices.length ||
    pack.choices.some(
      ({ offer }) =>
        offer.family !== 'adhesive' ||
        offer.manual ||
        room.ownedItemIds?.includes(offer.id) ||
        room.ownedItemIds?.includes(offer.goodId)
    ) ||
    room.goods?.some((g) => supplyOffer(g.url)?.family === 'adhesive')
  )
    return;
  const preview: RoomDesign = {
    ...room,
    supplyPlans: { ...room.supplyPlans, adhesive: { shop: pack.store, kgPerM2 } },
  };
  const cart = buildOrders(
    [preview],
    { postcode: address?.postcode ?? '', area: address?.area, shareTools: false, pickup: false },
    [],
    [],
    address?.now
  );
  const order = cart.orders.find((o) => o.store === pack.store);
  if (
    !order ||
    order.missing ||
    order.withdrawn ||
    order.seller ||
    order.verifySeller ||
    order.lines.some((l) => l.conflict || l.entered || (!l.tileCharge && !l.catalogBag))
  )
    return;
  const tiles = order.lines.filter((l) => l.tileCharge);
  const bags = order.lines.filter((l) => l.catalogBag);
  if (
    !tiles.length ||
    tiles.length > 2 ||
    bags.length !== pack.choices.length ||
    pack.choices.some(
      ({ offer, quantity }) => !bags.some((l) => l.sku === offer.sku && l.quantity === quantity)
    ) ||
    bags.reduce((sum, l) => sum + l.amount!, 0) !== pack.cost
  )
    return;
  const fee = order.delivery;
  return {
    cartons: tiles.map((line) => ({
      sku: line.tileCharge!.sku,
      quantity: line.quantity,
      charge: line.tileCharge!,
      measured: line.parts.every(
        (part) => part.lineId.startsWith('floor-') || part.lineId.startsWith('wall-')
      ),
    })),
    packs: tiles.reduce((sum, l) => sum + l.quantity, 0),
    tiles: order.subtotal - pack.cost,
    subtotal: order.subtotal,
    fee,
    total: fee.tileKit && fee.grosze != null ? order.subtotal + fee.grosze : undefined,
  };
}

/** Break-even freight for an independently ordered glue pack in another store.
 * A missing courier price must never be treated as a free shipment. */
export function compareKitGlue(
  offer: ReturnType<typeof previewTileKit>,
  pack: PackSet,
  choices: readonly PackSet[],
  room: RoomDesign,
  now = Date.now()
) {
  const tilesFee = offer?.fee.tileKit?.separate?.tiles;
  const total = offer?.total;
  if (!offer || total == null || tilesFee == null || pack.cost + offer.tiles !== offer.subtotal) return [];
  const deliveredTiles = offer.tiles + tilesFee;
  return choices.flatMap((other) => {
    if (
      other.store === pack.store ||
      other.demand !== pack.demand ||
      other.capacity < pack.demand ||
      !other.choices.length ||
      other.cost <= 0 ||
      other.choices.some(
        ({ offer: o }) =>
          o.family !== 'adhesive' ||
          o.manual ||
          !cabinetCurrent(o, now) ||
          room.ownedItemIds?.includes(o.id) ||
          room.ownedItemIds?.includes(o.goodId)
      )
    )
      return [];
    const minimum = deliveredTiles + other.cost;
    return [{ other, deliveredTiles, minimum, difference: total - minimum }];
  });
}
