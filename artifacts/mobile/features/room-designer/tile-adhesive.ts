import { TILE_ADHESIVE } from '@/data/designer-tile-adhesive';
import { INSTALLATION_CARDS } from '@/data/designer-supplies';
import { cabinetCurrent } from './reviewed-cabinets';
import { verifiedTileLine, tileRate, type TileCharge } from './tile-delivery';
import type { DeliveryEstimate } from './designer-delivery';

export type TileKit = {
  packs: number;
  tiles: number;
  glue: number;
  kg: number;
  separate?: { tiles: number; glue: number };
  split?: boolean;
  splitAt?: string;
  saving?: number;
};

type Line = {
  sku?: string;
  amount?: number;
  unit: string;
  quantity: number;
  tileCharge?: TileCharge;
  catalogBag?: boolean;
};

const cents = (n: number) => Math.round(n * 100);
const id = (sku: string, quantity: number) => sku + 'x' + quantity;
const key = (entries: string[]) => entries.sort().join('+');
const observed = new Map(TILE_ADHESIVE.map((r) => [key(r.products.map((p) => id(p.sku, p.quantity))), r]));

// source: https://www.merkurymarket.pl/produkt/klej-do-plytek-atlas-plus-s1-20kg,59114.html
// source: https://www.merkurymarket.pl/produkt/atlas-plus-klej-odksztalcalny-c2te-s1-5kg,59115.html
const bags = new Map(
  INSTALLATION_CARDS.filter(
    (c) => c.store === 'merkurymarket' && c.unit === 'szt.' && (c.sku === '59114' || c.sku === '59115')
  ).map((c) => [c.sku, c])
);
export function marketBag(sku?: string) {
  return sku ? bags.get(sku) : undefined;
}

// Compare the whole shipment with two independent orders for precisely the
// same items. No interpolating pallet weights or borrowing a free threshold.
export function kitDelivery(
  local: DeliveryEstimate,
  lines: readonly Line[],
  subtotal: number,
  now: number,
  separateQuote: (lines: readonly Line[], amount: number) => DeliveryEstimate
): DeliveryEstimate {
  if (lines.length < 2 || lines.length > 4) return local;
  const tiles: Line[] = [],
    glue: Line[] = [];
  const amounts = new Map<string, number>();
  const entries: string[] = [];
  const kit: TileKit = { tiles: 0, glue: 0, packs: 0, kg: 0 };
  for (const line of lines) {
    const { sku, amount, unit, quantity, tileCharge: charge } = line;
    if (
      !sku ||
      amounts.has(sku) ||
      amount == null ||
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      !Number.isSafeInteger(quantity) ||
      quantity <= 0 ||
      quantity > 180
    )
      return local;
    const bag = marketBag(sku);
    if (bag) {
      if (
        !line.catalogBag ||
        (unit !== 'worek' && unit !== 'szt.') ||
        charge ||
        cents(bag.value) * quantity !== amount
      )
        return local;
      glue.push(line);
      kit.glue += amount;
      kit.kg += quantity * (sku === '59114' ? 20 : 5);
    } else {
      if (!verifiedTileLine(line, now)) return local;
      tiles.push(line);
      kit.tiles += amount;
      kit.packs += quantity;
    }
    amounts.set(sku, amount);
    entries.push(id(sku, quantity));
  }
  if (!tiles.length || tiles.length > 2 || !glue.length || kit.tiles + kit.glue !== subtotal) return local;

  // source: https://www.merkurymarket.pl/koszyk/
  const receipt = observed.get(key(entries));
  let best = local;
  if (
    receipt &&
    cabinetCurrent(receipt, now) &&
    receipt.products.every(
      (p) =>
        amounts.get(p.sku) === cents(p.subtotalPLN) &&
        (marketBag(p.sku) || tileRate(p.sku)?.fetchedAt === receipt.fetchedAt)
    ) &&
    cents(receipt.totalPLN) === subtotal + cents(receipt.value) &&
    cents(receipt.value) < (best.grosze ?? Infinity)
  ) {
    best = {
      reason: 'courier',
      checkoutAt: receipt.fetchedAt,
      checkoutMode: receipt.mode,
      grosze: cents(receipt.value),
    };
  }

  const a = separateQuote(tiles, kit.tiles);
  const b = separateQuote(glue, kit.glue);
  if (a.grosze != null && b.grosze != null && (a.orders ?? 1) === 1 && (b.orders ?? 1) === 1) {
    const total = a.grosze + b.grosze;
    kit.separate = { tiles: a.grosze, glue: b.grosze };
    if (total < (best.grosze ?? Infinity)) {
      return {
        reason: 'courier',
        orders: 2,
        grosze: total,
        ...(best.grosze != null ? { comparedCheckout: best.grosze } : {}),
        tileKit: { ...kit, split: true, splitAt: a.checkoutAt === b.checkoutAt ? a.checkoutAt : undefined },
      };
    }
    if (best.grosze != null && total > best.grosze) kit.saving = total - best.grosze;
  }
  return best.grosze == null ? local : { ...best, tileKit: kit };
}

const money = (n: number) => (n / 100).toFixed(2).replace('.', ',') + '\u00a0zł';
export function kitNote(kit: TileKit) {
  if (kit.split && kit.separate)
    return 'Dostawa płytek ' + money(kit.separate.tiles) + ', kleju ' + money(kit.separate.glue) + '.';
  return kit.saving
    ? 'Wspólna dostawa tańsza o ' + money(kit.saving) + ' niż dwie osobne z tego sklepu.'
    : '';
}
