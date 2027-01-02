import type { RoomDesign } from '@/types/room-designer';
import { inStoreOnly, needsStockCheck } from './cartons';
import { FINISH_CATALOG, getFinishProduct, saleUnit, type FinishProduct } from './finish-catalog';
import { matchingPack } from './matching-pack';
import { estimateRoomCost, type CostLine } from './room-cost';
import { stores, storeFor } from './store-finishes';
import { productName } from './supplies';
import { families, supplyOffer, supplyOffers, supplySets, type PackSet } from './supply-range';
import { previousPurchase } from './surface-measure';
import { isWithdrawn } from './withdrawn-products';

type Change = { name: string; before: string; after: string; current: number; proposed: number };
type Option = { key: string; change: Change; apply: (d: RoomDesign) => RoomDesign };
export type BasketOption = { key: string; changes: Change[]; design: RoomDesign };

const packKey = (p: PackSet) =>
  p.choices
    .map(({ quantity, offer }) => offer.id + '=' + quantity)
    .sort()
    .join(';');
const packSummary = (p: PackSet) =>
  stores[p.store] +
  ' · ' +
  p.choices
    .map(
      ({ quantity, offer }) =>
        quantity + ' × ' + (offer.family === 'silicone' ? '280 ml' : offer.size + ' kg')
    )
    .join(' + ');

function installation(d: RoomDesign, lines: readonly CostLine[]) {
  return families.map((family) => {
    const line = lines.find((l) => l.supply?.family === family);
    const demand = line?.supply?.demand;
    // Never replace a manually priced pack, a separate quantity or existing stock.
    if (
      !demand ||
      line?.owned ||
      line?.supply?.owned ||
      d.goods?.some((g) => supplyOffer(g.url)?.family === family) ||
      supplyOffers(d, family).some((o) => o.manual || d.ownedItemIds?.includes(o.id))
    )
      return [];
    const { choices, active } = supplySets(d, family, demand);
    return choices
      .filter((p) => packKey(p) !== packKey(active) && p.choices.every((c) => canOrder(c.offer.sourceUrl)))
      .map(
        (p): Option => ({
          key: family + ':' + p.store,
          change: {
            name: productName[family],
            before: packSummary(active),
            after: packSummary(p),
            current: active.cost,
            proposed: p.cost,
          },
          apply: (room) => ({
            ...room,
            supplyPlans: { ...room.supplyPlans, [family]: { ...room.supplyPlans?.[family], shop: p.store } },
          }),
        })
      );
  });
}
function canOrder(url: string) {
  return !isWithdrawn(url) && !needsStockCheck(url) && !inStoreOnly(url);
}

const priced = FINISH_CATALOG.filter(
  (p) => p.packEan && !p.otherEan && p.priceKind !== 'sprawdz' && (p.packagePricePLN ?? 0) > 0
);
function interchangeable(d: RoomDesign, p: FinishProduct) {
  return (
    priced.includes(p) &&
    !(d.roomType === 'lazienka' && p.dryOnly) &&
    canOrder(p.sourceUrl) &&
    d.priceOverrides?.[p.id] == null &&
    !previousPurchase(d, p)
  );
}

// Change just the shop of an identical package. Keep accents, wall zones,
// manual colours, orientations and all other aspects of the design intact.
function changeSource(d: RoomDesign, from: string, to: string): RoomDesign {
  const change = (id?: string) => (id === from ? to : id);
  const wallMaterialOverrides = d.wallMaterialOverrides && { ...d.wallMaterialOverrides };
  const wallTileZones = d.wallTileZones && { ...d.wallTileZones };
  for (const side of ['north', 'south', 'east', 'west'] as const) {
    if (wallMaterialOverrides?.[side] === from) wallMaterialOverrides[side] = to;
    const zone = wallTileZones?.[side];
    if (wallTileZones && zone?.paintId === from) wallTileZones[side] = { ...zone, paintId: to };
  }
  return {
    ...d,
    floorMaterialId: change(d.floorMaterialId),
    wallMaterialId: change(d.wallMaterialId),
    ceilingPaintId: change(d.ceilingPaintId),
    wallMaterialOverrides,
    wallTileZones,
  };
}

function surfaces(d: RoomDesign, lines: readonly CostLine[]) {
  const alternatives: Option[][] = [];
  for (const line of lines) {
    const p = getFinishProduct(line.editableKey);
    if (!p?.packEan || !line.quantity || line.owned || line.missing || !interchangeable(d, p)) continue;
    const options: Option[] = [];
    for (const other of priced) {
      if (
        !matchingPack(p, other) ||
        !interchangeable(d, other) ||
        p.color !== other.color ||
        !!p.ceiling !== !!other.ceiling ||
        p.floorFinish !== other.floorFinish ||
        p.wallFinish !== other.wallFinish ||
        // If both stores are already used for one EAN keep the user's split.
        lines.some((l) => l.editableKey === other.id)
      )
        continue;
      const amount = line.quantity + ' ' + saleUnit(p);
      options.push({
        key: p.id + '>' + other.id,
        change: {
          name:
            p.namePl +
            (p.priceKind === 'orientacyjna' || other.priceKind === 'orientacyjna'
              ? ' · cena orientacyjna'
              : ''),
          before: stores[storeFor(p.sourceUrl)!] + ' · ' + amount,
          after: stores[storeFor(other.sourceUrl)!] + ' · ' + amount,
          current: Math.round(line.totalPLN * 100),
          proposed: Math.round(other.packagePricePLN! * 100) * line.quantity,
        },
        apply: (room) => changeSource(room, p.id, other.id),
      });
    }
    alternatives.push(options);
  }
  return alternatives;
}

export function changeGroups(d: RoomDesign, lines: readonly CostLine[]) {
  return [...installation(d, lines), ...surfaces(d, lines)].filter((g) => g.length > 0);
}

// A group is one decision. Retain the current packs too, even if they are
// not the cheapest in the shop, since the current order may have a better tariff.
export function basketOptions(d: RoomDesign, lines = estimateRoomCost(d).lines): BasketOption[] {
  let options: BasketOption[] = [{ key: '', changes: [], design: d }];
  for (const group of changeGroups(d, lines)) {
    const next = [...options];
    for (const opt of options)
      for (const item of group) {
        next.push({
          key: opt.key + '|' + item.key,
          changes: [...opt.changes, item.change],
          design: item.apply(opt.design),
        });
      }
    options = next;
  }
  return options;
}
