import { trimByUrl, trimDimension } from '@/data/designer-linerio';
import { SLAT_CARDS, type SlatCard } from '@/data/designer-slat-panels';
import { cabinetCurrent } from './reviewed-cabinets';

const offers = SLAT_CARDS.filter(
  (c): c is SlatCard & { value: number } =>
    c.store === 'merkurymarket' && !!c.maxOrder && !!c.leadDays && c.value != null && c.value > 0
);
const byUrl = new Map(offers.map((c) => [c.sourceUrl, c]));
const bySku = new Map(offers.map((c) => [c.sku, c]));

export function marketPanel(sku?: string) {
  if (sku) return bySku.get(sku);
}
export function panelCondition(url?: string, now = Date.now()) {
  const trim = trimByUrl(url);
  if (trim) {
    if (!cabinetCurrent(trim, now)) return trimDimension(trim);
    const lead = trim.leadDays ? ' · realizacja do ' + trim.leadDays + ' dni roboczych' : '';
    return trimDimension(trim) + lead;
  }
  const offer = url && byUrl.get(url);
  if (!offer) return;
  if (!cabinetCurrent(offer, now)) return 'Potwierdź termin realizacji w sklepie';
  return (offer.onRequest ? 'Na zamówienie' : 'Realizacja') + ' · do ' + offer.leadDays + ' dni roboczych';
}
