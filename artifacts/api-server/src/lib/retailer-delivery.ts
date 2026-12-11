import {quoteRelayEnabled,quoteThroughRelay} from './quote-relay-client';
import {quoteEtak} from './etak-delivery';
import {quoteElmas,elmasNationalBasketKey} from './elmas-delivery';
import {budujNationalBasketKey} from './buduj-national-cache';
import {shoperFloatingPointUnit} from './shoper-metres';
import {selectRealbudMp75lDelivery} from './knauf-plasters';
import {quoteChemia} from './chemia-delivery';
import {quoteEwinyl} from './ewinyl';
import {quoteDekorator} from './dekorator';
import {quoteAlnar} from './alnar';
import {quoteFugi} from './fugi';
import {quoteArsen} from './arsen';
import {quoteMlazienka} from './mlazienka';
import {quoteIntegra} from './integra';
import { createHash } from 'node:crypto';
import type { BasketQuoter, DeliveredStoreBasket, DeliveryQuoteResult } from '../../../../lib/pricing-service/src/delivery';
import { RETAIL_SOURCES } from './retail-catalog';
import { AnonymousShop, MAX_RETAIL_PACKAGES, retailerRequestBudget } from './retailer-http';
import { quoteBuduj24, quoteSewera, createCheckoutPageReader } from './retailer-checkouts';
import { shoperProductId, confirmShoperPurchaseUnit } from './retail-pages';
import { quoteCezar } from './cezar-delivery';
import {quoteDekork} from './dekork';
import { QuoteQueue } from './quote-queue';
import { quoteTopboden } from './topboden-delivery';
import { quotePrestashop } from './prestashop-delivery';
import { quoteCertusoft } from './certusoft-delivery';
import { quoteModna } from './modna-delivery';
import { quoteFolnet } from './folnet-delivery';
import { quoteKronosfera } from './kronosfera-delivery';
import { quoteSkyshop } from './skyshop-delivery';
import { quoteAbud } from './abud-delivery';
import { quoteIrbud } from './irbud-woo';
import { quotePati } from './pati-woo';
import { quoteBudshop } from './budshop-woo';
import { quoteKowalczyk } from './kowalczyk-magento';
import { quoteIzosystems } from './izosystems-delivery';
import { quoteUnimet } from './unimet-delivery';
import {quoteBmb} from './bmb';
import {quoteKronodom} from './kronodom-delivery';
import {createRetailerConnectionGuard,type RetailerConnectionGuard} from './retailer-connection';

// Public anonymous storefront APIs, the same paths used by these shop frontends.
// source: https://dcsaascdn.net/js/front-api-1.5.0.min.js
const ORIGINS: Readonly<Record<string, string>> = {
  // source: https://sklep.instato.pl/pl/static/czas-i-koszty-dostawy.html
  // source: https://arenalazienek.pl/pl/p/Polsyfon-umywalkowy-MCALPINE-niski%2C-bialy-WHB1-32/57988
  Instato:'https://sklep.instato.pl','Arena Łazienek':'https://arenalazienek.pl',
  // source: https://plejadatapet.pl/pl/p/Klej-do-tapet-Direct-200g-Metylan/825
  // source: https://swiatsieklei.pl/pl/p/METYLAN-Normal-125g-klej-do-tapet-24122/101
  'Plejada Tapet': 'https://plejadatapet.pl', 'Świat Się Klei': 'https://swiatsieklei.pl',
  // source: https://matiw.pl/pl/p/Arkusz-papier-scierny-Klingspor-230x280mm-PL28C-P180-50szt/25771
  Matiw: 'https://matiw.pl',
  // source: https://kim24.pl/Kolek-szybki-montaz-kolnierz-6x40-KOELNER
  KIM24: 'https://kim24.pl',
  'Z prądem': 'https://zpradem.pl', 'Elektro-Hurt': 'https://sklep.ehw.com.pl',
  'Rab-Dom': 'https://www.rabdom.pl', Realbud: 'https://realbud.com', Zino: 'https://sklep.zino.pl', Prescot: 'https://www.prescot.com.pl',
  WinBud: 'https://winbud24.pl', 'Dam-Bud': 'https://salonbudowlanydambud.pl', 'Plus-Market': 'https://www.plus-market.pl',
  // source: https://www.mensura.pl/zestaw-do-ukladania-paneli-wolfcraft-6931000
  // source: https://ebardo.pl/pl/p/Folia-paroizolacyjna-Conpar-0%2C2mm-2mx50m/86
  eBardo: 'https://ebardo.pl', Mensura: 'https://www.mensura.pl', KELOT: 'https://listwy.sklep.pl', LiderzyCen: 'https://liderzycen.pl', TGS: 'https://tgs.pl',
  // source: https://lobo.pl/dulux-rapidry-farba-do-drewna-metalu-pcv-mat-bialy-1l
  Lobo: 'https://lobo.pl',
  // Native anonymous baskets checked 2026-11-02; courier for Poland, not a postcode quote.
  // source: https://www.sklepdecowant.pl/pl/p/ATLAS-HYDROBAND-3G-tasma-uszczelniajaca-125-mm-10-m/370
  Decowant: 'https://www.sklepdecowant.pl',
};
const TTL = 10 * 60_000;

function unavailableReason(store: string): string | undefined {
  const sources = RETAIL_SOURCES.filter(source=>source.store===store);
  if(sources.some(source=>source.pickupOnly))return 'retailer_transport_quote_required';
  if(sources.some(source=>source.marketplaceSeller))return 'retailer_access_required';
  if (sources.length && sources.every(source=>source.format === 'betterial')) return 'retailer_transport_quote_required';
  // This checkout requests customer/address fields before shipping selection.
  // The footer's 16/21 PLN is not a postcode/basket quote.
  // source: https://sklep.tokmet.pl/buyall.php
  if (sources.length && sources.every(source=>source.format === 'qshop')) return 'address_required';
  // The anonymous basket has a provisional shipping amount, but the checkout
  // requires customer/contact details before selecting a destination/carrier.
  // That amount is not a confirmed home-delivery quote for the user's postcode.
  // source: https://marbet24.pl/zamowienie
  if (store === 'Marbet24') return 'customer_details_required';
  // Actual anonymous cart explicitly excludes shipping and directs to customer
  // details. A banner about selected categories' free delivery is not a quote.
  // source: https://bat.pl/checkout/cart
  // source: https://bat.pl/Dla-kupujacych/Wysylka/
  if (store === 'BAT') return 'customer_details_required';
  if (sources.length && sources.every(source=>source.disabledReason)) return sources[0].disabledReason;
  if (ORIGINS[store] || ['Dekork','Sewera','Buduj24','Cezar','TopBoden','Eelektryka','HIPPER','Modna Łazienka','Folnet','Kronosfera','Kronodom','Centrum Matbud','ABUD','IRBUD','Pati Art Studio','Budshop24','E-Kowalczyk','Unimet','Izosystems','BMB Technologie','Integra Bielińscy','mŁazienka','DekoratorMarket','ALNAR','FUGI.PL','Arsen','eWinyl','ChemiaDoParkietu25','eTak','Elmas'].includes(store)) return undefined;
  return ['Castorama','OBI','Leroy Merlin'].includes(store) ? 'retailer_access_required' : 'integration_unavailable';
}
export function retailerDeliveryCapabilities() {
  return {
    automaticStores:[...new Set([...Object.keys(ORIGINS),'Dekork','Sewera','Buduj24','Cezar','TopBoden','Eelektryka','HIPPER','Modna Łazienka','Folnet','Kronosfera','Kronodom','Centrum Matbud','ABUD','IRBUD','Pati Art Studio','Budshop24','E-Kowalczyk','Unimet','Izosystems','BMB Technologie','Integra Bielińscy','mŁazienka','DekoratorMarket','ALNAR','FUGI.PL','Arsen','eWinyl','ChemiaDoParkietu25','eTak','Elmas'])].filter(store=>RETAIL_SOURCES.some(source=>source.store===store&&!source.disabledReason)),
    country:'PL',quoteTtlSeconds:600,
    postcodeStores:['Arsen','Dekork','ChemiaDoParkietu25','eWinyl','Sewera','Cezar','ABUD','IRBUD','Pati Art Studio','Budshop24','E-Kowalczyk','Unimet','Izosystems'],accessRequiredStores:[...new Set(['Castorama','OBI','Leroy Merlin',...RETAIL_SOURCES.filter(source=>source.marketplaceSeller).map(source=>source.store)])],
  };
}
export function knownUnavailableRetailers(): Readonly<Record<string,string>> {
  const result: Record<string,string> = {};
  for (const store of new Set(RETAIL_SOURCES.map(source=>source.store))) {
    const reason = unavailableReason(store);
    if (reason) result[store] = reason;
  }
  return result;
}

/** Require an explicit PLN amount and agreement between formatted and numeric
 * fields. Missing/NaN/null/negative and fractions of grosze cannot become zero. */
export function confirmedMoney(text: unknown, numeric: unknown): number {
  if (typeof text !== 'string' || typeof numeric !== 'number' || !Number.isFinite(numeric)) throw Error('invalid_money');
  const match = text.replace(/[\s\u00a0]/g, '').match(/^(\d+),(\d{2})zł$/);
  if (!match) throw Error('invalid_money');
  const cents = Number(match[1]) * 100 + Number(match[2]);
  if (!Number.isSafeInteger(cents) || cents < 0 || Math.abs(numeric * 100 - cents) > 0.00001) throw Error('invalid_money');
  return cents;
}

export function selectHomeDelivery(basket: any, store?: string): { costGrosze: number; carrier: string; payment: string } {
  if (!Array.isArray(basket.countries) || !basket.countries.some((c: any) => c.id === 179 && c.name === 'Polska' && c.selected === true)) throw Error('country_not_confirmed');
  if (!Array.isArray(basket.shippings) || !Array.isArray(basket.payments)) throw Error('invalid_response');
  const options: { costGrosze: number; carrier: string; payment: string }[] = [];
  for (const shipping of basket.shippings) {
    // Explicit home couriers only. Lockers, pickup points, COD and custom freight
    // quotations may expose a tempting zero price but are not home delivery.
    // Reviewed ShoperShipment response contains both lockers and couriers.
    // Keep the home-courier title and pickup/COD exclusions for this engine.
    // source: https://salonbudowlanydambud.pl/pl/p/MAPEI-NAROZNIK-USZCZELNIAJACY-WEWNETRZNY-MAPEBAND-W/768
    // Lobo's InPost Shoper engine serves both home couriers and lockers. Its
    // courier description mentions pallets only to exclude carrying service.
    // Keep these exceptions scoped to the reviewed Lobo cart.
    // source: https://lobo.pl/dulux-rapidry-farba-do-drewna-metalu-pcv-mat-bialy-1l
    if (!(['','ShoperShipment'].includes(shipping.engine) || (store === 'Lobo' && shipping.engine === 'inpost')) || typeof shipping.title !== 'string' || !/kurier|kurierska|^Transport DPD$/i.test(shipping.title) ||
      (store === 'Lobo'
        ? /pobran|odbiór|odbior|punkt|automat|pickup|palet|zapytani|indywidualn|kontakt/i.test(shipping.title) || /pobran|odbiór|odbior|punkt|automat|pickup|zapytani|indywidualn|kontakt/i.test(String(shipping.description ?? ''))
        : /pobran|odbiór|odbior|punkt|automat|pickup|palet|zapytani|indywidualn|kontakt/i.test(`${shipping.title} ${shipping.description ?? ''}`))) continue;
    const country = shipping.countries?.find((c: any) => c.id === 179);
    if (!country) continue;
    let cost: number;
    try { cost = confirmedMoney(country.cost, country.cost_float); if (cost !== confirmedMoney(shipping.cost, shipping.cost_float)) continue; } catch { continue; }
    for (const method of shipping.payments ?? []) {
      const payment = basket.payments.find((p: any) => p.payment_id === method.payment_id);
      if (!payment || !['onlinePayment', 'transfer', 'przelewy24.pl', 'shoperP24'].includes(payment.name)) continue;
      let surcharge = 0;
      try {
        if (method.additional_cost !== undefined || method.additional_cost_float !== undefined) surcharge += confirmedMoney(method.additional_cost, method.additional_cost_float);
        if (payment.additional_cost !== undefined || payment.additional_cost_float !== undefined) surcharge += confirmedMoney(payment.additional_cost, payment.additional_cost_float);
      } catch { continue; }
      options.push({ costGrosze: cost + surcharge, carrier: shipping.title, payment: payment.title });
    }
  }
  const best = options.sort((a,b) => a.costGrosze - b.costGrosze)[0];
  if (!best) throw Error('no_home_delivery');
  return best;
}

async function quoteShoper(order: DeliveredStoreBasket, fetchImpl: typeof fetch): Promise<DeliveryQuoteResult> {
  const origin = ORIGINS[order.store];
  if (!origin) return { reason: order.store === 'Sewera' ? 'branch_and_address_required' : 'integration_unavailable' };
  const client = new AnonymousShop(origin, fetchImpl, AbortSignal.timeout(12_000),retailerRequestBudget(order.lines.reduce((n,line)=>n+line.packages.length,0)));
  const expected = new Map<number, { count: number; price: number; unitName?: string;floatingPoint:boolean }>();
  for (const line of order.lines) for (const pack of line.packages) {
    const source = RETAIL_SOURCES.find(s => s.id === pack.offerId && s.store === order.store);
    if (!source || new URL(source.url).origin !== origin || !Number.isSafeInteger(pack.count) || pack.count < 1 || pack.count > MAX_RETAIL_PACKAGES || !Number.isSafeInteger(pack.unitPriceGrosze*pack.count)) throw Error('invalid_basket');
    const id = shoperProductId(source);
    const product = await client.json(`/webapi/front/pl_PL/products/PLN/${id}`);
    confirmShoperPurchaseUnit(product,source);
    if(pack.packageSize!==source.packageSize||pack.count%(source.purchaseMultiple??1)!==0||pack.count<(source.minimumPackages??1))throw Error('purchase_rules_changed');
    if (String(product.ean) !== source.ean || String(product.id) !== id || !product.can_buy || !Number.isSafeInteger(product.stockId)) throw Error('product_unavailable');
    const price = confirmedMoney(product.price?.gross?.final, product.price?.gross?.final_float);
    if (price !== pack.unitPriceGrosze) throw Error('price_changed');
    if (expected.has(product.stockId)) throw Error('invalid_basket');
    expected.set(product.stockId, { count: pack.count, price, unitName:source.apiPurchaseUnit,floatingPoint:shoperFloatingPointUnit(source) });
    await client.json('/webapi/front/pl_PL/basket/PLN/', { stock_id: product.stockId, quantity: pack.count });
  }
  const basket = await client.json('/webapi/front/pl_PL/basket/PLN/');
  if (!Array.isArray(basket.products) || basket.products.length !== expected.size || basket._flash_messenger?.error?.length) throw Error('basket_not_confirmed');
  let total = 0;
  for (const p of basket.products) {
    const wanted = expected.get(p.stock_id);
    if (!wanted || p.quantity !== wanted.count || wanted.unitName && (p.unit?.name !== wanted.unitName || p.unit?.floating_point !== wanted.floatingPoint) || confirmedMoney(p.price, p.price_float) !== wanted.price ||
      confirmedMoney(p.sum, p.sum_float) !== wanted.count * wanted.price) throw Error('basket_not_confirmed');
    expected.delete(p.stock_id); total += wanted.count * wanted.price;
  }
  if (expected.size || total !== order.materialsGrosze || confirmedMoney(basket.basket?.sum_products, basket.basket?.sum_products_float) !== total) throw Error('basket_not_confirmed');
  // This selected personal service has a zero placeholder, not a freight quote.
  // source: https://realbud.com/pl/p/Gladz-KNAUF-SUPER-FINISH-28-kg%2C-gotowa-masa-szpachlowa/75056672
  if(order.store==='Realbud'&&basket.shippings?.some((rate:any)=>rate.selected===true&&rate.shipping_id===23&&rate.title==='Transport na zapytanie'&&rate.engine==='personal'))return{reason:'retailer_transport_quote_required'};
  const shipping = selectRealbudMp75lDelivery(basket,order)??selectHomeDelivery(basket,order.store), checkedAt = new Date();
  // Quote returned for Poland, not claimed to be postcode-specific. No fictitious
  // name/contact/address is ever submitted to a retailer to unlock checkout.
  const evidence = { products: basket.products.map((p: any) => ({ stock: p.stock_id, count: p.quantity, price: p.price_float })), shippings: basket.shippings, payments: basket.payments, countries: basket.countries };
  return { quote: { ...shipping, checkedAt: checkedAt.toISOString(), expiresAt: new Date(checkedAt.getTime() + TTL).toISOString(),
    sourceUrl: `${origin}/pl/basket`, basis: 'retailer_basket_national', destinationScope: 'PL',
    evidenceSha256: createHash('sha256').update(JSON.stringify(evidence)).digest('hex') } };
}

export type CachedBasketQuoter = BasketQuoter & { cached?: (order: DeliveredStoreBasket, postalCode: string) => DeliveryQuoteResult | null };

/** After the request's native I/O deadline, only an already confirmed and
 * unexpired complete-basket quote may contribute to the comparison. */
export function quoteBeforeDeadline(quoter: CachedBasketQuoter, order: DeliveredStoreBasket, postalCode: string, deadline: number, now = Date.now()): Promise<DeliveryQuoteResult> {
  if (now < deadline) return quoter(order, postalCode);
  return Promise.resolve(quoter.cached?.(order, postalCode) ?? { reason: 'quote_timeout' });
}

/** Per-service cache: destination + complete basket + price, never browser
 * cookies or personal details. Cap memory, coalesce duplicate work and reject
 * excess load with a bounded FIFO queue shared by all requests. */
export function createRetailerQuoter(fetchImpl: typeof fetch = fetch,connectionGuard?:RetailerConnectionGuard): CachedBasketQuoter {
  const connections=connectionGuard??createRetailerConnectionGuard(fetchImpl,RETAIL_SOURCES.map(source=>source.url));
  fetchImpl=connections.fetch;
  const sourceUrls=(order:DeliveredStoreBasket)=>order.lines.flatMap(line=>line.packages.flatMap(pack=>{
    const source=RETAIL_SOURCES.find(source=>source.id===pack.offerId&&source.store===order.store&&source.url===pack.url);
    return source?[source.url]:[];
  }));
  const pages=createCheckoutPageReader();
  type CacheRow={until:number;result:Promise<DeliveryQuoteResult>;confirmed?:DeliveryQuoteResult};
  const cache = new Map<string,CacheRow>();
  const nationalQuotes = new Map<string,CacheRow>();
  const nationalKey=(order:DeliveredStoreBasket)=>order.store==='Elmas'?elmasNationalBasketKey(order):order.store==='Buduj24'?budujNationalBasketKey(order):null;
  const validNational=(order:DeliveredStoreBasket,result:DeliveryQuoteResult|undefined,now:number)=>{
    if(!result||!('quote'in result))return false;const q=result.quote,checked=Date.parse(q.checkedAt),expires=Date.parse(q.expiresAt);
    const source=order.store==='Elmas'?'https://sklep-elmas.pl/order/form':'https://buduj24.pl/cart';
    return q.basis==='retailer_basket_national'&&q.destinationScope==='PL'&&q.postalCode===undefined&&q.sourceUrl===source&&(order.store!=='Buduj24'||q.cartPricing===undefined&&q.materialsRoundingGrosze===undefined)&&Number.isSafeInteger(q.costGrosze)&&q.costGrosze>=0&&/^[a-f0-9]{64}$/.test(q.evidenceSha256??'')&&Number.isFinite(checked)&&checked<=now&&expires>now&&expires<=checked+600000;
  };
  const rememberNational=(order:DeliveredStoreBasket,row:CacheRow,now=Date.now())=>{
    const key=nationalKey(order);if(!key||row.until<=now||!validNational(order,row.confirmed,now))return;
    // A still-valid ordinary cache hit can restore a country entry evicted by
    // other basket alternatives. Touch recency without changing either time.
    nationalQuotes.delete(key);
    if(nationalQuotes.size>=64)nationalQuotes.delete(nationalQuotes.keys().next().value!);
    nationalQuotes.set(key,row);
  };
  const cachedNational=(order:DeliveredStoreBasket,now=Date.now()):DeliveryQuoteResult|null=>{
    const key=nationalKey(order);if(!key)return null;const row=nationalQuotes.get(key);if(!row)return null;
    if(row.until>now&&validNational(order,row.confirmed,now)){rememberNational(order,row,now);return row.confirmed!;}
    nationalQuotes.delete(key);return null;
  };
  const queue = new QuoteQueue();
  const keyFor = (order: DeliveredStoreBasket, postalCode: string) => JSON.stringify([postalCode, order.store, order.materialsGrosze, order.lines.flatMap(l => l.packages.map(p => [p.offerId,p.count,p.unitPriceGrosze,p.packageSize,p.cutRoll??null])).sort()]);
  const cached = (order: DeliveredStoreBasket, postalCode: string): DeliveryQuoteResult | null => {
    if (!/^\d{2}-\d{3}$/.test(postalCode)) return null;
    if(order.store==='Elmas'&&!nationalKey(order))return null;
    const row = cache.get(keyFor(order, postalCode)), now = Date.now();
    if(row&&row.until>now&&row.confirmed&&'quote'in row.confirmed&&Date.parse(row.confirmed.quote.expiresAt)>now){rememberNational(order,row,now);return row.confirmed;}
    return cachedNational(order,now);
  };
  const quote: BasketQuoter = async (order, postalCode) => {
    if (!/^\d{2}-\d{3}$/.test(postalCode)) return { reason: 'invalid_postal_code' };
    const unsupported = unavailableReason(order.store);
    if (unsupported) return { reason: unsupported };
    if(order.store==='Elmas'&&!nationalKey(order))return{reason:'quote_unavailable'};
    const national=cachedNational(order);if(national)return national;
    const key = keyFor(order, postalCode);
    const cached = cache.get(key); if (cached && cached.until > Date.now()) {rememberNational(order,cached);return cached.result;}
    if(!quoteRelayEnabled(order.store)&&sourceUrls(order).some(url=>connections.isUnavailable(url)))return{reason:'retailer_connection_unavailable'};
    if (cache.size >= 256) cache.delete(cache.keys().next().value!);
    const pending = (async (): Promise<DeliveryQuoteResult> => {
      const release = await queue.acquire();
      if (!release) return { reason:'quote_busy' };
      try {
        // The connection may have failed while this basket waited in the FIFO.
        if(!quoteRelayEnabled(order.store)&&sourceUrls(order).some(url=>connections.isUnavailable(url)))return{reason:'retailer_connection_unavailable'};
        let nativeFetch=fetchImpl;
        if(quoteRelayEnabled(order.store)){
          const deadline=AbortSignal.timeout(20000);
          nativeFetch=(input,init)=>fetchImpl(input,{...init,signal:AbortSignal.any([deadline,...(init?.signal?[init.signal]:[])])});
          let relayed:DeliveryQuoteResult;
          try{relayed=await quoteThroughRelay(order,postalCode,nativeFetch);}catch{relayed={reason:'quote_unavailable'};}
          if('quote'in relayed){for(const url of sourceUrls(order))connections.confirmAvailable(url);return relayed;}
          if(!['quote_unavailable','retailer_connection_unavailable'].includes(relayed.reason))return relayed;
          // One fallback, same pinned basket and total I/O deadline. A known
          // price/stock/rule change, rate limit or busy queue never retries.
          if(deadline.aborted)return relayed;
        }
        if(order.store==='eTak')return await quoteEtak(order,postalCode,nativeFetch);
        if(order.store==='Elmas')return await quoteElmas(order,nativeFetch);
        if(order.store==='Dekork')return await quoteDekork(order,postalCode,fetchImpl);
        if(order.store==='ChemiaDoParkietu25')return await quoteChemia(order,postalCode,nativeFetch);
        if(order.store==='eWinyl')return await quoteEwinyl(order,postalCode,fetchImpl);
        if(order.store==='FUGI.PL')return await quoteFugi(order,postalCode,fetchImpl);
        if(order.store==='Arsen')return await quoteArsen(order,postalCode,fetchImpl);
        if(order.store==='ALNAR')return await quoteAlnar(order,fetchImpl);
        if(order.store==='DekoratorMarket')return await quoteDekorator(order,fetchImpl);
        if(order.store==='mŁazienka')return await quoteMlazienka(order,fetchImpl);
        if(order.store==='Integra Bielińscy')return await quoteIntegra(order,fetchImpl);
        if(order.store==='Kronodom')return await quoteKronodom(order,fetchImpl);
        if(order.store==='BMB Technologie')return await quoteBmb(order,fetchImpl);
        if(order.store==='Izosystems')return await quoteIzosystems(order,postalCode,fetchImpl);
        if(order.store==='E-Kowalczyk')return await quoteKowalczyk(order,postalCode,fetchImpl);
        if(order.store==='Unimet')return await quoteUnimet(order,postalCode,fetchImpl);
        if(order.store==='IRBUD')return await quoteIrbud(order,postalCode,fetchImpl);
        if(order.store==='Pati Art Studio')return await quotePati(order,postalCode,fetchImpl);
        if(order.store==='Budshop24')return await quoteBudshop(order,postalCode,fetchImpl);
        if(order.store==='Centrum Matbud')return await quoteSkyshop(order,fetchImpl);
        if(order.store==='ABUD')return await quoteAbud(order,postalCode,nativeFetch);
        return await (order.store === 'Kronosfera' ? quoteKronosfera(order,fetchImpl) : order.store === 'Folnet' ? quoteFolnet(order,fetchImpl) : order.store === 'Modna Łazienka' ? quoteModna(order,fetchImpl) : order.store === 'HIPPER' ? quoteCertusoft(order,fetchImpl) : order.store === 'Eelektryka' ? quotePrestashop(order,fetchImpl) : order.store === 'TopBoden' ? quoteTopboden(order,fetchImpl) : order.store === 'Sewera' ? quoteSewera(order, postalCode, fetchImpl, pages) : order.store === 'Buduj24' ? quoteBuduj24(order, fetchImpl) : order.store === 'Cezar' ? quoteCezar(order, postalCode, fetchImpl) : quoteShoper(order, fetchImpl));
      } catch (error: unknown) {
        return { reason: error instanceof Error && error.message === 'retailer_out_of_stock' ? 'product_unavailable' : error instanceof Error && ['price_changed','product_unavailable','insufficient_stock','basket_not_confirmed','no_home_delivery','address_required','purchase_rules_changed','retailer_rate_limited','retailer_connection_unavailable'].includes(error.message) ? error.message : 'quote_unavailable' };
      } finally { release(); }
    })();
    cache.set(key, { until: Date.now() + TTL, result: pending });
    const result = await pending;
    if (cache.get(key)?.result === pending) {
      if ('quote' in result) {
        // Leave enough time for the other merchant calls before returning a
        // cached quotation. The original native expiry is never extended.
        const row={until:Math.min(Date.now()+TTL,Date.parse(result.quote.expiresAt))-60_000,result:Promise.resolve(result),confirmed:result};
        cache.set(key,row);
        rememberNational(order,row);
      } else if (result.reason === 'quote_busy') cache.delete(key);
      else cache.set(key, { until: Date.now() + 30_000, result: Promise.resolve(result) });
    }
    return result;
  };
  return Object.assign(quote, { cached });
}
