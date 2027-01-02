import type { RoomDesign, WallId } from '@/types/room-designer';
import { getFinishProduct, type FinishProduct } from './finish-catalog';
import { estimateRoomCost } from './room-cost';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { previousPurchase, quoteSelection } from './surface-measure';
import { sampleIds, type SampleTarget } from './samples';
import { isWithdrawn } from './withdrawn-products';

// Unknown prices cancel only when the exact same quantity of the same item
// is missing from each estimate. Never rank an unpriced selection as free.
function materialBudget(room: RoomDesign) {
  const estimate = estimateRoomCost(room);
  const missing = estimate.lines
    .filter((l) => l.category !== 'robocizna' && !l.owned && (l.missing || isWithdrawn(l.url)))
    .map((l) => JSON.stringify([l.editableKey, l.quantity, l.unit, l.url]))
    .sort();
  return {
    cents: Math.round(estimate.materialsTotalPLN * 100),
    missing: missing.length,
    unknown: JSON.stringify(missing),
    lines: estimate.lines,
  };
}
export function compareFinishes(room: RoomDesign, target: SampleTarget, wall: WallId | 'all') {
  const products = sampleIds(room, target).map((id) => getFinishProduct(id)!);
  return previewFinishes(room, target, wall, products);
}

// Substitutes use the same editor commands and the same quantities as saved samples,
// without adding any of the suggested products to the user's comparison.
export function previewFinishes(
  room: RoomDesign,
  target: SampleTarget,
  wall: WallId | 'all',
  products: readonly FinishProduct[]
) {
  const original = materialBudget(room);
  const quotes = quoteSelection(room, target, wall, products, false);
  const editor = createEditorState(room);
  const options = quotes.map((quote) => {
    const product = quote.product;
    // Run the same command as the Apply button, including zone changes, joint packs,
    // user prices and removal of the equivalent loose purchase. This never saves.
    const preview = currentDesign(
      reduceEditor(
        editor,
        target === 'floor'
          ? { type: 'setFloorMaterial', materialId: product.id }
          : { type: 'setWallMaterial', materialId: product.id, wall: wall === 'all' ? undefined : wall }
      )
    );
    const budget = materialBudget(preview);
    const line = budget.lines.find((l) => l.editableKey === product.id);
    const covered = quote.qty.packages > 0 && !!line && line.quantity > 0;
    const priced = covered && !line?.missing && quote.qty.totalPLN != null;
    const delta =
      priced && budget.unknown === original.unknown ? (budget.cents - original.cents) / 100 : undefined;
    return {
      ...quote,
      preview,
      covered,
      priced,
      delta,
      budget,
      line,
      prior: previousPurchase(room, product),
    };
  });
  const comparable =
    options.length >= 2 && options.every((o) => o.priced && o.budget.unknown === options[0].budget.unknown);
  const lowest = comparable ? Math.min(...options.map((o) => o.budget.cents)) : undefined;
  return options.map((option) => ({
    ...option,
    extra: lowest == null ? undefined : (option.budget.cents - lowest) / 100,
  }));
}
