import { cabinetBaskets, cabinetCurrent, marketCabinet, type RetailBasket } from './reviewed-cabinets';
import { currentTapOffer, marketTap } from './reviewed-bath-taps';
import type { DeliveryEstimate } from './designer-delivery';

type Parcel = { sku?: string; unit: string; quantity: number; amount?: number };
const cost = (n: number) => Math.round(n * 100);

// Keep the product codes, gross prices, sale units and quantities of each
// observed checkout together. Order lines can be combined by the room basket
// or may still be separate while editing the row.
export function checkedCheckout(
  lines: readonly Parcel[],
  subtotal: number,
  now: number,
  observations: readonly RetailBasket[] = cabinetBaskets
): DeliveryEstimate | undefined {
  let best: DeliveryEstimate | undefined;
  for (const entry of observations) {
    const fee = cost(entry.value);
    if (
      !cabinetCurrent(entry, now) ||
      cost(entry.totalPLN) !== subtotal + fee ||
      fee >= (best?.grosze ?? Infinity)
    )
      continue;
    const counts = new Map(entry.products.map((v) => [v.sku, v.quantity]));
    const ok = lines.every((l) => {
      const c = entry.products.find((o) => o.sku === l.sku);
      if (
        !c ||
        l.unit !== 'szt.' ||
        !Number.isSafeInteger(l.quantity) ||
        l.quantity < 1 ||
        l.amount !== cost(c.unitPLN) * l.quantity
      )
        return false;
      const left = (counts.get(c.sku) ?? 0) - l.quantity;
      if (left < 0) return false;
      counts.set(c.sku, left);
      return true;
    });
    if (ok && [...counts.values()].every((n) => n === 0))
      // 'bulky' is used for per-piece rates elsewhere. Here the seller
      // confirmed one fee for the entire order, even with multiple units.
      best = { reason: 'courier', grosze: fee, checkoutAt: entry.fetchedAt, checkoutMode: entry.mode };
  }
  return best;
}

// source: https://www.merkurymarket.pl/koszty-dostawy/
// Cart results can differ from both the pallet table and the per-item large
// courier fee. Without an exact checkout quote, expose separate orders only.
export function nationalCabinets(
  lines: readonly Parcel[],
  subtotal: number,
  now: number
): DeliveryEstimate | undefined {
  if (!Number.isSafeInteger(subtotal) || subtotal <= 0 || !lines.some((l) => marketCabinet(l.sku))) return;
  const checked = checkedCheckout(lines, subtotal, now);
  let fee = 0,
    orders = 0;
  let mode: 'courier' | 'bulky' = 'courier';
  for (const line of lines) {
    const offer = marketCabinet(line.sku);
    if (!offer) return checked;
    if (
      !cabinetCurrent(offer, now) ||
      line.unit !== offer.unit ||
      !Number.isSafeInteger(line.quantity) ||
      line.quantity <= 0
    )
      return;
    const bulky = offer.bulkyPLN ?? Infinity;
    const single = offer.singlePLN ?? Infinity;
    if (bulky < single) mode = 'bulky';
    fee += cost(Math.min(bulky, single)) * line.quantity;
    orders += line.quantity;
  }
  if (!Number.isSafeInteger(fee) || fee <= 0 || (checked && checked.grosze! <= fee)) return checked;
  if (orders === 1) return { reason: mode, grosze: fee };
  return preferShipping({ reason: 'courier', grosze: fee, orders }, checked);
}

export function preferShipping(a: DeliveryEstimate, b: DeliveryEstimate | undefined): DeliveryEstimate {
  if (!b || b.grosze == null) return a;
  if (a.grosze == null) return b;
  const [cheaper, costlier] =
    b.grosze < a.grosze || (b.grosze === a.grosze && (b.orders ?? 1) < (a.orders ?? 1)) ? [b, a] : [a, b];
  // The regional truck can be cheaper than the observed national checkout.
  // Compare separate orders to the best single order available at this address.
  if (cheaper.comparedCheckout != null && costlier.reason === 'area' && costlier.grosze != null)
    return { ...cheaper, comparedCheckout: Math.min(cheaper.comparedCheckout, costlier.grosze) };
  if (costlier.checkoutAt && (cheaper.orders ?? 1) > 1 && costlier.grosze! > cheaper.grosze!)
    return { ...cheaper, comparedCheckout: costlier.grosze };
  return cheaper;
}

export function separateMixer(line: Parcel, now: number) {
  const tap = marketTap(line.sku);
  if (
    tap?.store !== 'merkurymarket' ||
    tap.state !== 'cart' ||
    !currentTapOffer(tap, now) ||
    line.unit !== 'szt.' ||
    line.quantity !== 1 ||
    tap.singlePLN <= 0
  )
    return;
  return cost(tap.singlePLN);
}

export function deliveryLabel(fee: DeliveryEstimate) {
  if (fee.orders && fee.orders > 1) {
    const n = fee.orders;
    return (
      n +
      (n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14)
        ? ' osobne zamówienia'
        : ' osobnych zamówień') +
      ' (szacunek)'
    );
  }
  if (fee.checkoutAt)
    return (
      (fee.checkoutMode === 'bulky'
        ? 'Kurier wielkogabarytowy · '
        : fee.checkoutMode === 'panel'
          ? 'Kurier do paneli · '
          : '') +
      'Wycena koszyka z ' +
      fee.checkoutAt.split('-').reverse().join('.')
    );
}
