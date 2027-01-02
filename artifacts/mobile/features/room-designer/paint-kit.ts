import { whiteTarget, whiteChoices, paintSurface, type WhiteCan } from './white-kit';
import { PAINT_CARDS, type PaintCard } from '@/data/designer-paint-tools';
import type { RoomDesign, RoomGood } from '@/types/room-designer';
import { spendingLimit } from './basket-budget';
import { groupDelivery, type Destination } from './designer-delivery';
import { isWithdrawn } from './withdrawn-products';
import { outlineBounds, roomOutline, roomPerimeterM, shapedWallLength } from './room-shape';
import { stores, type Store } from './store-finishes';

export type PaintScope = {
  white?: boolean;
  primer: boolean;
  ceilingOnly: boolean;
  tools: boolean;
  sheets: boolean;
  tape: boolean;
};
export const wholeRoom: PaintScope = {
  primer: false,
  ceilingOnly: false,
  tools: true,
  sheets: true,
  tape: true,
};
type PaintPrices = Record<string, string>;
type Stock = { primer: boolean; roller: boolean; brush: boolean; tape: number; sheets: number };
const id = (p: PaintCard) => 'store:' + p.store + ':' + p.sku;
const cents = (n: number) => Math.round(n * 100);
const cm = (n: number) => Math.round(n * 100);
const byId = new Map(PAINT_CARDS.map((p) => [id(p), p]));
export const isPaintItem = (key: string) => byId.has(key);
const lines = (d: RoomDesign) => new Map(d.goods?.map((g) => [g.id, g]));
function credit(have: Stock, p: PaintCard, n: number) {
  have.roller ||= !!p.roller;
  have.primer ||= !!p.primer;
  have.brush ||= !!p.brush;
  have.sheets += (p.sheets ?? 0) * n;
  have.tape += (p.tape ?? 0) * n;
}
function stock(d: RoomDesign) {
  const have: Stock = { primer: false, roller: false, brush: false, tape: 0, sheets: 0 };
  const known = lines(d);
  for (const key of new Set([...known.keys(), ...(d.ownedItemIds ?? [])])) {
    const c = byId.get(key);
    const good = known.get(key);
    if (!c) {
      if (key === 'store:leroymerlin:82798174' || key === 'store:leroymerlin:82798186') have.brush = true;
      continue;
    }
    if (good && (good.unit !== c.unit || good.url !== c.sourceUrl)) continue;
    credit(have, c, good?.quantity ?? 1);
  }
  return have;
}

// Price a simple grid of uncut sheets in both orientations. Reserve 10 cm
// at each join. Bounding the outline is conservative for corners and bays.
function sheetGrid(w: number, h: number) {
  const count = (span: number, side: number) => Math.max(1, Math.ceil((span - 10) / (side - 10)));
  const grid = (x: number, y: number) => {
    const nx = count(w, x),
      ny = count(h, y);
    return { nx, ny, count: nx * ny, x, y };
  };
  const a = grid(500, 400),
    b = grid(400, 500);
  return a.count <= b.count ? a : b;
}

export function paintMeasure(d: RoomDesign, scope: PaintScope = wholeRoom) {
  const box = outlineBounds(roomOutline(d));
  const grid = sheetGrid(cm(box.maxX - box.minX), cm(box.maxY - box.minY));
  const perimeter = cm(roomPerimeterM(d));
  // One run at the ceiling and one across the entire floor edge including
  // thresholds. A frame flush with the floor needs no second bottom strip.
  let frames = 0;
  if (!scope.ceilingOnly)
    for (const o of d.openings) {
      const w = cm(Math.min(o.offsetM + o.widthM, shapedWallLength(d, o.wall)) - Math.max(0, o.offsetM));
      const h = cm(Math.min(o.sillM + o.heightM, d.heightM) - Math.max(0, o.sillM));
      if (w > 0 && h > 0)
        frames += 2 * h + (o.sillM > 0 ? w : 0) + (cm(o.sillM + o.heightM) < cm(d.heightM) ? w : 0);
    }
  const tapeCm = Math.ceil((((scope.ceilingOnly ? perimeter : perimeter * 2) + frames) * 110) / 100);
  const target: Stock = {
    primer: scope.primer,
    roller: scope.tools,
    brush: scope.tools,
    tape: scope.tape ? tapeCm / 100 : 0,
    sheets: scope.sheets ? grid.count : 0,
  };
  const have = stock(d);
  const need: Stock = {
    primer: target.primer && !have.primer,
    roller: target.roller && !have.roller,
    brush: target.brush && !have.brush,
    tape: Math.max(0, cm(target.tape) - cm(have.tape)) / 100,
    sheets: Math.max(0, target.sheets - have.sheets),
  };
  return { grid, tapeCm, perimeter: perimeter / 100, frames: frames / 100, target, have, need };
}

type Line = { card: PaintCard; good: RoomGood; amount?: number; manual?: number };
export function paintInput(text?: string) {
  const value = spendingLimit(text);
  return value && value <= 9999999 ? value : undefined;
}
function purchase(d: RoomDesign, p: PaintCard, n: number, prices: PaintPrices, existing?: RoomGood): Line {
  const key = id(p);
  const entered = d.priceOverrides?.[key];
  const manual =
    entered != null
      ? cents(entered)
      : p.value == null && existing?.price == null
        ? paintInput(prices[p.sku])
        : undefined;
  const unit =
    manual ??
    (existing?.price != null ? cents(existing.price) : p.value != null ? cents(p.value) : undefined);
  const good: RoomGood = existing
    ? { ...existing, quantity: n }
    : {
        id: key,
        name: p.name,
        quantity: n,
        price: p.value,
        url: p.sourceUrl,
        image: p.image,
        unit: p.unit,
        kind: p.group === 'tools' ? 'tool' : 'material',
        store: stores[p.store] + (p.value != null ? ' · ' + p.fetchedAt.split('-').reverse().join('.') : ''),
      };
  return {
    card: p,
    good,
    amount: unit == null ? undefined : unit * n,
    manual,
  };
}

function singleShop(
  d: RoomDesign,
  shop: Store,
  need: Stock,
  prices: PaintPrices,
  where?: Destination,
  paint?: WhiteCan,
  choices?: WhiteCan[]
) {
  const existing = lines(d);
  const cards = PAINT_CARDS.filter((p) => {
    if (p.store !== shop || isWithdrawn(p.sourceUrl) || d.ownedItemIds?.includes(id(p))) return false;
    const g = existing.get(id(p));
    return !g || (g.unit === p.unit && g.url === p.sourceUrl);
  });
  const price = (p: PaintCard, n: number) => purchase(d, p, n, prices, existing.get(id(p)));
  const rollers = need.roller ? cards.filter((p) => p.roller) : [undefined];
  const variants: PaintOffer[] = [];
  for (const roller of rollers) {
    const chosen: Line[] = roller ? [price(roller, 1)] : [];
    const more = (n: number, capacity: (p: PaintCard) => number) => {
      if (n <= 0) return true;
      const candidates = cards
        .filter((p) => !p.roller && capacity(p) > 0)
        .map((p) => price(p, Math.ceil(n / capacity(p))));
      const top = candidates.sort(
        (a, b) => (a.amount ?? Infinity) - (b.amount ?? Infinity) || a.good.quantity - b.good.quantity
      )[0];
      if (!top) return false;
      chosen.push(top);
      return true;
    };
    if (need.primer && !more(1, (p) => (p.primer ? 1 : 0))) continue;
    if (need.brush && !roller?.brush && !more(1, (p) => (p.brush ? 1 : 0))) continue;
    if (!more(cm(need.tape) - cm(roller?.tape ?? 0), (p) => cm(p.tape ?? 0))) continue;
    if (!more(need.sheets - (roller?.sheets ?? 0), (p) => p.sheets ?? 0)) continue;
    if (
      (!chosen.length && !paint) ||
      chosen.some((l) => l.good.quantity + (existing.get(l.good.id)?.quantity ?? 0) > 9999)
    )
      continue;
    const missing = chosen.filter((l) => l.amount == null).length;
    const products = chosen.reduce((sum, l) => sum + (l.amount ?? 0), paint?.amount ?? 0);
    const parcels = chosen.map((l) => ({
      url: l.card.sourceUrl,
      sku: l.card.sku,
      unit: l.card.unit as string,
      quantity: l.good.quantity,
      amount: l.amount,
      entered: l.manual != null,
    }));
    if (paint)
      parcels.push({
        url: paint.product.sourceUrl,
        sku: paint.sku,
        unit: 'pusz.',
        quantity: paint.count,
        amount: paint.amount,
        entered: false,
      });
    const delivery =
      where && !missing ? groupDelivery(shop, products, false, where, parcels, where.now) : undefined;
    const total = delivery?.grosze == null ? undefined : products + delivery.grosze;
    variants.push({ shop, chosen, products, delivery, missing, total, paint, choices });
  }
  return variants.sort(byCost)[0];
}

export type PaintOffer = {
  paint?: WhiteCan;
  choices?: WhiteCan[];
  shop: Store;
  chosen: Line[];
  products: number;
  missing: number;
  total?: number;
  delivery?: ReturnType<typeof groupDelivery>;
};
function byCost(a: PaintOffer, b: PaintOffer) {
  return (
    a.missing - b.missing ||
    (a.total ?? Infinity) - (b.total ?? Infinity) ||
    a.products - b.products ||
    a.chosen.length - b.chosen.length
  );
}
export function paintOffers(
  d: RoomDesign,
  scope: PaintScope = wholeRoom,
  prices: PaintPrices = {},
  where?: Destination,
  choice: Partial<Record<Store, string>> = {}
) {
  const target = whiteTarget(d, scope.ceilingOnly);
  const measure = paintMeasure(d, scope);
  const offers: PaintOffer[] = [];
  for (const shop of Object.keys(stores) as Store[]) {
    const options = scope.white ? whiteChoices(d, shop, target) : undefined;
    const paint = options?.find((p) => p.product.id === choice[shop]) ?? options?.[0];
    if (scope.white && !paint) continue;
    const offer = singleShop(d, shop, measure.need, prices, where, paint, options);
    if (offer) offers.push(offer);
  }
  return { ...measure, target, offers: offers.sort(byCost) };
}

export type PaintSelection = {
  scope: PaintScope;
  paintId?: string;
  shop: Store;
  prices: PaintPrices;
  where?: Destination;
  key: string;
};
export function paintKey(offer: PaintOffer) {
  const paint = offer.paint;
  return JSON.stringify([
    offer.chosen.map((l) => [l.good.id, l.good.quantity, l.amount]),
    paint && [paint.product.id, paint.count, paint.amount, paint.target.wall, paint.target.ceiling],
  ]);
}
// Rebuild from the approved cards. Stale picks, incomplete prices or a
// repeated tap cannot insert an unreviewed line into a different design.
export function addPaintKit(d: RoomDesign, pick: PaintSelection) {
  const paint = pick.scope.white
    ? whiteChoices(d, pick.shop, whiteTarget(d, pick.scope.ceilingOnly)).find(
        (p) => p.product.id === pick.paintId
      )
    : undefined;
  if (!!pick.scope.white !== !!paint || (!paint && pick.paintId)) return;
  const offer = singleShop(d, pick.shop, paintMeasure(d, pick.scope).need, pick.prices, pick.where, paint);
  if (!offer || offer.missing || paintKey(offer) !== pick.key) return;
  const goods = lines(d);
  let priceOverrides = d.priceOverrides;
  for (const { good, manual } of offer.chosen) {
    const old = goods.get(good.id);
    goods.set(good.id, { ...good, quantity: good.quantity + (old?.quantity ?? 0) });
    if (manual != null && priceOverrides?.[good.id] == null)
      priceOverrides = { ...priceOverrides, [good.id]: manual / 100 };
  }
  return { ...(paint ? paintSurface(paint) : {}), goods: [...goods.values()], priceOverrides };
}
