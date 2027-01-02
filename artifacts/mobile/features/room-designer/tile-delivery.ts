import type { RoomGood } from '@/types/room-designer';
import { TILE_KIT_RATES } from '@/data/designer-tile-adhesive';
import { TILE_BASKETS, TILE_RATES } from '@/data/designer-tile-delivery';
import { MK_TILES } from '@/data/designer-merkury-tiles';
import type { DeliveryEstimate } from './designer-delivery';
import { cabinetCurrent } from './reviewed-cabinets';

type Observation = {
  sourceUrl: string;
  store: 'merkurymarket';
  currency: 'PLN';
  fetchedAt: string;
  value: number;
};
export type TileRate = Observation & {
  sku: string;
  article: string;
  pack: number;
  priceM2: number;
  count: number | null;
  maxOrder: number;
  leadDays: number;
  onRequest?: boolean;
};
export type TileBasket = Observation & {
  products: readonly { sku: string; quantity: number; subtotalPLN: number }[];
  mode: 'courier' | 'bulky';
  totalPLN: number;
};
export type TileCharge = { sku: string; pack: number; priceM2: number; area: number; amount: number };
type Parcel = { sku?: string; unit: string; quantity: number; amount?: number; tileCharge?: TileCharge };
const cents = (v: number) => Math.round(v * 100);
const bySku = new Map<string, TileRate>();
const byUrl = new Map<string, TileRate>();
const tiles = new Map(MK_TILES.map((c) => [c.sourceUrl, c]));
for (const c of [...TILE_RATES, ...TILE_KIT_RATES]) {
  if (bySku.has(c.sku) || byUrl.has(c.sourceUrl)) continue;
  const card = tiles.get(c.sourceUrl);
  if (
    !card ||
    c.sku !== card.sku ||
    c.article !== card.article ||
    c.value !== card.value ||
    c.pack !== card.pack ||
    c.count !== card.count ||
    c.priceM2 !== card.priceM2 ||
    card.soldByPiece ||
    card.unitsPerCarton
  )
    continue;
  bySku.set(c.sku, c);
  byUrl.set(c.sourceUrl, c);
}
export function tileRate(sku?: string) {
  if (sku) return bySku.get(sku);
}
export function tileCondition(url?: string, now = Date.now()) {
  const c = url && byUrl.get(url);
  if (!c || !cabinetCurrent(c, now)) return;
  return (c.onRequest ? 'Na zamówienie' : 'Realizacja') + ' · do ' + c.leadDays + ' dni roboczych';
}

// source: https://www.merkurymarket.pl/koszyk/
// The cashier prices the selected area once per SKU. Multiplying the
// rounded single-pack display price can change both totals and thresholds.
export function tileCharge(
  url: string | undefined,
  pack: number | undefined,
  unitPLN: number | null | undefined,
  quantity: number
): TileCharge | undefined {
  const rate = url && byUrl.get(url);
  if (
    !rate ||
    rate.value !== unitPLN ||
    rate.pack !== pack ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > rate.maxOrder
  )
    return;
  const scaled = Math.round(rate.pack * 10000) * quantity;
  return {
    sku: rate.sku,
    pack: rate.pack,
    priceM2: rate.priceM2,
    area: scaled / 10000,
    amount: Math.round((scaled * cents(rate.priceM2)) / 10000),
  };
}
export function goodTileCharge(good: RoomGood, override: number | undefined, quantity = good.quantity) {
  if (override != null || good.unit !== 'opak.' || good.kind !== 'material') return;
  return tileCharge(good.url, good.packM2, good.price, quantity);
}

export function finishTileCharge(
  product: {
    sourceUrl: string;
    tileArticle?: string;
    packageM2: number;
    packagePricePLN?: number;
    pricePerM2?: number;
    priceKind: string;
  },
  quantity: number
) {
  const rate = byUrl.get(product.sourceUrl);
  if (
    !rate ||
    product.priceKind !== 'zweryfikowana' ||
    product.tileArticle !== rate.article ||
    product.pricePerM2 !== rate.priceM2
  )
    return;
  return tileCharge(product.sourceUrl, product.packageM2, product.packagePricePLN, quantity);
}

export function billedArea(charge: TileCharge) {
  return (
    String(charge.area).replace('.', ',') +
    '\u00a0m² × ' +
    charge.priceM2.toFixed(2).replace('.', ',') +
    '\u00a0zł/m²'
  );
}

const key = (sku: string, n: number) => sku + 'x' + n;
const rates = new Map<string, TileBasket>();
const single = new Map<string, TileBasket[]>();
for (const row of TILE_BASKETS) {
  let sum = 0;
  const valid = row.products.every((p) => {
    const c = tileRate(p.sku);
    if (!c || c.fetchedAt !== row.fetchedAt) return false;
    const amount = tileCharge(c.sourceUrl, c.pack, c.value, p.quantity)?.amount;
    if (amount == null || amount !== cents(p.subtotalPLN)) return false;
    sum += amount;
    return true;
  });
  if (!valid || sum + cents(row.value) !== cents(row.totalPLN)) continue;
  rates.set(
    row.products
      .map((p) => key(p.sku, p.quantity))
      .sort()
      .join('+'),
    row
  );
  if (row.products.length === 1) {
    const sku = row.products[0].sku;
    const options = single.get(sku) ?? [];
    options.push(row);
    single.set(sku, options);
  }
}

// Only tiles priced independently are used for the automatic cross-product.
// Larger catalogues are searched for one floor at a time.
export function hasSingleTileBasket(sku: string) {
  return single.has(sku);
}

export type TileShipment = {
  packs: number;
  split?: { first: number; second: number; firstFee: number; secondFee: number };
  spare?: { packs: number; total: number; saving: number };
};
const pln = (g: number) => (g / 100).toFixed(2).replace('.', ',') + '\u00a0zł';
export function tileShippingNote(tile: TileShipment) {
  const { split, spare } = tile;
  return [
    split
      ? 'Osobno ' +
        split.first +
        ' opak. i ' +
        split.second +
        ' opak. · dostawy ' +
        pln(split.firstFee) +
        ' i ' +
        pln(split.secondFee) +
        '.'
      : undefined,
    spare
      ? 'Z dodatkową paczką (' +
        spare.packs +
        ' opak.) zapłacisz ' +
        pln(spare.total) +
        ' z dostawą, o ' +
        pln(spare.saving) +
        ' mniej. Obmiar pozostaje bez zmian.'
      : undefined,
  ]
    .filter(Boolean)
    .join('\n');
}

export function verifiedTileLine(p: Parcel, now: number) {
  const c = tileRate(p.sku);
  if (
    !c ||
    !cabinetCurrent(c, now) ||
    p.unit !== 'opak.' ||
    p.tileCharge?.sku !== c.sku ||
    p.tileCharge.pack !== c.pack ||
    p.tileCharge.priceM2 !== c.priceM2 ||
    p.amount == null ||
    p.amount !== p.tileCharge.amount
  )
    return;
  const charge = tileCharge(c.sourceUrl, c.pack, c.value, p.quantity);
  if (charge && charge.amount === p.amount && charge.area === p.tileCharge.area) return c;
}

// Compare the local truck with actual checkouts only. Never extrapolate
// a pallet tariff from approximate weight, or assume shipping is free.
export function tileDelivery(
  local: DeliveryEstimate,
  lines: readonly Parcel[],
  subtotal: number,
  now: number
): DeliveryEstimate {
  if (!lines.length || lines.length > 2) return local;
  const ids = new Set<string>();
  const keys: string[] = [];
  let amount = 0,
    packs = 0;
  for (const p of lines) {
    const c = verifiedTileLine(p, now);
    if (!c || ids.has(c.sku) || p.amount == null) return local;
    amount += p.amount;
    packs += p.quantity;
    ids.add(c.sku);
    keys.push(key(c.sku, p.quantity));
  }
  if (amount !== subtotal) return local;
  const row = rates.get(keys.sort().join('+'));
  if (!row || !cabinetCurrent(row, now) || cents(row.totalPLN) !== subtotal + cents(row.value)) return local;
  let fee = cents(row.value);
  if (local.grosze != null && local.grosze <= fee) return local;
  const tile: TileShipment = { packs };
  const singleRate = (sku: string, n: number) => rates.get(key(sku, n));
  if (lines.length === 1) {
    const sku = lines[0].sku!;
    // Only recommend split orders when both quotes and the joint amount
    // match. Two separately rounded invoice lines can cost another penny.
    for (const first of single.get(sku) ?? []) {
      const a = first.products[0].quantity,
        b = packs - a;
      if (a > b) continue;
      const second = singleRate(sku, b);
      if (
        !second ||
        cents(first.products[0].subtotalPLN) + cents(second.products[0].subtotalPLN) !== subtotal
      )
        continue;
      const firstFee = cents(first.value),
        secondFee = cents(second.value);
      if (firstFee + secondFee >= fee) continue;
      fee = firstFee + secondFee;
      tile.split = { first: a, second: b, firstFee, secondFee };
    }
    // An extra carton is advice only. Never change demand, stock or the
    // user's shopping list, and only compare two fully verified quantities.
    const extra = singleRate(sku, packs + 1);
    if (extra && cents(extra.totalPLN) < subtotal + fee) {
      tile.spare = {
        packs: packs + 1,
        total: cents(extra.totalPLN),
        saving: subtotal + fee - cents(extra.totalPLN),
      };
    }
  }
  return {
    reason: 'courier',
    checkoutAt: row.fetchedAt,
    checkoutMode: row.mode,
    grosze: fee,
    tile,
    ...(tile.split
      ? { orders: 2, comparedCheckout: Math.min(cents(row.value), local.grosze ?? Infinity) }
      : {}),
  };
}
