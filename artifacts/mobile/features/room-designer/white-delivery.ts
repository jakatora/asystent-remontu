import { PAINT_CITY_ORDERS, PAINT_CITIES } from '@/data/designer-white-delivery';
import { WHITE_PAINTS } from '@/data/designer-white-paints';
import { PAINT_CARDS } from '@/data/designer-paint-tools';
import type { DeliveryEstimate } from './designer-delivery';

type CityLine = {
  sku?: string;
  url?: string;
  unit: string;
  quantity: number;
  amount?: number;
  conflict?: boolean;
  entered?: boolean;
  outsideOffer?: boolean;
  finishId?: string;
  observedPrice?: boolean;
};
const cans = new Map(WHITE_PAINTS.map((c) => [c.sku, c]));
const supplies = new Map(PAINT_CARDS.filter((c) => c.store === 'merkurymarket').map((c) => [c.sku, c]));
export function containsWhitePaint(items: readonly CityLine[]) {
  return items.some((p) => !!p.sku && cans.has(p.sku));
}

// source: https://www.merkurymarket.pl/koszyk/
// White cans changed shipping options in the cart. Even one can could
// remove the courier and province options offered for the tools alone.
export function cityPaintDelivery(
  items: readonly CityLine[],
  subtotal: number,
  area: string,
  now: number
): DeliveryEstimate {
  const fallback: DeliveryEstimate = { reason: 'unknown', area };
  if (
    !PAINT_CITIES.includes(area) ||
    !Number.isSafeInteger(subtotal) ||
    subtotal <= 0 ||
    !containsWhitePaint(items)
  )
    return fallback;
  const counts = new Map<string, number>();
  for (const item of items) {
    const sku = item.sku;
    if (
      !sku ||
      item.entered ||
      item.conflict ||
      item.outsideOffer ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      (item.finishId != null && item.observedPrice === false)
    )
      return fallback;
    const paint = cans.get(sku);
    const card = paint ?? supplies.get(sku);
    if (
      !card ||
      card.value == null ||
      card.sourceUrl !== item.url ||
      item.unit !== (paint ? 'pusz.' : supplies.get(sku)?.unit) ||
      item.amount !== Math.round(card.value * 100) * item.quantity
    )
      return fallback;
    counts.set(sku, (counts.get(sku) ?? 0) + item.quantity);
  }
  for (const order of PAINT_CITY_ORDERS) {
    if (
      order.products.length !== counts.size ||
      Math.round(order.totalPLN * 100) !== subtotal + Math.round(order.value * 100)
    )
      continue;
    if (
      !order.products.every(
        (p) =>
          counts.get(p.sku) === p.quantity && (cans.get(p.sku) ?? supplies.get(p.sku))?.value === p.unitPLN
      )
    )
      continue;
    const age = now - Date.parse(order.fetchedAt + 'T00:00:00+01:00');
    if (!Number.isFinite(age) || age < 0 || age >= 30 * 86400000) return { reason: 'expired' };
    return { reason: 'area', area, grosze: Math.round(order.value * 100), paintCityAt: order.fetchedAt };
  }
  return fallback;
}
