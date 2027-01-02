import type { RoomDesign } from '@/types/room-designer';
import type { Destination } from './designer-delivery';
import { compareAdditions, type HandleComparison, type priorRoomOrders } from './handle-comparison';
import { canReplaceTop, selectedTops, type topChoices } from './worktops';
import { worktopById } from './worktop-index';

// Compare against the actual saved quantity and price, even after a room change.
// Both options include the same other goods. For a change of store, subtract
// both increments from the same baseline without a top (including the old fee).
export function compareWorktops(
  design: RoomDesign,
  options: ReturnType<typeof topChoices>,
  destination?: Destination,
  orders?: ReturnType<typeof priorRoomOrders>
) {
  const list = compareAdditions(options, destination, orders);
  const saved = selectedTops(design);
  const current = saved[0];
  const replace = !!current && canReplaceTop(design, saved);
  const c = replace ? worktopById(current.id) : undefined;
  const unit = replace ? (design.priceOverrides?.[current.id] ?? current.price) : undefined;
  const total =
    unit != null && unit > 0 && Number.isFinite(unit) ? Math.round(unit * 100) * current.quantity : undefined;
  const prior =
    c && total != null && destination
      ? compareAdditions([{ c, add: current.quantity, total, spare: 0 }], destination, orders)[0].quote
      : undefined;
  function difference(newStore: string, amount: number, quote?: HandleComparison) {
    if (total == null || !c) return;
    if (!destination) return amount - total;
    if (!prior || !quote) return;
    if (c.store === newStore && quote.delivered != null && prior.delivered != null)
      return quote.delivered - prior.delivered;
    if (prior.change != null && quote.change != null) return quote.change - prior.change;
  }
  const choices = list.map((item) => ({
    ...item,
    difference: difference(item.c.store, item.total, item.quote),
  }));
  // With the original invoice available, two complete totals in one store
  // are comparable even if shipping on the cabinets alone was unavailable.
  if (replace && destination)
    choices.sort((a, b) => (a.difference ?? Infinity) - (b.difference ?? Infinity) || 0);
  return choices;
}
