import { SLAT_CARDS } from '@/data/designer-slat-panels';
import { cabinetCurrent } from './reviewed-cabinets';

const offers = SLAT_CARDS.filter((c) => c.store === 'merkurymarket' && c.maxOrder && c.leadDays);
const byUrl = new Map(offers.map((c) => [c.sourceUrl, c]));
const bySku = new Map(offers.map((c) => [c.sku, c]));

export function marketPanel(sku?: string) {
  if (sku) return bySku.get(sku);
}
export function panelCondition(url?: string, now = Date.now()) {
  const offer = url && byUrl.get(url);
  if (!offer) return;
  if (!cabinetCurrent(offer, now)) return 'Potwierdź termin realizacji w sklepie';
  return (offer.onRequest ? 'Na zamówienie' : 'Realizacja') + ' · do ' + offer.leadDays + ' dni roboczych';
}
