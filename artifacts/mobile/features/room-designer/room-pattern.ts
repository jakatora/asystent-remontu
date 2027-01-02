import type { RoomDesign } from '@/types/room-designer';
import { adhesiveNeed } from './adhesive';
import { groupDelivery, type Destination } from './designer-delivery';
import { filterFinishCatalog, getFinishProduct, type FinishProduct } from './finish-catalog';
import { parseProductLink } from './product-link';
import { createEditorState, currentDesign, reduceEditor, type EditorAction } from './reducer';
import { buildOrders } from './room-orders';
import type { Store } from './store-finishes';
import { supplySets } from './supply-range';
import { patternStore, canSelectKit } from './tile-kit-selection';

type Apply = Extract<EditorAction, { type: 'applyRoomPattern' }>;
export const patternStores: readonly Store[] = ['castorama', 'leroymerlin', 'merkurymarket', 'bricomarche'];

// Use the actual shopping lines after merging floor and walls. The adhesive
// is sized once for the room. A tap or grout in the same store is outside
// this comparison, including for the purpose of free shipping thresholds.
function quote(design: RoomDesign, product: FinishProduct, action: Apply, address?: Destination) {
  const store = patternStore(product);
  if (!store || store !== design.supplyPlans?.adhesive?.shop) return;
  const need = adhesiveNeed(design);
  if (!Number.isFinite(need.kg) || need.kg <= 0) return;
  const pack = supplySets(design, 'adhesive', need.kg).active;
  if (pack.store !== store || pack.choices.some((c) => c.offer.manual)) return;
  const settings = {
    postcode: address?.postcode ?? '',
    area: address?.area,
    pickup: false,
    shareTools: false,
  };
  const basket = buildOrders([design], settings, [], [], address?.now);
  const order = basket.orders.find((o) => o.store === store && !o.seller && !o.verifySeller);
  if (!order) return;
  const tile = order.lines.find((l) => l.url === product.sourceUrl);
  if (
    !tile ||
    tile.unit !== 'opak.' ||
    tile.quantity < 1 ||
    tile.parts.length !== 1 ||
    tile.parts[0].lineId !== 'floor-' + product.id ||
    tile.conflict ||
    tile.entered
  )
    return;
  const lines = [tile];
  for (const { offer, quantity } of pack.choices) {
    const bag = order.lines.find((l) => l.sku === offer.sku && l.url === offer.sourceUrl);
    if (
      !bag ||
      bag.quantity !== quantity ||
      bag.conflict ||
      bag.entered ||
      bag.parts.length !== 1 ||
      bag.amount !== quantity * Math.round(offer.value * 100)
    )
      return;
    lines.push(bag);
  }
  const manual = design.priceOverrides?.[product.id];
  const tiles = tile.amount;
  const subtotal = tiles == null ? undefined : tiles + pack.cost;
  const fee =
    address && subtotal != null && manual == null
      ? groupDelivery(store, subtotal, false, settings, lines, address.now)
      : undefined;
  const total = fee?.grosze == null || subtotal == null ? undefined : subtotal + fee.grosze;
  return {
    product,
    store,
    manual,
    tiles,
    pack,
    subtotal,
    fee,
    total,
    action,
    packages: tile.quantity,
    kg: need.kg,
    estimated: need.parts.some((p) => p.fallback),
  };
}
export type RoomPattern = NonNullable<ReturnType<typeof quote>>;

export function currentPattern(design: RoomDesign, address?: Destination) {
  const id = design.floorMaterialId;
  if (
    !id ||
    design.roomType !== 'lazienka' ||
    id !== design.wallMaterialId ||
    Object.keys(design.wallOverrides ?? {}).length ||
    Object.keys(design.wallMaterialOverrides ?? {}).length ||
    !canSelectKit(design)
  )
    return;
  const p = getFinishProduct(id);
  return p
    ? quote(design, p, { type: 'applyRoomPattern', base: design, materialId: id }, address)
    : undefined;
}

export function previewPattern(
  base: RoomDesign,
  product: FinishProduct,
  address?: Destination,
  pricePLN?: number
) {
  if (getFinishProduct(product.id) !== product) return;
  const action: Apply = { type: 'applyRoomPattern', base, materialId: product.id, pricePLN };
  const state = createEditorState(base);
  const next = reduceEditor(state, action);
  if (next !== state) return quote(currentDesign(next), product, action, address);
}

export function* patternSearch(room: RoomDesign, query: string, address?: Destination) {
  if (room.roomType !== 'lazienka' || !canSelectKit(room)) return;
  const q = query.trim();
  const number = /^\d{4,14}$/.test(q);
  const cards = filterFinishCatalog({ roomType: 'lazienka', appliesTo: 'floor', query: number ? '' : q });
  for (const p of cards) {
    if (number && ![p.tileEan, p.packEan, p.tileArticle, parseProductLink(p.sourceUrl)?.sku].includes(q))
      continue;
    if (patternStore(p)) yield previewPattern(room, p, address);
  }
}

// Missing prices always sort last. Never use a starting courier fee or a
// guessed zero to decide which store is cheapest.
export function comparePatterns(rows: readonly RoomPattern[], store?: Store) {
  const options = rows.filter((p) => !store || p.store === store);
  const goods = [...options].sort((a, b) => (a.subtotal ?? Infinity) - (b.subtotal ?? Infinity));
  const listing = [...goods].sort((a, b) => (a.total ?? Infinity) - (b.total ?? Infinity));
  const complete = listing.filter((p) => p.total != null).length;
  const priced = goods.filter((p) => p.subtotal != null).length;
  const lowest = listing[0]?.total;
  const contender =
    lowest == null
      ? undefined
      : goods.find((p) => p.total == null && p.subtotal != null && p.subtotal < lowest);
  return {
    listing,
    priced,
    complete,
    lowest,
    cheapest: goods[0]?.subtotal == null ? undefined : goods[0],
    contender,
  };
}

export function enteredCartonPrice(text: string) {
  const trimmed = text.trim();
  if (!/^\d{1,6}(?:[.,]\d{1,2})?$/.test(trimmed)) return;
  const n = Number(trimmed.replace(',', '.'));
  return n > 0 ? n : undefined;
}

// A user's limit is a planning aid. It is never a courier rate or a new price.
// Round DOWN when dividing a budget into equal carton prices, in whole grosze.
export function patternBudget(
  p: Pick<RoomPattern, 'pack' | 'packages' | 'subtotal' | 'total'>,
  limit: number
) {
  if (!Number.isSafeInteger(limit) || limit <= 0 || !Number.isSafeInteger(p.packages) || p.packages < 1)
    return;
  if (p.total != null) {
    const value = limit - p.total;
    return value >= 0 ? { kind: 'delivered' as const, value } : { kind: 'over' as const, value: -value };
  }
  if (p.subtotal == null) {
    const value = Math.floor((limit - p.pack.cost) / p.packages);
    return value > 0 ? { kind: 'carton' as const, value } : { kind: 'insufficient' as const, value: 0 };
  }
  const value = limit - p.subtotal;
  return value >= 0 ? { kind: 'freight' as const, value } : { kind: 'products' as const, value: -value };
}

export function budgetSummary(rows: readonly RoomPattern[], limit: number) {
  const confirmed: RoomPattern[] = [];
  const verify: RoomPattern[] = [];
  let over = 0;
  for (const row of rows) {
    const budget = patternBudget(row, limit);
    if (!budget) continue;
    if (budget.kind === 'delivered') confirmed.push(row);
    else if (budget.kind === 'freight' || budget.kind === 'carton') verify.push(row);
    else over++;
  }
  return { confirmed, verify, over };
}
