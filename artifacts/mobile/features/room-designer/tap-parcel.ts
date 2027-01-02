import { currentTapOffer, marketTap, type TapCarton } from './reviewed-bath-taps';

export type TapParcel = { pieces: number; grams: number };
type Box = { carton: TapCarton; quantity: number };
type Line = { sku?: string; quantity: number; unit: string };

// source: https://www.merkurymarket.pl/koszty-dostawy/
// Standard courier outside dimensions 1400 × 600 × 600 mm, up to 19 kg.
// A row of boxes on one axis is sufficient proof of fit. Volume alone is not.
// Never turn an inconclusive fit into a second charge or assume a pallet.
export function standardParcel(boxes: readonly Box[]): TapParcel | undefined {
  let grams = 0,
    pieces = 0,
    alongLength = 0,
    alongWidth = 0;
  for (const { carton, quantity } of boxes) {
    if (
      !Number.isSafeInteger(quantity) ||
      quantity <= 0 ||
      !Number.isSafeInteger(carton.grams) ||
      carton.grams <= 0 ||
      carton.mm.length !== 3 ||
      !carton.mm.every((n) => Number.isSafeInteger(n) && n > 0)
    )
      return;
    const [a, b, c] = carton.mm;
    if (a > b || b > c || b > 600 || c > 1400) return;
    grams += carton.grams * quantity;
    pieces += quantity;
    // Long boxes must use their longest side along the 1400 mm direction.
    // Short boxes can be rotated so the shortest side adds to the length.
    alongLength += (c > 600 ? c : a) * quantity;
    alongWidth += a * quantity;
    if (grams > 19000 || (alongLength > 1400 && alongWidth > 600)) return;
  }
  return pieces > 0 ? { pieces, grams } : undefined;
}

export function sharedTapCourier(lines: readonly Line[], subtotal: number, now: number) {
  if (!Number.isSafeInteger(subtotal) || subtotal <= 0) return;
  const boxes: Box[] = [];
  let original = 0,
    separate = 0;
  for (const line of lines) {
    const row = marketTap(line.sku);
    if (
      !row ||
      row.store !== 'merkurymarket' ||
      row.state !== 'cart' ||
      line.unit !== 'szt.' ||
      row.singlePLN !== 14.99 ||
      !row.carton ||
      !currentTapOffer(row, now)
    )
      return;
    boxes.push({ carton: row.carton, quantity: line.quantity });
    original += Math.round(row.value * 100) * line.quantity;
    separate += Math.round(row.singlePLN * 100) * line.quantity;
  }
  const combined = standardParcel(boxes);
  if (!combined || combined.pieces < 2) return;
  // Changing a price in the project cannot unlock the retailer's free delivery.
  const gross = subtotal === original && subtotal > 650000 ? 0 : 1499;
  return { reason: 'courier' as const, grosze: gross, combined, courierSaving: separate - gross };
}
