import type { ShoppingItem } from '@/types/domain';
import type { RoomDesign } from '@/types/room-designer';
import { basketOptions, type BasketOption } from './basket-options';
import { smallerBagQuote } from './smaller-bags';
import { barcode } from './local-shop';
import { buildOrders, type OrderSettings, type RoomOrders } from './room-orders';

export type BasketQuote = BasketOption & {
  cart: RoomOrders;
  count: number;
  bags?: ReturnType<typeof smallerBagQuote>;
};
export type BasketHistory = { items: ShoppingItem[]; checked: string[]; prices: Record<string, number> };

// Exact same pending purchases are required for all unpriced, checked or
// edited lines. Dropping one from a comparison would look like a saving.
function fixed(cart: RoomOrders) {
  return JSON.stringify([
    cart.covered,
    cart.changed,
    cart.lines
      .filter((l) => l.entered || l.done || l.amount == null || l.parts.some((p) => p.adjusted))
      .map((l) => JSON.stringify([l.key, l.amount, l.done]))
      .sort(),
  ]);
}
const byItems = (a: BasketQuote, b: BasketQuote) =>
  a.cart.total - b.cart.total || a.count - b.count || a.changes.length - b.changes.length;
const byDelivery = (a: BasketQuote, b: BasketQuote) =>
  a.cart.final! - b.cart.final! || a.count - b.count || a.changes.length - b.changes.length;

export function compareBaskets(d: RoomDesign, settings: OrderSettings, now: number, history?: BasketHistory) {
  function quote(option: BasketOption): BasketQuote {
    const cart = buildOrders([option.design], settings, history?.items, history?.checked, now);
    const count = new Set(cart.orders.filter((o) => o.pending && o.store).map((o) => o.seller || o.store))
      .size;
    return { ...option, cart, count, bags: smallerBagQuote(option.design, cart, settings, now) };
  }
  const base = quote({ key: '', changes: [], design: d });
  if (!base.cart.remaining)
    return { base, products: base, shops: base, delivered: undefined, known: 0, count: 1 };
  const eligible = new Set<string>();
  for (const l of base.cart.lines) {
    const ean = barcode(l.url);
    if (
      ean &&
      !l.done &&
      !l.entered &&
      !l.conflict &&
      l.amount != null &&
      l.parts.length === 1 &&
      !l.parts[0].adjusted
    )
      eligible.add(ean);
  }
  const rest = basketOptions(d, undefined, eligible).slice(1);
  const fingerprint = fixed(base.cart);
  let products = base;
  let shops = base;
  let count = 1;
  let delivered: BasketQuote | undefined = !settings.pickup && base.cart.final != null ? base : undefined;
  let known = delivered ? 1 : 0;
  for (const candidate of rest) {
    const result = quote(candidate);
    if (fixed(result.cart) !== fingerprint) continue;
    const change = result.changes.reduce((a, c) => a + c.proposed - c.current, 0);
    if (result.cart.total - base.cart.total !== change) continue;
    count++;
    if (byItems(result, products) < 0) products = result;
    if (result.count < shops.count || (result.count === shops.count && byItems(result, shops) < 0))
      shops = result;
    if (!settings.pickup && result.cart.final != null) {
      known++;
      if (!delivered || byDelivery(result, delivered) < 0) delivered = result;
    }
  }
  return { base, products, shops, delivered, known, count };
}
