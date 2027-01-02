import { billedArea } from './tile-delivery';
import { allowsLinerio } from './linerio-placement';
import { slatQuantity, slatLabel } from './slat-panels';
import { muralLayout } from './mural-layout';
import type { RoomDesign, RoomGood, WallId } from '@/types/room-designer';
import { parseProductLink } from './product-link';
import { isWithdrawn } from './withdrawn-products';
import { computeRoomAreas, wallNetM2 } from './geometry';
import { WALL_IDS, WALL_LABELS_PL, resolveWallSurface } from './walls';
import {
  ceilingPaint,
  quantityForFinish,
  saleUnit,
  resolveFloorMaterial,
  resolveWallMaterial,
  type FinishProduct,
  type FinishQuantity,
} from './finish-catalog';
import { alreadyOnList } from './fixture-products';
import { wallSegments } from './room-shape';
import { zoneArea, zonePaint, zoneSettings } from './wall-zones';

// Buy the same SKU only once when an extra item becomes a measured surface.
export function previousPurchase(design: RoomDesign, product: FinishProduct) {
  return design.goods?.length ? alreadyOnList(design, product.sourceUrl) : undefined;
}
export function samePack(good: RoomGood, product: FinishProduct) {
  const ref = parseProductLink(product.sourceUrl);
  return (
    !!ref &&
    good.id === 'store:' + ref.store + ':' + ref.sku &&
    good.unit === saleUnit(product) &&
    ((product.canLiters || product.wallFinish === 'slats') && good.packM2 == null
      ? true // A can or a single vertical panel has its own retailer SKU.
      : typeof good.packM2 === 'number' && Math.abs(good.packM2 - product.packageM2) <= 0.0001)
  );
}
export function priceForFinish(design: RoomDesign, product: FinishProduct, checked?: RoomGood) {
  const prior = previousPurchase(design, product);
  const fromList =
    prior && prior.unit === saleUnit(product) && (prior.packM2 == null || samePack(prior, product))
      ? design.priceOverrides?.[prior.id]
      : undefined;
  // A saved carton with no price may be quoted at the time of measurement.
  // Never carry the quote to a different SKU, pack size or sale unit.
  const quote =
    prior &&
    prior.price == null &&
    product.packagePricePLN == null &&
    checked &&
    samePack(prior, product) &&
    samePack(checked, product)
      ? checked
      : (prior ?? checked);
  const value = quote?.price;
  const refreshed =
    quote &&
    value != null &&
    Number.isFinite(value) &&
    value > 0 &&
    value !== product.packagePricePLN &&
    samePack(quote, product)
      ? value
      : undefined;
  return design.priceOverrides?.[product.id] ?? fromList ?? refreshed;
}
export function transferPurchase(
  design: RoomDesign,
  product: FinishProduct,
  checked?: RoomGood
): Partial<RoomDesign> {
  const prior = previousPurchase(design, product);
  if (!prior && !checked) return {};
  const priceOverrides = { ...design.priceOverrides };
  const price = priceForFinish(design, product, checked);
  if (!prior && price == null) return {};
  if (price != null) priceOverrides[product.id] = price;
  if (!prior) return { priceOverrides };
  delete priceOverrides[prior.id];
  return { goods: design.goods?.filter((g) => g.id !== prior.id), priceOverrides };
}

export function surfaceArea(design: RoomDesign, wall: WallId | 'all', tiled: boolean) {
  return (wall === 'all' ? WALL_IDS : [wall]).reduce(
    (total, side) => total + (tiled ? zoneArea(design, side).tiles : wallNetM2(design, side)),
    0
  );
}

interface Group {
  product?: FinishProduct;
  finish: string;
  floor: number;
  wall: number;
  ceiling?: number;
  sides: WallId[];
}

/** Scope of the shared package count, independent of the wall currently selected. */
export function finishScope(group: Pick<Group, 'floor' | 'sides' | 'ceiling'>) {
  const sides = [...new Set(group.sides)];
  if (!sides.length) return group.ceiling ? 'Sufit' : 'Podłoga';
  const withFloor = group.floor > 0;
  const prefix = withFloor ? 'Podłoga i ' : group.ceiling ? 'Sufit i ' : '';
  if (sides.length === WALL_IDS.length) return prefix + (prefix ? 'wszystkie ściany' : 'Wszystkie ściany');
  const walls = sides.length === 1 ? 'Ściana' : 'Ściany';
  return (
    prefix +
    (prefix ? walls.toLowerCase() : walls) +
    ' · ' +
    sides.map((side) => WALL_LABELS_PL[side]).join(', ')
  );
}

function paintArea(d:RoomDesign, side:WallId) {
  const m = d.murals?.[side];
  return Math.max(0,wallNetM2(d,side) - (m?.subtractPaint ? muralLayout(d,side,m).covered : 0));
}

export function finishAreas(design: RoomDesign): Group[] {
  const floor = resolveFloorMaterial(design);
  const groups = new Map<string, Group>();
  groups.set(floor?.id ?? 'floor', {
    product: floor,
    finish: design.floorFinish,
    floor: computeRoomAreas(design).floorM2,
    wall: 0,
    sides: [],
  });
  const addWall = (side: WallId, product: FinishProduct | undefined, finish: string, area: number) => {
    if (area <= 1e-8) return;
    const key = product?.id ?? 'wall:' + finish;
    const group: Group = groups.get(key) ?? { product, finish, floor: 0, wall: 0, sides: [] };
    group.sides.push(side);
    group.wall += area;
    groups.set(key, group);
  };
  for (const side of WALL_IDS) {
    const product = resolveWallMaterial(design, side);
    const finish = product?.wallFinish ?? resolveWallSurface(design, side).finish;
    if (finish === 'tiles') {
      const { tiles, paint } = zoneArea(design, side);
      addWall(side, product, finish, tiles);
      addWall(side, zonePaint(design, zoneSettings(design, side).paintId), 'paint', paint);
    } else addWall(side, product, finish, finish==='paint' ? paintArea(design,side) : wallNetM2(design, side));
  }
  // Paint is sold in whole cans. Merge by the exact SKU before rounding.
  const paint = ceilingPaint(design);
  if (paint) {
    const group: Group = groups.get(paint.id) ?? { product: paint, finish: 'paint', floor: 0, wall: 0, sides: [] };
    group.ceiling = computeRoomAreas(design).ceilingM2;
    groups.set(paint.id, group);
  }
  return [...groups.values()].filter((g) => g.wall + g.floor + (g.ceiling ?? 0) > 1e-8);
}

/** Wallpaper is cut into full vertical drops, including 5 cm at either end.
 * The strip count is rounded up separately at each corner. No offcut credits at openings.
 * Reserve enough paper to align the next drop in either direction of a staggered pattern. */
export function quantityOnSurfaces(
  design: RoomDesign,
  product: FinishProduct,
  areaM2: number,
  sides: readonly WallId[]
): FinishQuantity {
  const override = priceForFinish(design, product);
  if (product.wallFinish === 'slats') return slatQuantity(design, product, areaM2, sides, override);
  if (!product.roll) return quantityForFinish(product, areaM2, override);
  const { widthM, lengthM, repeatCm, shiftCm } = product.roll;
  const strips = wallSegments(design)
    .filter((s) => sides.includes(s.wall))
    .reduce((count, s) => count + Math.ceil(Math.hypot(s.x2 - s.x1, s.y2 - s.y1) / widthM - 1e-8), 0);
  const cut = Math.round(design.heightM * 1000) + 100;
  const repeat = Math.round(repeatCm * 10);
  const shift = Math.round(shiftCm * 10);
  const step = (phase: number) => (repeat ? Math.ceil((cut - phase) / repeat) * repeat + phase : cut);
  const gap = Math.max(step(shift), step(shift ? repeat - shift : 0));
  const length = Math.round(lengthM * 1000);
  // A fresh roll may need up to one repeat to match the previous roll.
  const perRoll = Math.max(1, 1 + Math.floor((length - cut - repeat) / gap));
  const packages = areaM2 > 0 ? Math.ceil(strips / perRoll) : 0;
  const unit = override ?? product.packagePricePLN ?? null;
  return {
    areaM2: Math.round(areaM2 * 100) / 100,
    withWasteM2: Math.round((strips * gap * widthM) / 10) / 100,
    strips,
    stripsPerRoll: perRoll,
    packDemand: areaM2 > 0 ? strips / perRoll : 0,
    packages,
    unitPricePLN: unit,
    totalPLN: unit == null ? null : Math.round(packages * unit * 100) / 100,
  };
}

export function usageLabel(qty: FinishQuantity) {
  if (qty.slats) return slatLabel(qty.slats);
  if (qty.strips != null) {
    const count = qty.strips;
    const noun =
      count === 1
        ? 'pas'
        : count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14)
          ? 'pasy'
          : 'pasów';
    return (
      count +
      ' ' +
      noun +
      ' · ' +
      qty.stripsPerRoll +
      ' z rolki · całe ściany bez odliczania otworów, 10 cm na docięcie każdego pasa'
    );
  }
  return (
    String(qty.withWasteM2).replace('.', ',') +
    ' m² z zapasem' +
    (qty.tileCharge ? ' · zakup ' + billedArea(qty.tileCharge) : '') +
    (qty.liters ? ' · ' + String(qty.liters).replace('.', ',') + ' l' : '')
  );
}

export interface TileChange {
  deltaPLN: number;
  extraPacks: number;
  combinedPacks: number;
  combinedCostPLN: number;
  shared: boolean;
}

// Re-price only the tile groups touched by this selection. A box can cover
// several walls and the floor. Rounding each surface separately overstates
// both the cost removed and the cost of the new material.
export function compareTileChange(design: RoomDesign, target: 'floor' | 'wall', wall: WallId | 'all') {
  const groups = finishAreas(design);
  const isTile = (p?: FinishProduct) => p?.floorFinish === 'tiles' || p?.wallFinish === 'tiles';
  const affected = new Map<string, number>();
  const move = (product: FinishProduct | undefined, area: number) => {
    if (area <= 1e-8) return true;
    if (!product || !isTile(product) || isWithdrawn(product.sourceUrl) || previousPurchase(design, product)) return false;
    affected.set(product.id, (affected.get(product.id) ?? 0) + area);
    return true;
  };
  if (target === 'floor') {
    if (!move(resolveFloorMaterial(design), computeRoomAreas(design).floorM2)) return;
  } else {
    for (const side of wall === 'all' ? WALL_IDS : [wall]) {
      const product = resolveWallMaterial(design, side);
      if (!product || product.wallFinish !== 'tiles' || !move(product, zoneArea(design, side).tiles)) return;
    }
  }
  if (!affected.size) return;
  const kept = new Map<string, number>();
  let removedCents = 0;
  let area = 0;
  let hasShared = false;
  for (const g of groups) {
    const product = g.product;
    if (!product || !isTile(product)) continue;
    const total = g.floor + g.wall;
    const selected = affected.get(product.id) ?? 0;
    const rest = Math.max(0, total - selected);
    if (rest > 1e-8) kept.set(product.id, rest);
    if (!selected) continue;
    if (selected > total + 1e-8) return;
    const before = quantityOnSurfaces(design, product, total, g.sides);
    if (before.totalPLN == null) return;
    const after =
      rest > 1e-8 ? quantityForFinish(product, rest, priceForFinish(design, product)).totalPLN : 0;
    if (after == null) return;
    removedCents += Math.round(before.totalPLN * 100) - Math.round(after * 100);
    area += selected;
    if (rest > 1e-8) hasShared = true;
  }
  if (area <= 1e-8) return;
  return (product: FinishProduct): TileChange | undefined => {
    if (
      (target === 'floor' ? product.floorFinish : product.wallFinish) !== 'tiles' ||
      (product.dryOnly && design.roomType === 'lazienka') ||
      isWithdrawn(product.sourceUrl) ||
      previousPurchase(design, product)
    )
      return;
    const other = kept.get(product.id) ?? 0;
    const rate = priceForFinish(design, product);
    const next = quantityForFinish(product, other + area, rate);
    if (next.totalPLN == null) return;
    const prior = other ? quantityForFinish(product, other, rate) : undefined;
    const cost = Math.round(next.totalPLN * 100) - Math.round((prior?.totalPLN ?? 0) * 100);
    return {
      deltaPLN: (cost - removedCents) / 100,
      extraPacks: next.packages - (prior?.packages ?? 0),
      combinedPacks: next.packages,
      combinedCostPLN: next.totalPLN,
      shared: hasShared || other > 0,
    };
  };
}

/** Comparable, standalone cost for this selection. The final room list combines matching packs again. */
export function quoteSelection(
  design: RoomDesign,
  target: 'floor' | 'wall',
  wall: WallId | 'all',
  items: readonly FinishProduct[],
  cheapestFirst: boolean
) {
  const floor = target === 'floor' ? computeRoomAreas(design).floorM2 : 0;
  const tiled = target === 'wall' ? surfaceArea(design, wall, true) : 0;
  const full = target === 'wall' ? surfaceArea(design, wall, false) : 0;
  const paint = target==='wall' ? (wall==='all'?WALL_IDS:[wall]).reduce((sum,w)=>sum+paintArea(design,w),0) : 0;
  const allowed = design.roomType === 'lazienka'
    ? items.filter(p => p.wallFinish !== 'slats' || (target === 'wall' && allowsLinerio(design, wall, p)))
    : items;
  const quotes = allowed.map((product) => {
    const area = target === 'floor' ? floor : product.wallFinish === 'tiles' ? tiled : product.wallFinish==='paint' ? paint : full;
    const override = priceForFinish(design, product);
    return {
      product,
      qty: quantityOnSurfaces(design, product, area, wall === 'all' ? WALL_IDS : [wall]),
      manual: override != null,
    };
  });
  if (cheapestFirst) {
    quotes.sort((a, b) => {
      const left = a.qty.packages ? a.qty.totalPLN : null;
      const right = b.qty.packages ? b.qty.totalPLN : null;
      if (left == null || right == null) return Number(left == null) - Number(right == null);
      return left - right;
    });
  }
  return quotes;
}
