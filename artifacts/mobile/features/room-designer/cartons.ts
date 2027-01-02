import { INSTALLATION_CARDS } from '@/data/designer-supplies';
import { SLAT_CARDS } from '@/data/designer-slat-panels';
import { tileCondition } from './tile-delivery';
import { panelCondition } from './panel-availability';
import { CLINKER_PACKS } from '@/data/designer-clinker';
import { STEGU_SUPPLIES, STEGU_WALLS } from '@/data/designer-stegu';
import { worktopByUrl, topSize } from './worktop-index';
import { handleByUrl } from './handle-index';
import { cabinetRetail, cabinetNote, retailBySku } from './retail-cabinets';
import { BRICO_CHECK_STOCK } from '@/data/designer-brico-review';
import { isWithdrawn, isWithdrawnCard } from './withdrawn-products';
import { currentSinkOffer, sinkOffers, sinkOffer } from './reviewed-sinks';
import { cabinetCurrent, cabinetOffers } from './reviewed-cabinets';
import { checkTapIds, shopOnlyTapIds, tapOffers, currentTapOffer } from './reviewed-bath-taps';
import { fridgePartner } from './fridge-delivery';
import { FRIDGES } from '@/data/designer-fridges';
import { WASHERS } from '@/data/designer-washers';
import { LM_HOME_DELIVERY } from '@/data/designer-lm-delivery';
import { checkCastStock, reviewedTiles, storeOnlyTiles } from './tile-offers';
import { radiatorBySku } from './radiators';
import { bedSellerByKey } from './bed-products';
import {CEILING_PAINTS} from '@/data/designer-ceiling-paints';
import {MURALS,PAPER_ROLLS} from '@/data/designer-murals';
import { LM_REVIEWED, LM_REVIEW_PARTIAL } from '@/data/designer-lm-reviewed';
import { LM_TILES, LM_PARTIAL } from '@/data/designer-lm-offers';
import { MK_TILES, MK_PARTIAL, MK_CHECK } from '@/data/designer-merkury-tiles';
import { CAST_CHECK, CAST_IN_STORE, CAST_PARTIAL } from '@/data/designer-cast-tiles';
import { CARTONS } from '@/data/designer-cartons';
import { parseProductLink } from './product-link';
import { dragon } from './cast-delivery';
import type { Store } from './store-finishes';
import type { DesignerRoomType } from '@/types/room-designer';

export type Carton = {
  sourceUrl: string;
  store: Store;
  sku: string;
  article?: string;
  onlineSeller?: string;
  referenceOnly?: true;
  brand?: string;
  series?: string;
  thickness?: number;
  irregular?: true;
  tablePack?: number;
  orderPack?: number;
  unitsPerCarton?: number;
  perPiecePLN?: number;
  name: string;
  image?: string;
  fetchedAt: string;
  currency: 'PLN';
  value?: number;
  priceM2?: number;
  pack?: number;
  unit?: 'szt.' | 'opak.';
  soldByPiece?: true;
  usage: 'both' | 'floor' | 'wall' | 'external' | 'unspecified';
  wet?: true;
  conflicting?: true;
  format?: readonly [number, number];
};
export const ALL_CARTONS = [...CARTONS, ...CAST_PARTIAL, ...MK_PARTIAL, ...LM_PARTIAL, ...LM_REVIEW_PARTIAL];
const reviewed = new Map(
  [...LM_REVIEWED, ...LM_REVIEW_PARTIAL].map((c) => ['store:leroymerlin:' + c.sku, c])
);
export function tileDetails(key: string) {
  return reviewed.get(key);
}
const unconfirmed = new Set(LM_REVIEW_PARTIAL.filter((c) => c.referenceOnly).map((c) => c.sku));
const sellers = new Map(
  [...LM_TILES, ...LM_PARTIAL, ...LM_REVIEWED, ...LM_REVIEW_PARTIAL].map((c) => [c.sku, c.onlineSeller])
);
for (const c of reviewedTiles) {
  if (c.store === 'leroymerlin' && c.onlineSeller) sellers.set(c.sku, c.onlineSeller);
}
for(const c of [...MURALS,...PAPER_ROLLS]) sellers.set(c.sku,c.seller);
// Older catalog entries sometimes lacked the partner's name. A confirmed
// marketplace seller must stay separate from the chain's own basket.
for (const offer of LM_HOME_DELIVERY) {
  if (offer.seller !== 'LEROY MERLIN' && !sellers.get(offer.sku)) sellers.set(offer.sku, offer.seller);
}
const unconfirmedPaintSellers=new Set<string>();
for(const c of CEILING_PAINTS){
  if(c.store!=='leroymerlin')continue;
  if(c.seller)sellers.set(c.sku,c.seller);
  else unconfirmedPaintSellers.add(c.sku);
}
export function checkPaintSeller(store?:string,sku?:string){
  return store==='leroymerlin' && !!sku && unconfirmedPaintSellers.has(sku);
}
// Product pages and catalogue rows use the same seller precedence. Pass the
// validated identity through the lookups, including alternate URL spellings.
type Link = ReturnType<typeof parseProductLink>;
function sellerOf(url: string | undefined, ref: Link) {
  const cabinetSeller = cabinetRetail(url)?.seller;
  if (cabinetSeller) return cabinetSeller;
  const sinkSeller = url && sinkOffers.get(url)?.seller;
  if (sinkSeller) return sinkSeller;
  if (!ref) return;
  if (ref.store === dragon.store && ref.sku === dragon.sku) return dragon.seller;
  return fridgePartner(ref.store, ref.sku)?.fridge.seller
    ?? bedSellerByKey('store:' + ref.store + ':' + ref.sku)
    ?? radiatorBySku(ref)?.seller
    ?? retailBySku(ref.store, ref.sku)?.seller
    ?? sinkOffer(ref.store, ref.sku)?.seller
    ?? (ref.store === 'leroymerlin' ? sellers.get(ref.sku) : undefined);
}

export function sellerFor(url?: string) {
  return sellerOf(url, url ? parseProductLink(url) : undefined);
}
const market = new Map<string, { article?: string; unitsPerCarton?: number; perPiecePLN?: number }>(
  [...MK_TILES, ...MK_PARTIAL].map((c) => ['store:merkurymarket:' + c.sku, c])
);
for (const c of cabinetOffers.values()) market.set('store:merkurymarket:' + c.sku, c);
const toConfirm = new Set(MK_CHECK.map((url) => parseProductLink(url)!.sku));
export function marketInfo(key?: string) {
  if (!key) return;
  if (key.startsWith('store:')) return market.get(key);
  const ref = parseProductLink(key);
  if (ref?.store === 'merkurymarket') return market.get('store:merkurymarket:' + ref.sku);
}
const stationary = new Set([...shopOnlyTapIds, ...[...CAST_IN_STORE, ...storeOnlyTiles].map((url) => parseProductLink(url)!.sku)]);
export function cartonContents(url: string | undefined, qty: number) {
  const handle = handleByUrl(url);
  const size = handle?.unit === 'opak.' ? handle.pieces : marketInfo(url)?.unitsPerCarton;
  if (!size || !Number.isInteger(qty) || qty < 1) return;
  return qty + ' opak. × ' + size + ' szt. = ' + qty * size + ' szt.';
}

function stationaryOnly(ref: Link) {
  return ref?.store === 'castorama' && stationary.has(ref.sku);
}
export function inStoreOnly(url?: string) {
  return stationaryOnly(url ? parseProductLink(url) : undefined);
}
const byKey = new Map(ALL_CARTONS.map((c) => ['store:' + c.store + ':' + c.sku, c]));
const uncertain = new Set([...checkCastStock, ...checkTapIds, ...CAST_CHECK.map((url) => parseProductLink(url)!.sku)]);
export function needsCardStockCheck(ref: { store: Store; sku: string }) {
  return (
    !!retailBySku(ref.store,ref.sku)?.verifySeller ||
    !!sinkOffer(ref.store, ref.sku)?.verifyStock ||
    (ref.store === 'bricomarche' && ref.sku === BRICO_CHECK_STOCK) ||
    (ref.store === 'merkurymarket' && toConfirm.has(ref.sku)) ||
    (ref.store === 'leroymerlin' && unconfirmed.has(ref.sku)) ||
    (ref.store === 'castorama' && uncertain.has(ref.sku))
  );
}
export function needsStockCheck(url?: string) {
  const ref = url && parseProductLink(url);
  return !!ref && needsCardStockCheck(ref);
}
// Keep time-sensitive starting rates out of saved product and search metadata.
const homeRates = new Map(LM_HOME_DELIVERY.map((p) => [p.sourceUrl, p]));
for (const c of [...WASHERS, ...FRIDGES]) {
  const minimum = c.kind === 'washer' ? c.washer.fromPLN : c.fridge.fromPLN;
  if (c.store !== 'leroymerlin' || minimum == null) continue;
  homeRates.set(c.sourceUrl, {
    sourceUrl: c.sourceUrl, store: c.store, sku: c.sku, fetchedAt: c.fetchedAt,
    seller: 'LEROY MERLIN', value: minimum, currency: 'PLN', mode: 'from',
  });
}
for (const c of SLAT_CARDS) {
  if(c.store!=='leroymerlin'||c.fromPLN==null) continue;
  homeRates.set(c.sourceUrl, {
    sourceUrl:c.sourceUrl, store:c.store, sku:c.sku, fetchedAt:c.fetchedAt,
    seller:'LEROY MERLIN', value:c.fromPLN, currency:'PLN', mode:'from',
  });
}
for (const c of CLINKER_PACKS) {
  homeRates.set(c.sourceUrl, {
    sourceUrl:c.sourceUrl, store:c.store, sku:c.sku, fetchedAt:c.fetchedAt,
    seller:'LEROY MERLIN', value:c.fromPLN, currency:'PLN', mode:'from',
  });
}
for (const c of [...STEGU_WALLS, ...STEGU_SUPPLIES]) {
  sellers.set(c.sku, c.seller);
  homeRates.set(c.sourceUrl, {
    sourceUrl:c.sourceUrl, store:c.store, sku:c.sku, fetchedAt:c.fetchedAt,
    seller:c.seller, value:c.fromPLN, currency:'PLN', mode:'from',
  });
}
for (const offer of INSTALLATION_CARDS) {
  if (offer.store !== 'leroymerlin' || offer.fromPLN == null) continue;
  homeRates.set(offer.sourceUrl, {
    sourceUrl: offer.sourceUrl, store: offer.store, sku: offer.sku, fetchedAt: offer.fetchedAt,
    seller:'LEROY MERLIN', value: offer.fromPLN, currency: 'PLN', mode: 'from',
  });
}
for (const offer of sinkOffers.values()) {
  if (offer.store !== 'leroymerlin' || offer.fromPLN == null) continue;
  homeRates.set(offer.sourceUrl, {
    sourceUrl: offer.sourceUrl, store: offer.store, sku: offer.sku, fetchedAt: offer.fetchedAt,
    seller: offer.seller ?? 'LEROY MERLIN', value: offer.fromPLN, currency: 'PLN', mode: 'from',
  });
}
for (const offer of tapOffers.values()) {
  if (offer.store === 'merkurymarket') {
    if (offer.state !== 'cart' && offer.state !== 'regional') toConfirm.add(offer.sku);
    continue;
  }
  if (offer.state === 'verify') {
    unconfirmed.add(offer.sku);
    continue;
  }
  if (offer.seller) sellers.set(offer.sku, offer.seller);
  homeRates.set(offer.sourceUrl, {
    sourceUrl: offer.sourceUrl, store: 'leroymerlin', sku: offer.sku, fetchedAt: offer.fetchedAt,
    seller: offer.seller ?? 'LEROY MERLIN',
    value: offer.fromPLN, currency: 'PLN', mode: 'from',
  });
}
export function homeDeliveryFrom(url: string, seller: string | undefined, now: number) {
  const offer = homeRates.get(url);
  if (!offer || offer.seller !== (seller ?? 'LEROY MERLIN')) return;
  const age = now - Date.parse(offer.fetchedAt + 'T00:00:00+01:00');
  return age >= 0 && age < 30 * 86400000 ? offer : undefined;
}
export function storeCondition(url?: string, now = Date.now()) {
  const panel=panelCondition(url,now) ?? tileCondition(url,now);
  if(panel && !isWithdrawn(url))return panel;
  const top=worktopByUrl(url);
  if(top)return [topSize(top), 'grubość '+top.thickness+' mm',top.onRequest?'na zamówienie':'',top.leadDays?'do '+top.leadDays+' dni roboczych':''].filter(Boolean).join(' · ');
  const handle = handleByUrl(url);
  if (handle) return [handle.pieces > 1 ? handle.pieces + ' szt. w opakowaniu' : '', handle.spacing ? 'Rozstaw otworów ' + handle.spacing.join(' lub ') + ' mm' : '', handle.frontMm ? 'Grubość frontu ' + handle.frontMm.join('–') + ' mm' : ''].filter(Boolean).join(' · ') || undefined;
  const retailNote = url && cabinetNote(url,now);
  if(retailNote && !isWithdrawn(url))return retailNote;
  const condition = productCondition(url);
  const cabinet = url && cabinetOffers.get(url);
  if(cabinet && cabinetCurrent(cabinet,now) && !condition)
    return (cabinet.onRequest ? 'Na zamówienie' : 'Realizacja') + ' · do ' + cabinet.leadDays + ' dni roboczych';
  const sink = url && sinkOffers.get(url);
  if (sink && sink.store === 'merkurymarket' && sink.leadDays && currentSinkOffer(sink, now) && !condition)
    return (sink.onRequest ? 'Na zamówienie' : 'Realizacja') + ' · do ' + sink.leadDays + ' dni roboczych';
  const tap = url && tapOffers.get(url);
  if (tap && tap.store === 'merkurymarket' && tap.state === 'cart' && tap.leadDays && currentTapOffer(tap, now) && !condition) {
    return (tap.onRequest ? 'Na zamówienie' : 'Realizacja') + ' · do ' + tap.leadDays + ' dni roboczych';
  }
  if (!url || !homeRates.has(url) || isWithdrawn(url) || inStoreOnly(url) || needsStockCheck(url)) return condition;
  const from = homeDeliveryFrom(url, sellerFor(url), now);
  if (!from) return condition;
  const note = from.value
    ? 'Wysyłka od ' + from.value.toFixed(2).replace('.', ',') + ' zł'
    : 'Możliwa bezpłatna wysyłka';
  const days = sink && sink.leadDays ? ' · ' + sink.leadDays + ' dni roboczych' : '';
  return (condition ? condition + '. ' : '') + note + days + ' wg karty z ' + from.fetchedAt.split('-').reverse().join('.');
}
export function productCondition(url?: string) {
  if (!url) return '';
  const ref = parseProductLink(url);
  if (ref ? isWithdrawnCard({ sourceUrl: url, store: ref.store, sku: ref.sku }) : isWithdrawn(url))
    return 'Oferta wycofana. Wybierz zamiennik w projekcie';
  const tap = url && tapOffers.get(url);
  if (tap && tap.state === 'package') return 'Opakowanie ' + tap.pieces + ' szt. Sprawdź możliwość zakupu na sztuki';
  if (tap && tap.store === 'merkurymarket' && tap.state === 'verify') {
    if (tap.noTransport) return 'Sprawdź możliwość i koszt dostawy w sklepie';
    return 'Chwilowo niedostępna wg karty z ' + tap.fetchedAt.split('-').reverse().join('.') + '. Sprawdź w sklepie';
  }
  const seller = sellerOf(url, ref);
  if (seller) return 'Tylko online · ' + seller;
  if (stationaryOnly(ref)) return 'Tylko w sklepie stacjonarnym';
  return ref && needsCardStockCheck(ref) ? 'Potwierdź dostępność w sklepie' : '';
}
export function cartonFor(key?: string) {
  if (!key) return;
  if (key.startsWith('store:')) return byKey.get(key);
  const ref = parseProductLink(key);
  if (ref) return byKey.get('store:' + ref.store + ':' + ref.sku);
}
export function cartonIssue(key: string, room: DesignerRoomType, target?: 'floor' | 'wall') {
  const c = cartonFor(key);
  if (!c) return;
  if (c.usage === 'external') return 'Sklep podaje wyłącznie zastosowanie zewnętrzne.';
  if (c.tablePack && c.orderPack)
    return (
      'Różny metraż paczki. Tabela podaje ' +
      String(c.tablePack).replace('.', ',') +
      ' m², a koszyk sklepu ' +
      String(c.orderPack).replace('.', ',') +
      ' m². Przed obmiarem potwierdź metraż w sklepie.'
    );
  if (c.conflicting)
    return 'Niespójne dane o wymiarach, metrażu lub cenie. Sprawdź je w sklepie przed zakupem.';
  if (room === 'lazienka' && !c.wet) return 'Brak potwierdzenia do pomieszczeń wilgotnych.';
  if (target === 'floor' && c.usage === 'wall') return 'Sklep podaje zastosowanie na ścianie.';
  if (target === 'wall' && c.usage === 'floor') return 'Sklep podaje zastosowanie na podłodze.';
}
export function cartonNotice(c: Carton) {
  const use =
    c.usage === 'both'
      ? 'Na ścianę i podłogę'
      : c.usage === 'wall'
        ? 'Na ścianę'
        : c.usage === 'floor'
          ? 'Na podłogę'
          : 'Sprawdź przeznaczenie w sklepie';
  return (
    use +
    (c.format ? ' · wymiary z tabeli sklepu.' : '.') +
    (c.soldByPiece ? ' Sprawdź powierzchnię jednej sztuki.' : ' Sprawdź wymiary i metraż na kartonie.')
  );
}
