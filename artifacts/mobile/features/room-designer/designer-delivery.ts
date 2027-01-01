import type { Store } from './store-finishes';

// Derived from https://download.geonames.org/export/zip/PL.zip (GeoNames, CC BY 4.0).
// Only postcode → retail delivery area is retained. The search runs on the device.
export const geoSource = 'https://www.geonames.org/';
export const geoLicense = 'https://creativecommons.org/licenses/by/4.0/';
export const deliveryInfo: Record<Store, string> = {
  castorama: 'https://www.castorama.pl/informacje/faq/transport',
  leroymerlin: 'https://www.leroymerlin.pl/pomoc/w-trakcie-zakupow/',
  merkurymarket: 'https://www.merkurymarket.pl/koszty-dostawy/',
  bricomarche: 'https://www.bricomarche.pl/dostawa',
};
let postcodes: Map<string, readonly string[]> | undefined;
export function postcodeAreas(code: string): readonly string[] {
  if (!/^\d\d-?\d{3}$/.test(code)) return [];
  if (!postcodes) {
    const data = require('../../data/designer-postcodes.json') as Record<string, string>;
    postcodes = new Map();
    for (const [label, values] of Object.entries(data)) {
      const areas = label.split('|');
      for (const postal of values.split(' ')) postcodes.set(postal, areas);
    }
  }
  return postcodes.get(code.replace('-', '')) ?? [];
}
const regions = new Set(['małopolskie', 'podkarpackie', 'świętokrzyskie']);
export function zoneLabel(zone: string, choice = false) {
  if (zone === 'inne') return choice ? 'Inna miejscowość' : 'Poza rozpoznaną strefą';
  return regions.has(zone) ? (choice ? 'Inna miejscowość · ' : '') + 'woj. ' + zone : zone;
}
export function localZone(code: string, choice?: string) {
  const areas = postcodeAreas(code);
  if (areas.length === 1) return areas[0];
  return choice && areas.includes(choice) ? choice : undefined;
}

export type DeliveryEstimate = {
  grosze?: number;
  area?: string;
  reason: 'area' | 'unknown' | 'choose' | 'missing' | 'expired' | 'pickup' | 'other' | 'stationary' | 'marketplace' | 'stock' | 'seller';
  threshold?: number;
};
export const tariffChecked = '2027-01-01';
const validFrom = Date.parse(tariffChecked + 'T00:00:00+01:00');
export function tariffValid(now: number) {
  return Number.isFinite(now) && now >= validFrom && now < validFrom + 30 * 86400000;
}
// source: https://www.merkurymarket.pl/koszty-dostawy/
// Retailer transport in PLN for a single order to a named destination.
// No courier, COD, carry-in, ambiguous Upper Silesia boundary or exceptional tariffs.
export function estimateDelivery(
  store: Store | undefined,
  productsGrosze: number,
  missing: boolean,
  code: string,
  choice?: string,
  pickup = false,
  now = Date.now()
): DeliveryEstimate {
  if (pickup) return { reason: 'pickup', grosze: 0 };
  if (store !== 'merkurymarket') return { reason: 'other' };
  const area = localZone(code, choice);
  if (!area) return { reason: postcodeAreas(code).length > 1 ? 'choose' : 'unknown' };
  if (area === 'inne') return { reason: 'unknown', area };
  if (!tariffValid(now)) return { reason: 'expired', area };
  if (regions.has(area)) return { reason: 'area', area, grosze: 9900 };
  const threshold = area === 'Kraków' || area === 'Tychy' ? 200000 : 300000;
  if (missing) return { reason: 'missing', area, threshold };
  return { reason: 'area', area, threshold, grosze: productsGrosze > threshold ? 0 : 4500 };
}
