import { applianceSeller, applianceShippingDate } from './appliance-delivery';
import { dragon, estimateCastTiles, freeDragon, castTariffUrl, type CastEstimate } from './cast-delivery';
import { kitDelivery, marketBag, type TileKit } from './tile-adhesive';
import { tileRate, tileDelivery, type TileCharge, type TileShipment } from './tile-delivery';
import { TRIM_BASKETS } from '@/data/designer-trim-delivery';
import { marketTrim } from '@/data/designer-linerio';
import { PANEL_BASKETS } from '@/data/designer-panel-delivery';
import { marketPanel } from './panel-availability';
import { ADHESIVE_BASKETS } from '@/data/designer-adhesive-delivery';
import { worktopById } from './worktop-index';
import { WORKTOP_BASKETS } from '@/data/designer-worktop-delivery';
import { handleById } from './handle-index';
import { HANDLE_BASKETS } from '@/data/designer-handle-delivery';
import type { RetailBasket } from './reviewed-cabinets';
import { retailBySku, retailCurrent } from './retail-cabinets';
import { HEAT_CARDS } from '@/data/designer-radiators';
import { currentTapOffer, marketTap } from './reviewed-bath-taps';
import { currentSinkOffer, sinkOffer } from './reviewed-sinks';
import { marketCabinet, cabinetCurrent } from './reviewed-cabinets';
import { cityPaintDelivery,containsWhitePaint } from './white-delivery';
import { PAINT_BASKETS } from '@/data/designer-paint-delivery';
import { PAINT_CARDS } from '@/data/designer-paint-tools';
import { checkedCheckout, nationalCabinets, preferShipping, separateMixer } from './cabinet-delivery';
import { sharedTapCourier, type TapParcel } from './tap-parcel';
import { FIXTURE_DELIVERY } from '@/data/designer-fixture-delivery';
import { BED_MANUAL, BED_MODELS, BED_PARTS } from '@/data/designer-bedroom';
import type { Store } from './store-finishes';

// Derived from https://download.geonames.org/export/zip/PL.zip (GeoNames, CC BY 4.0).
// Only postcode → retail delivery area is retained. The search runs on the device.
export const geoSource = 'https://www.geonames.org/';
export const geoLicense = 'https://creativecommons.org/licenses/by/4.0/';
export const deliveryInfo: Record<Store, string> = {
  castorama: castTariffUrl,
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
  combined?: TapParcel;
  cast?: CastEstimate;
  freeOfferAt?: string;
  freeSingleOnly?: boolean;
  split?: { sink: number; rest: number };
  orders?: number;
  checkoutAt?: string;
  checkoutMode?: 'courier' | 'bulky' | 'panel';
  tile?: TileShipment;
  tileKit?: TileKit;
  panelQuantity?: number;
  trimBasket?: boolean;
  paintBasket?: boolean;
  paintCityAt?: string;
  panelOrders?: { sku: string; quantity: number; grosze: number }[];
  comparedCheckout?: number;
  mixerFee?: number;
  handleFee?: number;
  worktopFee?: number;
  courierSaving?: number;
  area?: string;
  reason:
    | 'free'
    | 'bulky'
    | 'courier'
    | 'area'
    | 'unknown'
    | 'choose'
    | 'missing'
    | 'expired'
    | 'pickup'
    | 'other'
    | 'stationary'
    | 'marketplace'
    | 'stock'
    | 'seller';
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

export type Destination = { postcode: string; area?: string; now: number };
type Parcel = { outsideOffer?: boolean; sku?: string; url?: string; conflict?: boolean; entered?: boolean; quantity: number; unit: string; amount?: number; tileCharge?: TileCharge; catalogBag?: boolean };
const rates = new Map<
  string,
  {
    fetchedAt: string;
    seller?: string;
    regional?: boolean;
    freeShipping?: boolean;
    bulkyPLN?: number;
    singlePLN?: number;
    zamosc?: true;
  }
>(
  [...FIXTURE_DELIVERY, ...BED_MODELS, ...BED_PARTS, ...BED_MANUAL, ...HEAT_CARDS].map(
    (p) => [p.store + ':' + p.sku, p] as const
  )
);
const servedCities = new Set([
  'Bielsko-Biała',
  'Chrzanów',
  'Cieszyn',
  'Dębica',
  'Jarosław',
  'Jasło',
  'Kielce',
  'Kraków',
  'Krosno',
  'Mielec',
  'Nowy Sącz',
  'Nowy Targ',
  'Tychy',
  'Rybnik',
  'Rzeszów',
  'Sanok',
  'Tarnobrzeg',
  'Tarnów',
  'Żywiec',
]);
// Some public cart quotes are for an exact quantity of handles or for handles
// and fixtures together. A one-piece tariff alone says nothing about a pack.
const marketHandle = (p: Pick<Parcel, 'sku'>) => handleById('store:merkurymarket:' + p.sku);
const byHandle = new Map<string, RetailBasket[]>();
for (const quote of HANDLE_BASKETS) {
  for (const product of quote.products) {
    const card = marketHandle(product);
    if (!card || card.fetchedAt !== quote.fetchedAt || card.value !== product.unitPLN) continue;
    const entries = byHandle.get(card.sku) ?? [];
    entries.push(quote);
    byHandle.set(card.sku, entries);
  }
}

// A courier price for one model and quantity is not a tariff for another
// pack. Pool identical codes, including lines shared by several rooms.
const panelQuotes = new Map<string, RetailBasket[]>();
for (const quote of PANEL_BASKETS) {
  if (quote.products.length !== 1) continue;
  const product = quote.products[0];
  const card = marketPanel(product.sku);
  if (!card || card.value !== product.unitPLN) continue;
  const entries = panelQuotes.get(product.sku) ?? [];
  entries.push(quote);
  panelQuotes.set(product.sku, entries);
}

function panelDelivery(
  local: DeliveryEstimate,
  lines: readonly Parcel[],
  subtotal: number,
  now: number
): DeliveryEstimate {
  const groups = new Map<string, { quantity: number; amount: number }>();
  let total = 0;
  for (const p of lines) {
    const c = marketPanel(p.sku);
    if (
      !c ||
      p.unit !== 'szt.' ||
      !Number.isSafeInteger(p.quantity) ||
      p.quantity < 1 ||
      p.amount !== Math.round(c.value * 100) * p.quantity
    )
      return local;
    const group = groups.get(c.sku) ?? { quantity: 0, amount: 0 };
    group.quantity += p.quantity;
    group.amount += p.amount;
    groups.set(c.sku, group);
    total += p.amount;
  }
  if (total !== subtotal || groups.size > 2) return local;
  const panelOrders: NonNullable<DeliveryEstimate['panelOrders']> = [];
  for (const [sku, group] of groups) {
    const { quantity, amount } = group;
    const fee = checkedCheckout(
      [{ sku, quantity, unit: 'szt.', amount }],
      amount,
      now,
      panelQuotes.get(sku) ?? []
    );
    if (groups.size === 1) {
      let best = preferShipping(local, fee);
      // Only offer a split when the full order was quoted and two separately
      // confirmed checkouts for exactly this model beat the best single rate.
      if (fee?.grosze && best.grosze) {
        const rates = panelQuotes.get(sku)!;
        const unit = amount / quantity;
        const part = (n: number) =>
          checkedCheckout([{ sku, quantity: n, unit: 'szt.', amount: unit * n }], unit * n, now, rates)
            ?.grosze;
        for (const row of rates) {
          const a = row.products[0].quantity,
            b = quantity - a;
          if (a > b) continue;
          const first = part(a),
            second = part(b);
          if (first == null || second == null || first + second >= best.grosze!) continue;
          best = {
            reason: 'courier',
            orders: 2,
            grosze: first + second,
            comparedCheckout: best.comparedCheckout ?? best.grosze,
            panelOrders: [
              { sku, quantity: a, grosze: first },
              { sku, quantity: b, grosze: second },
            ],
          };
        }
      }
      return best.grosze == null ? best : { ...best, panelQuantity: quantity };
    }
    if (fee?.grosze == null) return local;
    panelOrders.push({ sku, quantity, grosze: fee.grosze });
  }
  return preferShipping(local, {
    reason: 'courier',
    orders: 2,
    grosze: panelOrders.reduce((sum, o) => sum + o.grosze, 0),
    panelOrders,
  });
}

const marketPaint = new Map(PAINT_CARDS.filter(c => c.store === 'merkurymarket').map(c => [c.sku,c]));
const marketTop = (p: Parcel) => worktopById('store:merkurymarket:' + p.sku);
export function groupDelivery(
  store: Store | undefined,
  subtotal: number,
  missing: boolean,
  settings: { postcode: string; area?: string; pickup?: boolean },
  pending: readonly Parcel[],
  now: number,
  seller?: string
): DeliveryEstimate {
  if (store === 'merkurymarket' && !settings.pickup && containsWhitePaint(pending)) {
    if (seller) return { reason: 'marketplace' };
    const zone = localZone(settings.postcode, settings.area);
    if (!zone) return { reason: postcodeAreas(settings.postcode).length>1 ? 'choose' : 'unknown' };
    if (missing) return { reason:'missing' };
    if (!tariffValid(now)) return { reason:'expired' };
    return cityPaintDelivery(pending,subtotal,zone,now);
  }
  let best = quoteGroup(store, subtotal, missing, settings, pending, now, seller);
  if (
    store !== 'merkurymarket' ||
    seller ||
    settings.pickup ||
    missing ||
    best.reason === 'expired' ||
    best.reason === 'stock' ||
    !tariffValid(now) ||
    !localZone(settings.postcode, settings.area) ||
    !Number.isSafeInteger(subtotal) ||
    subtotal <= 0
  )
    return best;

  // Match a whole, observed paint order. The checkout sells the roller set
  // as one kpl. and tape/film by the piece. Don't extend it to other goods.
  if (pending.length && pending.every(p => p.sku && marketPaint.has(p.sku))) {
    const units: Parcel[] = [];
    for (const p of pending) {
      const card = marketPaint.get(p.sku!)!;
      if (card.unit !== p.unit || card.sourceUrl !== p.url || p.entered || p.conflict || p.outsideOffer)
        return best;
      units.push({ ...p, unit: 'szt.' });
    }
    const fee = checkedCheckout(units, subtotal, now, PAINT_BASKETS);
    return fee ? preferShipping(best, { ...fee, paintBasket: true }) : best;
  }
  if (pending.length && pending.every((p) => tileRate(p.sku)))
    return tileDelivery(best, pending, subtotal, now);

  if (pending.some((p) => tileRate(p.sku)) && pending.some((p) => marketBag(p.sku)) &&
      pending.every((p) => tileRate(p.sku) || marketBag(p.sku))) {
    // Recursion is only over the two strictly smaller, disjoint groups.
    return kitDelivery(best, pending, subtotal, now, (lines, amount) =>
      groupDelivery(store, amount, false, settings, lines, now));
  }

  if (pending.some((p) => marketTrim(p.sku))) {
    // A single end piece is sold with its own courier tariff. A pair, or
    // trims shipped with panels, needs an exact whole-cart observation.
    const single = pending.length === 1 ? marketTrim(pending[0].sku) : undefined;
    if (
      single?.singlePLN &&
      pending[0].unit === single.unit &&
      pending[0].quantity === 1 &&
      pending[0].amount === subtotal &&
      subtotal === Math.round(single.value * 100)
    ) {
      return preferShipping(best, { reason: 'courier', grosze: Math.round(single.singlePLN * 100) });
    }
    const fee = checkedCheckout(pending, subtotal, now, TRIM_BASKETS);
    return fee ? preferShipping(best, { ...fee, trimBasket: true }) : best;
  }
  if (pending.length && pending.every((p) => marketPanel(p.sku)))
    return panelDelivery(best, pending, subtotal, now);

  // The installation plan calls an Atlas bag "worek" while the retailer
  // sells it as one piece. This conversion is specific to these two SKUs.
  if (
    pending.length &&
    pending.every(
      (p) => (p.sku === '59114' || p.sku === '59115') && (p.unit === 'worek' || p.unit === 'szt.')
    )
  ) {
    const bags = pending.map((p) => ({ ...p, unit: 'szt.' }));
    return preferShipping(best, checkedCheckout(bags, subtotal, now, ADHESIVE_BASKETS));
  }

  for (const kind of ['handleFee', 'worktopFee'] as const) {
    const find = kind === 'handleFee' ? marketHandle : marketTop;
    const items = pending.filter(find);
    if (
      !items.length ||
      items.some((p) => {
        const c = find(p)!;
        return (
          !cabinetCurrent(c, now) ||
          p.unit !== c.unit ||
          !Number.isSafeInteger(p.quantity) ||
          p.quantity < 1 ||
          p.amount !== Math.round(c.value * 100) * p.quantity
        );
      })
    )
      continue;
    const observations = kind === 'handleFee' ? byHandle.get(items[0].sku!) : WORKTOP_BASKETS;
    if (observations) best = preferShipping(best, checkedCheckout(pending, subtotal, now, observations));
    if (items.length === pending.length || best.grosze === 0) continue;
    // Keep each side intact and strictly smaller. A threshold applies to its own
    // order only. Show a split only if both complete orders have one known rate.
    const rest = pending.filter((p) => !find(p));
    const amount = items.reduce((sum, p) => sum + p.amount!, 0);
    if (
      amount >= subtotal ||
      rest.some((l) => l.amount == null || !Number.isSafeInteger(l.amount) || l.amount <= 0) ||
      rest.reduce((sum, p) => sum + p.amount!, 0) !== subtotal - amount
    )
      continue;
    const first = groupDelivery(store, amount, false, settings, items, now);
    if (first.grosze == null || (first.orders ?? 1) !== 1) continue;
    const second = groupDelivery(store, subtotal - amount, false, settings, rest, now);
    if (second.grosze == null || (second.orders ?? 1) !== 1) continue;
    best = preferShipping(best, {
      reason: 'courier',
      orders: 2,
      grosze: first.grosze + second.grosze,
      [kind]: first.grosze,
    });
  }
  return best;
}

function quoteGroup(
  store: Store | undefined,
  subtotal: number,
  missing: boolean,
  settings: { postcode: string; area?: string; pickup?: boolean },
  pending: readonly Parcel[],
  now: number,
  seller?: string
): DeliveryEstimate {
  const { postcode, area, pickup } = settings;
  const zone = localZone(postcode, area);
  const complete =
    pending.length > 0 &&
    pending.every((p) => Number.isSafeInteger(p.quantity) && p.quantity > 0 && p.unit === 'szt.');
  if (seller) {
    if (store === 'castorama' && complete && !pickup && !missing && zone &&
        pending.reduce((sum,p)=>sum+(p.amount??NaN),0)===subtotal) {
      // A promotion on a single unit cannot price a combined order, even
      // when the seller advertises each device separately with free shipping.
      const dates = pending.map(p=>!p.entered && !p.conflict && !p.outsideOffer &&
        applianceSeller(store,p.sku)===seller && p.amount!=null &&
        applianceShippingDate(store,p.url,p.sku,p.amount/p.quantity,now));
      const first=dates[0];
      if(first && dates.every(Boolean)) {
        if(pending.length===1 && pending[0].quantity===1) return {reason:'courier',grosze:0,freeOfferAt:first};
        return {reason:'marketplace',freeSingleOnly:true};
      }
    }
    if (store === dragon.store && seller === dragon.seller && !pickup && !missing && zone &&
        freeDragon(pending, subtotal, now)) return { reason: 'courier', grosze: 0, freeOfferAt: dragon.fetchedAt };
    if (
      !pickup &&
      store === 'castorama' &&
      complete &&
      pending.every((p) => {
        const cabinet = retailBySku(store, p.sku);
        if (cabinet)
          return (
            !missing &&
            Number.isSafeInteger(subtotal) &&
            subtotal > 0 &&
            cabinet.seller === seller &&
            cabinet.freeShipping &&
            retailCurrent(cabinet, now) &&
            cabinet.value != null &&
            p.amount === Math.round(cabinet.value * 100) * p.quantity
          );
        const card = rates.get(store + ':' + p.sku);
        return card?.seller === seller && card.freeShipping && card.fetchedAt === tariffChecked;
      })
    ) {
      if (!zone) return { reason: postcodeAreas(postcode).length > 1 ? 'choose' : 'unknown' };
      return tariffValid(now) ? { reason: 'free', grosze: 0 } : { reason: 'expired' };
    }
    return { reason: 'marketplace' };
  }
  let local = estimateDelivery(store, subtotal, missing, postcode, area, pickup, now);
  if (!pickup && store === 'castorama' && zone && !missing && local.grosze == null) {
    const cast = estimateCastTiles(pending, subtotal, now);
    if (cast) return { ...local, cast };
  }
  if (pickup || store !== 'merkurymarket' || !zone || !pending.length) return local;
  const quantities = new Map<string, number>();
  for (const p of pending) {
    const tile = tileRate(p.sku);
    if (tile) {
      // The national observation has its own date. A valid local truck
      // tariff can still apply outside the observation's validity period.
      if (!tariffValid(now)) return { reason: 'expired' };
      if (p.unit !== 'opak.' || !Number.isSafeInteger(p.quantity) || p.quantity < 1)
        return { reason: 'unknown' };
      const count = (quantities.get(tile.sku) ?? 0) + p.quantity;
      if (count > tile.maxOrder) return { reason: 'stock' };
      quantities.set(tile.sku, count);
      continue;
    }
    const trim = marketTrim(p.sku);
    const c = trim ?? marketPanel(p.sku);
    if (!c) continue;
    if (!tariffValid(now) || !cabinetCurrent(c, now)) return { reason: 'expired' };
    if (missing || !Number.isSafeInteger(subtotal) || subtotal <= 0) return { reason: 'missing' };
    if (p.unit !== 'szt.' || !Number.isSafeInteger(p.quantity) || p.quantity < 1)
      return { reason: 'unknown' };
    const n = (quantities.get(c.sku) ?? 0) + p.quantity;
    if (n > c.maxOrder!) return { reason: 'stock' };
    quantities.set(c.sku, n);
    // The panel cards list 19 cities. The general tariff also lists Zamość.
    if (!servedCities.has(zone) && !regions.has(zone) && !(trim && zone === 'Zamość')) local = { reason: 'unknown' };
  }
  const tops = pending.filter(marketTop);
  if (tops.length) {
    if (!tariffValid(now) || tops.some((p) => !cabinetCurrent(marketTop(p)!, now)))
      return { reason: 'expired' };
    if (missing || !Number.isSafeInteger(subtotal) || subtotal <= 0) return { reason: 'missing' };
    if (tops.some((p) => p.unit !== 'szt.' || !Number.isSafeInteger(p.quantity) || p.quantity < 1))
      return { reason: 'unknown' };
    if (
      tops.some((p) => !marketTop(p)!.regional) ||
      !(servedCities.has(zone) || regions.has(zone) || zone === 'Zamość')
    )
      local = { reason: 'unknown' };
    const p = tops[0],
      c = marketTop(p)!;
    if (
      pending.length === 1 &&
      p.quantity === 1 &&
      c.bulkyPLN &&
      p.amount === subtotal &&
      subtotal === Math.round(c.value * 100)
    ) {
      return preferShipping(local, { reason: 'bulky', grosze: Math.round(c.bulkyPLN * 100) });
    }
  }
  const hardware = pending.flatMap((p) => {
    const c = marketHandle(p);
    return c ? [{ p, c }] : [];
  });
  if (hardware.length) {
    if (!tariffValid(now) || hardware.some(({ c }) => !cabinetCurrent(c, now))) return { reason: 'expired' };
    if (missing || !Number.isSafeInteger(subtotal) || subtotal <= 0) return { reason: 'missing' };
    if (hardware.some(({ p, c }) => p.unit !== c.unit || !Number.isSafeInteger(p.quantity) || p.quantity < 1))
      return { reason: 'unknown' };
    if (
      hardware.some(({ c }) => !c.regional) ||
      !(servedCities.has(zone) || regions.has(zone) || zone === 'Zamość')
    )
      local = { reason: 'unknown' };
    const { p, c } = hardware[0];
    if (
      pending.length === 1 &&
      p.quantity === 1 &&
      c.singlePLN &&
      p.amount === subtotal &&
      subtotal === Math.round(c.value * 100)
    )
      return preferShipping(local, { reason: 'courier', grosze: Math.round(c.singlePLN * 100) });
  }
  const cabinets = pending.filter((l) => marketCabinet(l.sku));
  if (cabinets.length) {
    if (!tariffValid(now) || cabinets.some((l) => !cabinetCurrent(marketCabinet(l.sku)!, now)))
      return { reason: 'expired' };
    if (missing || !Number.isSafeInteger(subtotal) || subtotal <= 0) return { reason: 'missing' };
    if (cabinets.some((l) => l.unit !== 'szt.' || !Number.isSafeInteger(l.quantity) || l.quantity < 1))
      return { reason: 'unknown' };
    if (
      cabinets.some((l) => !marketCabinet(l.sku)!.regional) ||
      !(servedCities.has(zone) || regions.has(zone) || zone === 'Zamość')
    )
      local = { reason: 'unknown' };
  }
  const sinks = pending.flatMap((line) => {
    const offer = sinkOffer(store, line.sku);
    return offer ? [{ line, offer }] : [];
  });
  if (sinks.length) {
    if (!tariffValid(now) || sinks.some(({ offer }) => !currentSinkOffer(offer, now)))
      return { reason: 'expired' };
    if (missing || subtotal <= 0 || !Number.isSafeInteger(subtotal)) return { reason: 'missing' };
    if (
      sinks.some(
        ({ line, offer }) =>
          line.unit !== offer.unit ||
          !Number.isSafeInteger(line.quantity) ||
          line.quantity < 1 ||
          !offer.singlePLN ||
          offer.verifyStock
      )
    )
      return { reason: 'unknown' };
    // Not all basins support the store's regional truck. A national-only
    // basin must not grant the whole kitchen a cheap city delivery.
    if (
      sinks.some(({ offer }) => !offer.regional) ||
      !(servedCities.has(zone) || regions.has(zone) || zone === 'Zamość')
    )
      local = { reason: 'unknown' };
    const { line, offer } = sinks[0];
    if (cabinets.length) local = preferShipping(local, nationalCabinets(pending, subtotal, now));
    if (sinks.length === 1 && line.quantity === 1) {
      // The sink may already be included in a verified cabinet checkout.
      // Compare sending just the mixer separately before splitting off the sink.
      if (cabinets.length && cabinets.length + 2 === pending.length) {
        const mixer = pending.find((p) => p !== line && !marketCabinet(p.sku));
        const mixerFee = mixer && separateMixer(mixer, now);
        if (mixerFee && mixer?.amount != null && mixer.amount > 0 && mixer.amount < subtotal) {
          const rest = nationalCabinets([...cabinets, line], subtotal - mixer.amount, now);
          if (rest?.checkoutAt && rest.grosze != null) {
            local = preferShipping(local, {
              reason: 'courier',
              grosze: rest.grosze + mixerFee,
              orders: 2,
              mixerFee,
            });
          }
        }
      }
      const bulky = (offer.bulkyPLN ?? Infinity) < offer.singlePLN!;
      const sink = Math.round((bulky ? offer.bulkyPLN! : offer.singlePLN!) * 100);
      if (pending.length === 1 && sink < (local.grosze ?? Infinity))
        return { reason: bulky ? 'bulky' : 'courier', grosze: sink };
      // When the shop does not quote a combined parcel, compare one shared
      // truck against two explicitly separate checkouts, never a guessed box.
      if (
        pending.length > 1 &&
        sink < (local.grosze ?? Infinity) &&
        line.amount != null &&
        Number.isSafeInteger(line.amount) &&
        line.amount > 0 &&
        line.amount < subtotal
      ) {
        const remaining = pending.filter((p) => p !== line);
        const second = groupDelivery(store, subtotal - line.amount, false, settings, remaining, now);
        const rest = second.grosze;
        if (rest != null && !second.combined)
          return preferShipping(local, {
            reason: 'courier',
            grosze: sink + rest,
            split: { sink, rest },
            orders: 1 + (second.orders ?? 1),
            ...(second.mixerFee ? { mixerFee: second.mixerFee } : {}),
          });
      }
    }
  }
  if (cabinets.length && !sinks.length) {
    local = preferShipping(local, nationalCabinets(pending, subtotal, now));
    if (cabinets.length === pending.length) return local;
    if (cabinets.length + 1 === pending.length) {
      const other = pending.find((l) => !marketCabinet(l.sku))!;
      const mixerFee = separateMixer(other, now);
      if (mixerFee && other.amount != null && other.amount > 0 && other.amount < subtotal) {
        const second = groupDelivery(store, subtotal - other.amount, false, settings, cabinets, now);
        if (second.grosze != null)
          return preferShipping(local, {
            reason: 'courier',
            grosze: second.grosze + mixerFee,
            orders: (second.orders ?? 1) + 1,
            mixerFee,
          });
      }
    }
  }
  // Use the separate parcel tariff only when we can fit the entire order.
  // Otherwise keep the single-item rule or the local quote.
  if (complete && !missing && (pending.length > 1 || pending[0].quantity > 1) && tariffValid(now)) {
    const shared = sharedTapCourier(pending, subtotal, now);
    if (shared && shared.grosze < (local.grosze ?? Infinity)) return shared;
  }
  const tap =
    complete && pending.length === 1 && pending[0].quantity === 1 ? marketTap(pending[0].sku) : undefined;
  if (tap?.store === 'merkurymarket' && tap.state === 'cart' && !missing && subtotal > 0) {
    if (!tariffValid(now)) return { reason: 'expired' };
    const fee = Math.round(tap.singlePLN * 100);
    if (currentTapOffer(tap, now) && (fee > 0 || subtotal > 650000) && fee < (local.grosze ?? Infinity))
      return { reason: tap.singlePLN === 99 ? 'bulky' : 'courier', grosze: fee };
  }
  const cards = pending.map((p) => rates.get(store + ':' + p.sku));
  if (!cards.some(Boolean)) return local;
  if (!tariffValid(now)) return { reason: 'expired' };
  if (
    local.reason === 'area' &&
    (servedCities.has(zone) ||
      regions.has(zone) ||
      (zone === 'Zamość' &&
        cards.every(
          (c, i) =>
            c?.zamosc || sinkOffer(store, pending[i].sku)?.regional || marketCabinet(pending[i].sku)?.regional
        ))) &&
    cards.every((c) => !c || (c.regional && c.fetchedAt === tariffChecked))
  )
    return local;
  const single = cards[0];
  if (
    complete &&
    pending.length === 1 &&
    pending[0].quantity === 1 &&
    single?.singlePLN &&
    single.fetchedAt === tariffChecked
  )
    return { reason: 'courier', grosze: single.singlePLN * 100 };
  if (complete && cards.every((c) => c?.bulkyPLN && c.fetchedAt === tariffChecked)) {
    const grosze = pending.reduce((sum, p, i) => sum + cards[i]!.bulkyPLN! * p.quantity * 100, 0);
    if (Number.isSafeInteger(grosze)) return { reason: 'bulky', grosze };
  }
  return local.reason === 'area' ? { reason: 'unknown' } : local;
}
