import type { ShoppingItem } from '@/types/domain';
import type { RoomDesign } from '@/types/room-designer';
import { basketOptions, type BasketOption } from './basket-options';
import { changedOrders, type DeliveryChange } from './changed-orders';
import { smallerBagQuote } from './smaller-bags';
import { barcode } from './local-shop';
import { supplyOffer } from './supply-range';
import type { CostLine } from './room-cost';
import { stores } from './store-finishes';
import { buildOrders, pickRooms, type OrderSettings, type RoomOrders } from './room-orders';

export type BasketQuote = BasketOption & {
  cart: RoomOrders;
  count: number;
  bags?: ReturnType<typeof smallerBagQuote>;
  deliveryChange?: DeliveryChange;
};
export type BasketHistory = { items: ShoppingItem[]; checked: string[]; prices: Record<string, number> };

// Exact same pending purchases are required for all unpriced, checked or
// edited lines. Dropping one from a comparison would look like a saving.
function protectedLine(l: RoomOrders['lines'][number]) {
  return l.entered || l.done || l.conflict || l.amount == null || l.parts.some((p) => p.adjusted);
}
function fixed(cart: RoomOrders) {
  return JSON.stringify([
    cart.covered,
    cart.changed,
    cart.lines
      .filter(protectedLine)
      .map((l) => JSON.stringify([l.key, l.amount, l.done, l.entered, l.conflict]))
      .sort(),
  ]);
}
const byItems = (a: BasketQuote, b: BasketQuote) =>
  a.cart.total - b.cart.total || a.count - b.count || a.changes.length - b.changes.length;
const byDelivery = (a: BasketQuote, b: BasketQuote) =>
  a.cart.final! - b.cart.final! || a.count - b.count || a.changes.length - b.changes.length;

const changeTotal = (option: BasketOption) => option.changes.reduce((a, c) => a + c.proposed - c.current, 0);

// Traverse the full product when small. For a large renovation also try the lowest
// individual prices in every room and coordinated switches to the same seller.
// Always identify this as a limited comparison. Never allocate the Cartesian product.
function* combinations(groups: BasketOption[][], limited: boolean) {
  const keys = new Set<string>();
  const accept = (choice: BasketOption[]) => {
    const key = JSON.stringify(choice.map((o) => o.key));
    if (keys.has(key) || !choice.some((o) => o.key)) return false;
    keys.add(key);
    return true;
  };
  if (limited) {
    const ranked = groups.map((g) =>
      [...g].sort((a, b) => changeTotal(a) - changeTotal(b) || a.changes.length - b.changes.length)
    );
    const cheapest = ranked.map((g) => g[0]);
    if (accept(cheapest)) yield cheapest;
    for (const shop of Object.values(stores)) {
      const inShop = ranked.map(
        (g, i) =>
          g.find((o) => o.changes.length && o.changes.every((c) => c.after.startsWith(shop + ' ·'))) ??
          groups[i][0]
      );
      if (accept(inShop)) yield inShop;
    }
    for (let rank = 0; rank < Math.max(...groups.map((g) => g.length)); rank++) {
      for (let i = 0; i < groups.length; i++) {
        const option = ranked[i][rank];
        if (!option) continue;
        for (const initial of [cheapest, groups.map((g) => g[0])]) {
          const changed = initial.slice();
          changed[i] = option;
          if (accept(changed)) yield changed;
        }
      }
    }
  }
  const pos = groups.map(() => 0);
  while (true) {
    const choice = groups.map((g, i) => g[pos[i]]);
    if (!limited ? choice.some((o) => o.key) : accept(choice)) yield choice;
    let i = 0;
    while (i < groups.length && ++pos[i] >= groups[i].length) pos[i++] = 0;
    if (i === groups.length) break;
  }
}

export function* compareRoomOrders(
  design: RoomDesign,
  others: readonly RoomDesign[],
  settings: OrderSettings,
  now: number,
  history?: BasketHistory
) {
  // The open editor wins over its last autosave and any alternative design.
  const source = [design, ...others];
  const rooms = pickRooms(source, [...others.map((d) => d.id), design.id]);
  const multi = rooms.length > 1;
  const estimates = new WeakMap<RoomDesign, readonly CostLine[]>();
  function quote(choices: BasketOption[]): BasketQuote {
    const cart = buildOrders(
      choices.map((o) => o.design),
      settings,
      history?.items,
      history?.checked,
      now,
      estimates
    );
    const count = new Set(
      cart.orders.filter((o) => o.pending && o.store).map((o) => JSON.stringify([o.store, o.seller]))
    ).size;
    const active = choices.find((o) => o.design.id === design.id)!;
    if (!multi) return { ...active, cart, count, bags: smallerBagQuote(active.design, cart, settings, now) };
    return {
      design: active.design,
      key: choices.some((o) => o.key) ? JSON.stringify(choices.map((o) => o.key)) : '',
      changes: choices.flatMap((o) => o.changes.map((c) => ({ ...c, room: o.design.name }))),
      cart,
      count,
    };
  }
  const base = quote(rooms.map((d) => ({ key: '', changes: [], design: d })));
  if (!base.cart.remaining)
    return {
      base,
      products: base,
      shops: base,
      delivered: undefined,
      partial: undefined,
      known: 0,
      count: 1,
      limited: false,
    };
  const groups: BasketOption[][] = [];
  for (const d of rooms) {
    const eligible = new Set<string>();
    // A checked pack locks the whole formulation, including pooled sizes.
    // Avoid spending the search budget on changes the final check will reject.
    const locked = new Set<string>();
    for (const l of base.cart.lines) {
      if (!l.parts.some((p) => p.roomId === d.id)) continue;
      if (protectedLine(l)) {
        const family = supplyOffer(l.url)?.family;
        if (family) locked.add(family);
        continue;
      }
      const ean = barcode(l.url);
      if (ean) eligible.add(ean);
    }
    const lines = estimates.get(d);
    const available = locked.size
      ? lines?.filter((l) => !l.supply?.family || !locked.has(l.supply.family))
      : lines;
    groups.push(basketOptions(d, available, eligible, now));
    yield;
  }
  const fingerprint = fixed(base.cart);
  const limit = multi ? Math.max(24, Math.floor(3072 / rooms.length)) : Infinity;
  const limited = groups.reduce((n, g) => n * g.length, 1) > limit;
  let products = base,
    shops = base,
    count = 1,
    tried = 1;
  let delivered: BasketQuote | undefined = !settings.pickup && base.cart.final != null ? base : undefined;
  const changes = changedOrders(base.cart, settings, now);
  let exact: BasketQuote | undefined;
  let conditional: BasketQuote | undefined;
  let known = delivered ? 1 : 0;
  for (const candidate of combinations(groups, limited)) {
    if (tried++ >= limit) break;
    yield;
    const result = quote(candidate);
    if (fixed(result.cart) !== fingerprint) continue;
    // The projected cost difference per room must reconcile to the shared
    // order after accounting for pooled packs and shared tools. A changed
    // check mark or an unknown price must never appear as a saving.
    const expected = changeTotal(result) + base.cart.saving - result.cart.saving;
    if (result.cart.total - base.cart.total !== expected) continue;
    count++;
    const change = changes?.(result.cart);
    if (change) {
      result.deliveryChange = change;
      // Preserve the actual delivered ranking. When a different order prevents
      // any complete quote, also keep a useful switch the product sort can miss.
      if (!change.after.pending.length) {
        if (!change.before.pending.length) {
          if (change.difference > 0 && (!exact || change.difference > exact.deliveryChange!.difference))
            exact = result;
        } else if (change.difference > 0 || (change.example?.difference ?? 0) > 0) {
          if (!conditional || change.difference > conditional.deliveryChange!.difference)
            conditional = result;
        }
      }
    }
    if (byItems(result, products) < 0) products = result;
    if (result.count < shops.count || (result.count === shops.count && byItems(result, shops) < 0))
      shops = result;
    if (!settings.pickup && result.cart.final != null) {
      known++;
      if (!delivered || byDelivery(result, delivered) < 0) delivered = result;
    }
  }
  const sampled = groups.some((group) => group.some((option) => option.sampled));
  const partial = delivered ? undefined : (exact ?? conditional);
  return { base, products, shops, delivered, partial, known, count, limited: limited || sampled };
}

export function compareBaskets(
  d: RoomDesign,
  settings: OrderSettings,
  now: number,
  history?: BasketHistory,
  others: readonly RoomDesign[] = []
) {
  const search = compareRoomOrders(d, others, settings, now, history);
  let result = search.next();
  while (!result.done) result = search.next();
  return result.value;
}
