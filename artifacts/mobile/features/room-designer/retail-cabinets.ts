import { RETAIL_CABINETS } from '@/data/designer-retail-cabinets';
import { FIXTURES } from '@/data/designer-models';

type KitPart = { article: string; name: string; quantity: number };
export type RetailCabinet = {
  sourceUrl: string;
  store: 'leroymerlin' | 'castorama' | 'bricomarche';
  sku: string;
  currency: 'PLN';
  fetchedAt: string;
  unit: 'szt.';
  value?: number;
  priorValue?: number;
  priorAt?: string;
  codes?: readonly string[];
  seller?: string;
  freeShipping?: true;
  verifySeller?: true;
  config?: string;
  softClose?: true;
  handles?: boolean;
  fronts?: number;
  parts?: readonly KitPart[];
  leadDays?: number;
  pickupShown?: true;
};

const byUrl = new Map<string, RetailCabinet>();
const byKey = new Map<string, RetailCabinet>();
const models = new Map(FIXTURES.filter((c) => c.cabinet && !c.kitUnit).map((c) => [c.sourceUrl, c]));
for (const offer of RETAIL_CABINETS) {
  const c = models.get(offer.sourceUrl);
  if (
    !c ||
    c.sku !== offer.sku ||
    c.store !== offer.store ||
    c.fetchedAt > offer.fetchedAt ||
    offer.unit !== 'szt.'
  )
    continue;
  byUrl.set(c.sourceUrl, offer);
  byKey.set(c.store + ':' + c.sku, offer);
}

export const cabinetRetail = (url?: string) => (url ? byUrl.get(url) : undefined);
export const retailBySku = (store?: string, sku?: string) =>
  store && sku ? byKey.get(store + ':' + sku) : undefined;

export function retailCurrent(o: RetailCabinet, now: number) {
  const age = now - Date.parse(o.fetchedAt + 'T00:00:00+01:00');
  return age >= 0 && age < 30 * 86400000;
}

export function cabinetKeywords(url?: string, includeParts = false) {
  const c = cabinetRetail(url);
  if (!c) return '';
  return [
    c.seller,
    c.codes?.join(' '),
    c.config,
    c.softClose ? 'cichy domyk' : '',
    c.handles === false ? 'bez uchwytów' : '',
    includeParts ? c.parts?.map((p) => p.article).join(' ') : '',
  ]
    .filter(Boolean)
    .join(' ');
}

export function cabinetNote(url: string, now: number) {
  const c = cabinetRetail(url);
  if (!c) return;
  if (c.store === 'bricomarche') return 'Cenę i dostawę potwierdź w wybranym sklepie';
  if (c.verifySeller) return 'Potwierdź sprzedawcę i dostępność';
  if (c.store === 'castorama') {
    if (!c.seller) return;
    const free = c.freeShipping && retailCurrent(c, now);
    return 'Tylko online · ' + c.seller + (free ? ' · bezpłatna dostawa wg oferty' : '');
  }
  const days = c.leadDays;
  if (!retailCurrent(c, now)) return;
  if (days)
    return (
      'Dostawa wg karty · ' +
      days +
      (days > 1 && days < 5 ? ' dni robocze' : ' dni roboczych') +
      '. Koszt w koszyku sklepu'
    );
  if (c.pickupShown) return 'Na karcie widoczny odbiór w sklepie. Sprawdź dostawę';
  return 'Potwierdź termin i koszt dostawy';
}

export type CabinetKit = { cabinets: number; frontsWithoutHandles: number; parts: KitPart[] };
export function cabinetKit(lines: readonly { url?: string; quantity: number }[]): CabinetKit | undefined {
  const parts = new Map<string, KitPart>();
  let cabinets = 0,
    frontsWithoutHandles = 0;
  for (const l of lines) {
    const c = cabinetRetail(l.url);
    if (!c?.parts || !Number.isSafeInteger(l.quantity) || l.quantity < 1) continue;
    cabinets += l.quantity;
    if (c.handles === false) frontsWithoutHandles += (c.fronts ?? 0) * l.quantity;
    for (const p of c.parts) {
      const prior = parts.get(p.article);
      parts.set(p.article, { ...p, quantity: (prior?.quantity ?? 0) + l.quantity * p.quantity });
    }
  }
  if (!cabinets) return;
  return { cabinets, frontsWithoutHandles, parts: [...parts.values()] };
}

export const missingHandles = (count: number) =>
  'Fronty bez uchwytów · ' + count + ' szt. Uchwyty dobierz osobno.';
export function cabinetPackingList(kit: CabinetKit) {
  return [
    'W cenie szafek Delinia iD · liczba szafek ' + kit.cabinets,
    ...kit.parts.map((p) => p.quantity + ' szt. · ' + p.name + ' · nr ' + p.article),
    ...(kit.frontsWithoutHandles
      ? ['Fronty bez uchwytów · ' + kit.frontsWithoutHandles + ' szt. Uchwyty są osobną pozycją zakupów.']
      : []),
  ];
}
