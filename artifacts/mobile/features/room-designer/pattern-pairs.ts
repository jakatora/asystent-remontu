import type { RoomDesign } from '@/types/room-designer';
import { adhesiveFor, withAdhesiveReserve } from './adhesive';
import { groupDelivery, type Destination } from './designer-delivery';
import { quantityForFinish, type FinishProduct } from './finish-catalog';
import { computeRoomAreas } from './geometry';
import { parseProductLink } from './product-link';
import { patternCards, patternStores, previewPattern, type RoomPattern } from './room-pattern';
import type { Store } from './store-finishes';
import { bestPacks, packOffers, type PackOffer } from './supply-range';
import { surfaceArea } from './surface-measure';
import { canSelectKit, selectablePatternStore } from './tile-kit-selection';

export type PairRequest = {
  floor: string;
  wall: string;
  skipped?: ReadonlySet<string>;
  prices?: Readonly<Record<string, number | undefined>>;
};
export type PairResult = {
  store: Store;
  count: number;
  priced: number;
  delivered: number;
  estimated: number;
  goods?: RoomPattern;
  confirmed?: RoomPattern;
  projected?: RoomPattern;
  example?: RoomPattern;
  mismatch: boolean;
};

function measure(room: RoomDesign, p: FinishProduct, area: number, floor: boolean, price?: number) {
  const given = price ?? room.priceOverrides?.[p.id];
  const qty = quantityForFinish(p, area, given);
  const kg = area * (room.supplyPlans?.adhesive?.kgPerM2 ?? adhesiveFor(p, floor).kg);
  return {
    product: p,
    price,
    manual: given != null,
    kg,
    sku: parseProductLink(p.sourceUrl)!.sku,
    url: p.sourceUrl,
    quantity: qty.packages,
    unit: 'opak.',
    tileCharge: qty.tileCharge,
    amount:
      qty.tileCharge?.amount ??
      (qty.unitPricePLN == null ? undefined : Math.round(qty.unitPricePLN * 100) * qty.packages),
  };
}
type Surface = ReturnType<typeof measure>;

function bags(offers: PackOffer[], kg: number) {
  const set = bestPacks(offers, kg);
  return {
    cost: set.cost,
    items: set.choices.map(({ offer, quantity }) => ({
      sku: offer.sku,
      url: offer.sourceUrl,
      unit: offer.unit,
      quantity,
      amount: quantity * Math.round(offer.value * 100),
      catalogBag: true,
    })),
  };
}

type Match = {
  floor: Surface;
  wall: Surface;
  subtotal?: number;
  total?: number;
  high?: number;
  low?: number;
};

function* forStore(
  room: RoomDesign,
  store: Store,
  floors: Surface[],
  walls: Surface[],
  address?: Destination
): Generator<PairResult | undefined> {
  const result: PairResult = {
    store,
    count: 0,
    priced: 0,
    delivered: 0,
    estimated: 0,
    mismatch: false,
  };
  const offers = packOffers.filter((p) => p.family === 'adhesive' && p.store === store);
  const kits = new Map<number, ReturnType<typeof bags>>();
  let goods: Match | undefined,
    confirmed: Match | undefined,
    projected: Match | undefined,
    example: Match | undefined;
  // The two products have different IDs. Measure each surface once, but combine
  // adhesive demand before rounding to bags. No isolated rate can stand in for
  // a quote on the full contents, even if an individual tile has free delivery.
  for (const floor of floors) {
    for (const wall of walls) {
      if (floor.product.id === wall.product.id || floor.sku === wall.sku) continue;
      if (++result.count % 32 === 0) yield;
      if (floor.amount == null || wall.amount == null) {
        if (
          !example ||
          ((floor.amount ?? wall.amount) != null && (example.floor.amount ?? example.wall.amount) == null)
        )
          example = { floor, wall };
        continue;
      }
      result.priced++;
      const kg = withAdhesiveReserve(floor.kg + wall.kg);
      let kit = kits.get(kg);
      if (!kit) {
        kit = bags(offers, kg);
        kits.set(kg, kit);
      }
      const subtotal = floor.amount + wall.amount + kit.cost;
      const charge =
        address && !floor.manual && !wall.manual
          ? groupDelivery(store, subtotal, false, address, [floor, wall, ...kit.items], address.now)
          : undefined;
      const total = charge?.grosze == null ? undefined : subtotal + charge.grosze;
      const rate = charge?.cast?.rate;
      const high = rate?.highTotal,
        low = rate?.lowTotal;
      if (total != null) result.delivered++;
      if (high != null) result.estimated++;
      const cheaper = !goods || subtotal < goods.subtotal!;
      const cheaperDelivery =
        total != null &&
        (!confirmed ||
          total < confirmed.total! ||
          (total === confirmed.total && subtotal < confirmed.subtotal!));
      const cheaperScenario =
        high != null &&
        (!projected || high < projected.high! || (high === projected.high && low! < projected.low!));
      if (cheaper || cheaperDelivery || cheaperScenario) {
        const match = { floor, wall, subtotal, total, high, low };
        if (cheaper) goods = match;
        if (cheaperDelivery) confirmed = match;
        if (cheaperScenario) projected = match;
      }
    }
  }
  if (!result.count) return;
  // Only present a winner after replaying the normal editor action and building
  // the actual shopping lines. Never present stale or divergent amounts.
  const verified = new Map<Match, RoomPattern>();
  function replay(match?: Match) {
    if (!match) return;
    if (verified.has(match)) return verified.get(match);
    const { floor, wall } = match;
    const row = previewPattern(room, wall.product, address, wall.price, {
      materialId: floor.product.id,
      pricePLN: floor.price,
    });
    if (
      !row ||
      row.fixed?.packages !== floor.quantity ||
      row.fixed.cost !== floor.amount ||
      row.packages !== wall.quantity ||
      row.tiles !== wall.amount ||
      row.subtotal !== match.subtotal ||
      row.total !== match.total ||
      row.fee?.cast?.rate?.highTotal !== match.high ||
      row.fee?.cast?.rate?.lowTotal !== match.low
    ) {
      result.mismatch = true;
      return;
    }
    verified.set(match, row);
    return row;
  }
  result.goods = replay(goods);
  result.confirmed = replay(confirmed);
  result.projected = replay(projected);
  if (!goods) result.example = replay(example);
  yield result;
}

export function* searchPatternPairs(room: RoomDesign, request: PairRequest, address?: Destination) {
  if (room.roomType !== 'lazienka' || !canSelectKit(room)) return;
  const wallArea = surfaceArea(room, 'all', true);
  const floorArea = computeRoomAreas(room).floorM2;
  if (!(wallArea > 0 && floorArea > 0)) return;
  const byStore = new Map(
    patternStores.map((store) => [store, { floor: [] as Surface[], wall: [] as Surface[] }])
  );
  for (const target of ['floor', 'wall'] as const) {
    const floor = target === 'floor';
    for (const p of patternCards(request[target], target)) {
      if (request.skipped?.has(p.id)) continue;
      const price = request.prices?.[p.id];
      const store = selectablePatternStore(room, p.id, price, target);
      if (store)
        byStore.get(store)![target].push(measure(room, p, floor ? floorArea : wallArea, floor, price));
      yield;
    }
  }
  for (const [store, sides] of byStore) {
    if (sides.floor.length && sides.wall.length)
      yield* forStore(room, store, sides.floor, sides.wall, address);
  }
}
