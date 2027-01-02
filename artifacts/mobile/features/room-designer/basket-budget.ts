import type { RoomOrders } from './room-orders';

// A spending limit is local to the comparison. All calculations, including the
// last PLN 0.01 and delivery, use the same integer amounts as the order list.
export function spendingLimit(text?: string) {
  const raw = text?.trim();
  if (!raw || !/^(?:\d{1,8}|\d{1,3}(?:[ \u00a0\u202f]\d{3}){1,2})(?:[,.]\d{1,2})?$/.test(raw)) return;
  const [pln, fraction = ''] = raw.replace(/\s/g, '').split(/[,.]/);
  const cents = Number(pln) * 100 + Number(fraction.padEnd(2, '0'));
  return cents > 0 && cents < 1e10 ? cents : undefined;
}

export type BudgetMode = 'products' | 'delivery' | 'destination';
export function basketBudget(cart: RoomOrders, limit: number, mode: BudgetMode) {
  if (!Number.isSafeInteger(limit) || limit <= 0 || !cart.remaining || cart.orders.some((o) => o.withdrawn))
    return;
  const fees = mode === 'delivery' ? cart.shipping : 0;
  const known = cart.total + fees;
  if (!Number.isSafeInteger(known) || known < 0) return;
  const left = limit - known;
  const missing = cart.missing;
  const unknown = mode === 'delivery' ? cart.unknown : 0;
  const needsAddress = mode === 'destination';
  // A product-only comparison can be complete even when pickup is unavailable.
  // A missing destination or a single unconfirmed fee can never mean "in budget".
  const complete =
    missing === 0 && (mode === 'products' || (mode === 'delivery' && cart.final != null && !unknown));
  return {
    known,
    fees,
    left,
    missing,
    unknown,
    needsAddress,
    complete,
    status: left < 0 ? ('over' as const) : complete ? ('fits' as const) : ('partial' as const),
  };
}
