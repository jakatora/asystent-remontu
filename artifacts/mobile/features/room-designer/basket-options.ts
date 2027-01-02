import type { RoomDesign } from '@/types/room-designer';
import { applianceChoices } from './appliance-basket';
import { inStoreOnly, needsStockCheck } from './cartons';
import { FINISH_CATALOG, getFinishProduct, saleUnit, type FinishProduct } from './finish-catalog';
import { alternativePurchase, barcode, comparableOffer } from './local-shop';
import { matchingPack } from './matching-pack';
import { estimateRoomCost, type CostLine } from './room-cost';
import { stores, storeFor } from './store-finishes';
import { productName } from './supplies';
import { families, supplyOffer, supplyOffers, supplySets, type PackSet } from './supply-range';
import { previousPurchase } from './surface-measure';
import { isWithdrawn } from './withdrawn-products';

type Change = {
  room?: string;
  code?: string;
  name: string;
  before: string;
  after: string;
  current: number;
  proposed: number;
};
export type Option = {
  sampled?: boolean;
  key: string;
  changes: Change[];
  apply: (d: RoomDesign) => RoomDesign;
};
export type BasketOption = { sampled?: boolean; key: string; changes: Change[]; design: RoomDesign };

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
          changes: [
            {
              name: productName[family],
              before: packSummary(active),
              after: packSummary(p),
              current: active.cost,
              proposed: p.cost,
            },
          ],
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
        changes: [
          {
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
        ],
        apply: (room) => changeSource(room, p.id, other.id),
      });
    }
    alternatives.push(options);
  }
  return alternatives;
}

// A basket of twenty tools should not require a million variants. For the
// two stores with paired barcodes compare the current list, the cheapest
// single prices, and a single-store list in each direction. Only the exact
// same retail unit is transferable. Never move a product installed in a room.
function looseGoods(d: RoomDesign, lines: readonly CostLine[], eligible?: ReadonlySet<string>) {
  const available = new Map(lines.map((l) => [l.id, l]));
  const swaps = (d.goods ?? []).flatMap((g) => {
    const current = available.get(g.id);
    const code = barcode(g.url);
    if (
      !current ||
      !code ||
      (eligible && !eligible.has(code)) ||
      current.owned ||
      current.missing ||
      current.quantity !== g.quantity ||
      current.unit !== g.unit ||
      current.unitPricePLN !== g.price ||
      !Number.isSafeInteger(g.quantity) ||
      g.quantity < 1 ||
      !g.price ||
      !g.url ||
      !canOrder(g.url) ||
      supplyOffer(g.url) ||
      d.ownedItemIds?.includes(g.id)
    )
      return [];
    const other = alternativePurchase(d, g);
    if (
      !other?.price ||
      other.kind !== g.kind ||
      !other.url ||
      !canOrder(other.url) ||
      barcode(other.url) !== code ||
      supplyOffer(other.url) ||
      d.ownedItemIds?.includes(other.id) ||
      available.has(other.id) ||
      !comparableOffer(other, other.price) ||
      d.items.some(
        (i) =>
          [i.bathTap?.key, i.showerBase?.key, i.fittedSink?.shopKey, i.fittedSink?.tapKey].some(
            (id) => id === g.id || id === other.id
          ) ||
          i.model?.url === g.url ||
          i.model?.url === other.url
      )
    )
      return [];
    const from = storeFor(g.url);
    const to = storeFor(other.url);
    if (!from || !to || ![from, to].every((s) => s === 'bricomarche' || s === 'castorama')) return [];
    const offer = comparableOffer(g, g.price);
    if (!offer || offer.url !== other.url) return [];
    const amount = (unit: string) => g.quantity + ' ' + unit + (offer.content ? ' po ' + offer.content : '');
    const change: Change = {
      name: g.name,
      code,
      before: stores[from] + ' · ' + amount(g.unit),
      after: stores[to] + ' · ' + amount(other.unit),
      current: Math.round(g.price * 100) * g.quantity,
      proposed: Math.round(other.price * 100) * g.quantity,
    };
    return [{ g, other, code, to, change }];
  });
  const result = new Map<string, Option>();
  for (const strategy of ['price', 'castorama', 'bricomarche']) {
    const moved = swaps.filter(({ to, change }) =>
      strategy === 'price' ? change.proposed < change.current : strategy === to
    );
    if (!moved.length) continue;
    const key = 'goods:' + moved.map((x) => x.code).join(',');
    const replace = new Map(moved.map(({ g, other }) => [g.id, other]));
    result.set(key, {
      key,
      changes: moved.map(({ change }) => change),
      apply: (room) => ({ ...room, goods: room.goods!.map((g) => replace.get(g.id) ?? g) }),
    });
  }
  return [...result.values()];
}

export function changeGroups(
  d: RoomDesign,
  lines: readonly CostLine[],
  eligible?: ReadonlySet<string>,
  now = Date.now()
) {
  return [
    ...installation(d, lines),
    ...surfaces(d, lines),
    looseGoods(d, lines, eligible),
    applianceChoices(d, lines, eligible, now, canOrder),
  ].filter((g) => g.length > 0);
}

// A group is one decision. Retain the current packs too, even if they are
// not the cheapest in the shop, since the current order may have a better tariff.
export function basketOptions(
  d: RoomDesign,
  lines = estimateRoomCost(d).lines,
  eligible?: ReadonlySet<string>,
  now = Date.now()
): BasketOption[] {
  let options: BasketOption[] = [{ key: '', changes: [], design: d }];
  for (const group of changeGroups(d, lines, eligible, now)) {
    const next = [...options];
    for (const opt of options)
      for (const item of group) {
        next.push({
          key: opt.key + '|' + item.key,
          changes: [...opt.changes, ...item.changes],
          design: item.apply(opt.design),
          ...(opt.sampled || item.sampled ? { sampled: true } : {}),
        });
      }
    options = next;
  }
  return options;
}

// Only reconstruct substitutions the user saw. The checkout can exclude
// already purchased items, which the immutable design alone cannot identify.
export function basketByKey(d: RoomDesign, key: string) {
  const codes = new Set(
    key
      .split('|')
      .filter((p) => p.startsWith('goods:') || p.startsWith('agd:'))
      .flatMap((p) => p.slice(p.indexOf(':') + 1).split(','))
  );
  return basketOptions(d, undefined, codes).find((o) => o.key === key);
}
