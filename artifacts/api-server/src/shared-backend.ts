import {reviewedPackageFamily,V33_CABINET_FAMILY} from '../../../lib/pricing-service/src/reviewed-package-families';
import { Router, type Request, type Response } from 'express';
import { searchProducts } from './lib/designer.cjs';
import { existsSync, readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs';
import { dirname } from 'node:path';
import type { Database, Product } from '@workspace/db/repositories';
import type { PurchaseOffer as ProductOffer } from '../../../lib/pricing-service/src/types';
import { normalizeProductName } from '@workspace/db/repositories';
import { estimateProjectCostFromCalculation, type EstimateDeps } from '@workspace/pricing-service';
import { isComparableOffer, MAX_COMPARABLE_OFFER_AGE_MS } from '../../../lib/pricing-service/src/estimate';
import { projectRequestSchema } from './lib/pricing-schema';
import { serializeProject } from './lib/pricing-serialize';
import { RETAIL_SOURCES, RETAIL_NAME_ALIASES } from './lib/retail-catalog';
import { retailComparableEan, retailProductId, retailProductName } from './lib/retail-sku';
import type { BasketQuoter } from '../../../lib/pricing-service/src/delivery';
import {createPreferredDeliveryComparison} from './lib/preferred-delivery';
import { DELIVERY_LIMITS } from '../../../lib/pricing-service/src/delivery-limits';
import { createRetailerQuoter, knownUnavailableRetailers, quoteBeforeDeadline, retailerDeliveryCapabilities } from './lib/retailer-delivery';
import { STORE_DELIVERY_POLICIES } from './lib/store-delivery';
import { isCastoramaBrowserSource } from './lib/castorama-browser-observation';
import { isBricomarcheBrowserSource } from './lib/bricomarche-browser-observation';
import { isLeroyBrowserSource } from './lib/leroy-browser-observation';
import { parseRetailPage, readRetailSource, retailPriceIsValid, type RetailObservation } from './lib/retail-pages';
import {RetailPriceHistory} from './lib/retail-history';
import {catalogAvailability} from './lib/catalog-availability';
import {parseCatalogRefreshIdentity,catalogRefreshUnit} from '../../../lib/pricing-service/src/catalog-refresh';
import {catalogRefreshOffers} from './lib/catalog-refresh-offers';
import {createRetailerConnectionGuard} from './lib/retailer-connection';

const REFRESH_INTERVAL_MS = 6 * 60 * 60 * 1000;
const CATALOG_REFRESH_GRACE_MS = 15 * 60 * 1000;

export function catalogReadinessProblems(
  now: number,
  offers: number,
  monitoring: { scheduled: boolean; fullRefreshCompletedAt: string | null; cacheError: string | null },
): string[] {
  const problems: string[] = [];
  if (!monitoring.scheduled) problems.push('refresh_disabled');
  if (monitoring.cacheError) problems.push('cache_error');
  if (offers === 0) problems.push('no_comparable_offers');
  const completedAt = Date.parse(monitoring.fullRefreshCompletedAt ?? '');
  if (!Number.isFinite(completedAt)) problems.push('no_completed_refresh');
  else if (now - completedAt > REFRESH_INTERVAL_MS + CATALOG_REFRESH_GRACE_MS) problems.push('refresh_overdue');
  return problems;
}

const normalUnit = (value: string) => ({ litr: 'l', litry: 'l', 'm²': 'm2', 'szt.': 'szt' }[value] ?? value);

export interface SharedPricingOptions {
  initialObservations?: readonly RetailObservation[];
  cachePath?: string;
  fetchImpl?: typeof fetch;
  background?: boolean;
  basketQuoter?: BasketQuoter;
}

/** Uses the existing pricing engine and HTTP serializer with an isolated cache.
 * It neither opens the other apps' databases nor invokes paid AI. */
export function createRemontService(options: SharedPricingOptions = {}) {
  const compareDeliveryWithAvailablePart=createPreferredDeliveryComparison();
  const connections=createRetailerConnectionGuard(options.fetchImpl??fetch,RETAIL_SOURCES.map(source=>source.url));
  const quoteBasket = options.basketQuoter ?? createRetailerQuoter(connections.fetch,connections);
  const observations = new Map<string, RetailObservation>();
  const errors = new Map<string, string>();
  const withdrawnAt = new Map<string, string>();
  let activeRefreshes = 0;
  let fullRefreshPromise: Promise<void> | null = null;
  const inFlightReads = new Map<string, Promise<boolean>>();
  const lastReadAt = new Map<string, number>();
  const lastReadSucceeded = new Map<string, boolean>();
  let lastAttemptAt: string | null = null;
  let fullRefreshStartedAt: string | null = null;
  let fullRefreshCompletedAt: string | null = null;
  const acceptedSource = (observation: RetailObservation) => {
    if (!observation || typeof observation !== 'object') return;
    const source = RETAIL_SOURCES.find(source => source.id === observation.sourceId);
    if (!source || source.disabledReason || observation.ean !== source.ean || observation.sourceUrl !== source.url ||
      observation.currency !== 'PLN' || observation.availability !== 'in_stock' ||
      !Number.isSafeInteger(observation.priceGrosze) || observation.priceGrosze <= 0 ||
      observation.stockPackages !== undefined && (!Number.isSafeInteger(observation.stockPackages) || observation.stockPackages < 0 || observation.stockPackages > 1_000_000_000) ||
      !/^[a-f0-9]{64}$/.test(observation.evidenceSha256) || !Number.isFinite(Date.parse(observation.observedAt))) return;
    // Complex Castorama purchase units have no automatic full-pack proof yet.
    // Removing provenance from a saved row must not bypass its 24h expiry.
    if((source.store==='Leroy Merlin'||isBricomarcheBrowserSource(source)||isCastoramaBrowserSource(source)&&['m2','m'].includes(source.unit))&&!observation.verification)return;
    if(observation.verification!==undefined){
      const v=observation.verification;
      if(!v||v.method!=='browser'||!(isCastoramaBrowserSource(source)||isBricomarcheBrowserSource(source)||isLeroyBrowserSource(source))||observation.stockPackages!==undefined||v.checkedAt!==observation.observedAt||Date.parse(v.expiresAt)!==Date.parse(v.checkedAt)+86400000)return;
    }
    return source;
  };
  const history = new RetailPriceHistory(RETAIL_SOURCES,acceptedSource);
  const accept = (observation: RetailObservation) => {
    const source = acceptedSource(observation);
    if (!source) return;
    const previous = observations.get(source.id);
    if (!previous || Date.parse(previous.observedAt) < Date.parse(observation.observedAt)) {
      observations.set(source.id, observation);
      history.remember(observation);
    }
    if (Date.parse(observation.observedAt) >= Date.parse(withdrawnAt.get(source.id) ?? '')) withdrawnAt.delete(source.id);
  };
  options.initialObservations?.forEach(accept);
  if (options.cachePath && existsSync(options.cachePath)) {
    try {
      const cache = JSON.parse(readFileSync(options.cachePath, 'utf8'));
      if (Array.isArray(cache)) cache.forEach(accept);
      else if ([2,3].includes(cache?.version) && Array.isArray(cache.observations)) {
        if (cache.version===3) history.restore(cache.history);
        cache.observations.forEach(accept);
        for (const [id, date] of Object.entries(cache.withdrawnAt ?? {})) {
          if (typeof date === 'string' && Number.isFinite(Date.parse(date)) && RETAIL_SOURCES.some(source => source.id === id)) withdrawnAt.set(id, date);
        }
      }
    } catch { errors.set('cache', 'cache_read_failed'); }
  }

  function catalog(pickup = false) {
    const products: Product[] = [];
    const knownProducts = new Map<string, Product>();
    const offers: ProductOffer[] = [];
    for (const source of RETAIL_SOURCES) {
      const observation = observations.get(source.id);
      if (!observation) continue;
      const productId = retailProductId(source), productName = retailProductName(source);
      const product: Product = {
        id: productId, name: productName, normalizedName: normalizeProductName(productName),
        ean: retailComparableEan(source) || null, gtin: null, manufacturer: source.brand || null, brand: source.brand || null,
        category: source.category, subcategory: null, variant: null,
        packageSize: String(source.packageSize), packageUnit: source.unit, technicalParameters: null,
        // Reviewed photo corrections must also apply to previously cached prices.
        // Keep the original observation and its price/timestamp evidence untouched.
        imageUrl: source.imageUrl ?? observation.imageUrl, productUrl: source.url,
        createdAt: new Date(observation.observedAt), updatedAt: new Date(observation.observedAt),
      };
      if (!knownProducts.has(productId)) knownProducts.set(productId, product);
      // A previously verified product remains known when its offer expires or
      // is withdrawn. Only the offer disappears: callers must receive no-offer
      // rather than incorrectly telling users that their product is unknown.
      if (withdrawnAt.has(source.id) && Date.parse(withdrawnAt.get(source.id)!) >= Date.parse(observation.observedAt)) continue;
      if (observation.validUntil && !retailPriceIsValid(observation.validUntil, new Date())) continue;
      if (!products.some(product => product.id === productId)) products.push(product);
      offers.push({
        id: source.id, productId, store: source.store,
        price: (observation.priceGrosze / 100).toFixed(2), promoPrice: null, regularPrice: null,
        unit: source.unit, packageSize: String(source.packageSize),
        ...(source.purchaseMultiple ? {purchaseMultiple:source.purchaseMultiple} : {}),
        ...(source.minimumPackages ? {minimumPackages:source.minimumPackages} : {}),
        ...(observation.stockPackages !== undefined ? {maxPackages:observation.stockPackages} : {}),
        ...(observation.verification ? {verification:observation.verification} : {}),
        pricePerUnit: (observation.priceGrosze / 100 / source.packageSize).toFixed(4),
        productUrl: source.url, availability: observation.availability,
        fetchedAt: new Date(observation.observedAt), source: observation.verification ? 'retailer-page-browser-snapshot' : source.format && source.format !== 'jsonld' ? 'retailer-page-microdata' : 'retailer-page-jsonld',
      });
    }
    // Keep the existing preference for metadata from an active source when
    // another retailer still has this product. Historical metadata is fallback.
    for (const product of knownProducts.values()) if (!products.some(p => p.id === product.id)) products.push(product);
    const aliases = Object.entries(RETAIL_NAME_ALIASES).map(([name, ean]) => [normalizeProductName(name), ean]);
    const deps: EstimateDeps = {
      findProductByCode: async (_db, code) => {
        const requested = code.ean ?? code.gtin;
        const source = RETAIL_SOURCES.find(item => item.ean === requested);
        return products.find(product => product.ean === requested || source && product.id === retailProductId(source)) ?? null;
      },
      findProductByNameAndCategory: async (_db, query) => {
        const alias = aliases.find(([name]) => name === query.normalizedName)?.[1];
        return products.find(product => product.category === query.category &&
          (product.normalizedName === query.normalizedName || product.ean === alias)) ?? null;
      },
      listOffers: async (_db, id) => offers.filter(offer => {
        const source=RETAIL_SOURCES.find(source=>source.id===offer.id);
        return offer.productId===id&&(pickup?![source?.pickupRequiresConfirmation,source?.pickupUnavailable].some(Boolean):!source?.pickupOnly);
      }),
    };
    return { products, offers, deps };
  }

  function persistCache() {
      if (options.cachePath) {
        try {
          mkdirSync(dirname(options.cachePath), { recursive: true });
          writeFileSync(`${options.cachePath}.tmp`, JSON.stringify({ version: 3, observations: [...observations.values()], withdrawnAt: Object.fromEntries(withdrawnAt), history:history.snapshot() }));
          renameSync(`${options.cachePath}.tmp`, options.cachePath);
          errors.delete('cache');
        } catch { errors.set('cache', 'cache_write_failed'); }
      }
  }

  function readSource(source: (typeof RETAIL_SOURCES)[number]): Promise<boolean> {
    const pending = inFlightReads.get(source.id);
    if (pending) return pending;
    const read = (async () => {
      let succeeded = false;
      try {
        accept(await readRetailSource(source, connections.fetch));
        connections.confirmAvailable(source.url);
        errors.delete(source.id);
        succeeded = true;
      } catch (error) {
        // Keep the old observation timestamp. A failed read is not a new price.
        const message = error instanceof Error ? error.message : 'retailer_read_failed';
        errors.set(source.id, message);
        if (message === 'retailer_out_of_stock'||message==='purchase_rules_changed') withdrawnAt.set(source.id, new Date().toISOString());
      } finally {
        lastReadAt.set(source.id, Date.now());
        lastReadSucceeded.set(source.id, succeeded);
      }
      return succeeded;
    })();
    inFlightReads.set(source.id, read);
    void read.then(() => { if (inFlightReads.get(source.id) === read) inFlightReads.delete(source.id); });
    return read;
  }

  async function refreshSources(sources: readonly (typeof RETAIL_SOURCES)[number][]) {
    activeRefreshes++;
    lastAttemptAt = new Date().toISOString();
    const outcome = new Map<string, boolean>();
    try {
      let cursor = 0;
      await Promise.all(Array.from({ length: Math.min(3, sources.length) }, async () => { while (cursor < sources.length) {
        const source = sources[cursor++];
        outcome.set(source.id, await readSource(source));
      } }));
      return {
        confirmedOfferIds: sources.filter(source => outcome.get(source.id)).map(source => source.id),
        failedOfferIds: sources.filter(source => !outcome.get(source.id)).map(source => source.id),
      };
    } finally {
      persistCache();
      activeRefreshes--;
    }
  }

  function refresh(): Promise<void> {
    if (fullRefreshPromise) return fullRefreshPromise;
    fullRefreshStartedAt = new Date().toISOString();
    fullRefreshPromise = refreshSources(RETAIL_SOURCES)
      .then(() => { fullRefreshCompletedAt = new Date().toISOString(); })
      .finally(() => { fullRefreshPromise = null; });
    return fullRefreshPromise;
  }

  async function refreshProjectSources(sources: readonly (typeof RETAIL_SOURCES)[number][]) {
    const now = Date.now();
    const stale = sources.filter(source => now - (lastReadAt.get(source.id) ?? -Infinity) >= 60_000);
    if (stale.length) await refreshSources(stale);
    const checkedTimes = sources.map(source => lastReadAt.get(source.id)).filter((value): value is number => value !== undefined);
    const retryAfterSeconds = checkedTimes.length ? Math.max(0, Math.ceil((Math.min(...checkedTimes) + 60_000 - Date.now()) / 1000)) : 0;
    return {
      status: stale.length ? 'updated' as const : 'recent' as const,
      checkedAt: checkedTimes.length ? new Date(Math.max(...checkedTimes)).toISOString() : null,
      confirmedOfferIds: sources.filter(source => lastReadSucceeded.get(source.id)).map(source => source.id),
      failedOfferIds: sources.filter(source => !lastReadSucceeded.get(source.id)).map(source => source.id),
      retryAfterSeconds,
    };
  }

  function status() {
    const now = Date.now();
    const { offers } = catalog();
    const eligible = offers.filter(offer => isComparableOffer(offer, now));
    const activeIds = new Set(eligible.map(offer => offer.id));
    const online = RETAIL_SOURCES.filter(source => !source.disabledReason && !source.pickupOnly);
    const emptyStoreStats = () => ({
      reviewed: 0, current: 0, olderThanCycle: 0, expiredPrices: 0, readErrors: 0, outOfStock: 0, manualReviewRequired: 0,
      readErrorBreakdown: { httpNotFound: 0, rateLimited: 0, httpServer: 0, httpOther: 0, timeout: 0, connection: 0, other: 0 },
    });
    const stores = new Map<string, ReturnType<typeof emptyStoreStats>>();
    for (const source of online) {
      const stats = stores.get(source.store) ?? emptyStoreStats();
      const error = errors.get(source.id);
      stats.reviewed++;
      const observation = observations.get(source.id);
      const age = observation ? now - Date.parse(observation.observedAt) : null;
      if (activeIds.has(source.id)) {
        stats.current++;
        if (age !== null && age > REFRESH_INTERVAL_MS) stats.olderThanCycle++;
      } else if (observation && age !== null && (
        age > MAX_COMPARABLE_OFFER_AGE_MS ||
        (observation.validUntil && !retailPriceIsValid(observation.validUntil, new Date(now))) ||
        (observation.verification && Date.parse(observation.verification.expiresAt) <= now)
      )) {
        stats.expiredPrices++;
      }
      if (error === 'browser_refresh_required' || error === 'browser_package_review_required') stats.manualReviewRequired++;
      else if (error === 'retailer_out_of_stock') stats.outOfStock++;
      else if (error) {
        stats.readErrors++;
        const breakdown = stats.readErrorBreakdown;
        if (error === 'retailer_http_404') breakdown.httpNotFound++;
        else if (error === 'retailer_http_429' || error === 'retailer_rate_limited') breakdown.rateLimited++;
        else if (/^retailer_http_5\d\d$/.test(error)) breakdown.httpServer++;
        else if (/^retailer_http_\d{3}$/.test(error)) breakdown.httpOther++;
        else if (error === 'The operation was aborted due to timeout' || error === 'quote_timeout') breakdown.timeout++;
        else if (error === 'retailer_connection_unavailable' || error === 'fetch failed') breakdown.connection++;
        else breakdown.other++;
      }
      stores.set(source.store, stats);
    }
    return {
      status: eligible.length > 0 ? 'ok' : 'no-current-offers',
      offers: eligible.length, products: new Set(eligible.map(offer => offer.productId)).size,
      browserVerifiedOffers:eligible.filter(offer=>offer.verification?.method==='browser').length,
      stores: [...new Set(eligible.map(offer => offer.store))], running: activeRefreshes > 0, lastAttemptAt,
      pickupConfirmationStores: [...new Set(RETAIL_SOURCES.filter(source => source.pickupRequiresConfirmation).map(source => source.store))],
      pickupUnavailableStores: [...new Set(RETAIL_SOURCES.filter(source => source.pickupUnavailable).map(source => source.store))],
      pickupOnlyStores:[...new Set(RETAIL_SOURCES.filter(source=>source.pickupOnly).map(source=>source.store))],
      scope: { channel: 'online', currency: 'PLN', deliveryIncluded: false, locationAdjusted: false },
      delivery: retailerDeliveryCapabilities(),
      monitoring: {
        checkedAt: new Date(now).toISOString(),
        refreshIntervalMs: REFRESH_INTERVAL_MS,
        scheduled: options.background !== false,
        fullRefreshStartedAt,
        fullRefreshCompletedAt,
        fullRefreshRunning: fullRefreshPromise !== null,
        cacheError: errors.get('cache') ?? null,
        stores: [...stores].map(([store, stats]) => ({
          store, ...stats,
          freshWithinCycle: stats.current - stats.olderThanCycle,
          withoutComparablePrice: stats.reviewed - stats.current,
        })),
      },
      sources: RETAIL_SOURCES.map(source => ({
        id: source.id, store: source.store, checkedAt: observations.get(source.id)?.observedAt ?? null,
        active: activeIds.has(source.id),
        error: source.disabledReason ?? errors.get(source.id) ?? null,
        ...(observations.get(source.id)?.stockPackages !== undefined ? {stockPackages:observations.get(source.id)!.stockPackages} : {}),
        ...(observations.get(source.id)?.verification ? {verification:observations.get(source.id)!.verification} : {}),
      })),
    };
  }

  const router = Router();
  router.get('/designer/products', searchProducts);
  router.get('/health', (_req, res) => { res.json(status()); });
  router.get('/pricing/health', (_req, res) => { res.set('Cache-Control', 'no-store'); res.json(status()); });
  router.get('/pricing/readiness', (_req, res) => {
    const { offers, monitoring } = status();
    const problems = catalogReadinessProblems(Date.parse(monitoring.checkedAt), offers, monitoring);
    res.set('Cache-Control', 'no-store');
    res.status(problems.length ? 503 : 200).json({
      ready: problems.length === 0,
      problems,
      offers,
      fullRefreshCompletedAt: monitoring.fullRefreshCompletedAt,
    });
  });
  router.get('/pricing/catalog-availability', (_req,res) => {
    res.set('Cache-Control','no-store');
    res.json(catalogAvailability(RETAIL_SOURCES,catalog().offers,observations));
  });
  router.post('/pricing/catalog-availability/refresh',async(req,res)=>{
    let identity;
    try{identity=parseCatalogRefreshIdentity(req.body);}catch{res.status(400).json({error:'invalid_catalog_refresh_identity'});return;}
    const sources=RETAIL_SOURCES.filter(source=>!source.disabledReason&&!source.pickupOnly&&source.category===identity.category&&source.packageSize===identity.packageSize&&catalogRefreshUnit(source.unit)===catalogRefreshUnit(identity.unit)&&('ean'in identity?retailComparableEan(source)===identity.ean:retailProductId(source)===identity.productId));
    if(!sources.length){res.status(404).json({error:'catalog_product_not_reviewed'});return;}
    try{
      const refresh=await refreshProjectSources(sources);
      const current=catalog();
      res.setHeader('Cache-Control','no-store');
      res.json({version:1,identity,refresh,availability:catalogAvailability(RETAIL_SOURCES,current.offers,observations),offers:catalogRefreshOffers(sources,observations,new Set(current.offers.filter(o=>isComparableOffer(o)).map(o=>o.id)),refresh.confirmedOfferIds,history)});
    }catch{res.status(503).json({error:'catalog_product_refresh_unavailable'});}
  });
  async function handleEstimate(req: Request, res: Response) {
    const stageOnly = req.path.endsWith('/stage');
    const parsed = projectRequestSchema.safeParse(stageOnly ? { jobs: [req.body?.job], options: req.body?.options } : req.body);
    const withinQuantityLimit = (job: {jobId:string}, line: {quantity:number;material:{id:string;unit:string;ean?:string|null;packageFamily?:string}}) => {
      const cabinet = job.jobId==='kitchen-cabinet-paint'&&line.material.id==='cabinet-paint'&&line.material.unit==='ml'
        && (line.material.packageFamily==='v33-easy-kitchen-white-satin-v1'||['3153895149044','3153895149228'].includes(line.material.ean??''));
      return line.quantity <= (cabinet ? 2_000_000 : 100_000);
    };
    if (!parsed.success) {
      res.status(400).json({ error: 'invalid_request' }); return;
    }
    if (parsed.data.jobs.length > DELIVERY_LIMITS.jobs || parsed.data.jobs.reduce((count, job) => count + job.materials.length, 0) > DELIVERY_LIMITS.materialLines) {
      res.status(400).json({ error: 'basket_limit_exceeded', maxJobs: DELIVERY_LIMITS.jobs, maxMaterialLines: DELIVERY_LIMITS.materialLines }); return;
    }
    if (parsed.data.jobs.some(job => job.materials.length > DELIVERY_LIMITS.products || job.materials.some(line => !withinQuantityLimit(job,line)))) {
      res.status(400).json({ error: 'invalid_request' }); return;
    }
    for (const job of parsed.data.jobs) for (const line of job.materials) {
      const ean = line.material.ean ?? RETAIL_NAME_ALIASES[line.material.name];
      const source = RETAIL_SOURCES.find(source => source.ean === ean)
        ?? RETAIL_SOURCES.find(source => source.skuIdentity && source.category === line.material.category && normalizeProductName(retailProductName(source)) === normalizeProductName(line.material.name));
      if (source && normalUnit(line.material.unit) !== source.unit) {
        res.status(400).json({ error: 'incompatible_product_unit' }); return;
      }
    }
    try {
      let priceRefresh;
      // A selected reviewed material family checks all its pack sizes; recent checks are
      // coalesced by the existing bounded refresh cache. Unrelated products
      // refresh only when the client explicitly requests it.
      const materials = parsed.data.jobs.flatMap(job => job.materials.map(line => line.material)).filter(material =>
        parsed.data.options?.refreshPrices || material.packageFamily!==V33_CABINET_FAMILY&&reviewedPackageFamily({...material,normalizedName:material.name},normalUnit(material.unit)));
      if (materials.length) {
        const requestedEans = new Set(materials.flatMap(material => {
          const family=reviewedPackageFamily({...material,normalizedName:material.name},normalUnit(material.unit));
          return family ? family.packs.map(pack=>pack.ean) : [material.ean ?? RETAIL_NAME_ALIASES[material.name]].filter((ean): ean is string => Boolean(ean));
        }));
        const requestedProductIds = new Set(RETAIL_SOURCES.filter(source => requestedEans.has(source.ean)).map(retailProductId));
        const sources = RETAIL_SOURCES.filter(source => requestedProductIds.has(retailProductId(source)) || materials.some(material =>
          !material.ean && !RETAIL_NAME_ALIASES[material.name] && source.skuIdentity &&
          source.category === material.category && normalizeProductName(retailProductName(source)) === normalizeProductName(material.name)));
        priceRefresh = await refreshProjectSources(sources);
      }
      const requestOptions=parsed.data.options??{};
      // Both views use the same observed catalogue. Alternatives need material
      // prices and stock only; their delivery baskets must not be requested.
      const snapshot=catalog(requestOptions.delivery?.mode==='pickup').deps;
      const estimate = await estimateProjectCostFromCalculation({} as Database, parsed.data.jobs, requestOptions, snapshot);
      let storeChoiceComparison;
      if(!stageOnly&&requestOptions.store&&requestOptions.includeStoreChoices){
        const alternatives=serializeProject(await estimateProjectCostFromCalculation({} as Database,parsed.data.jobs,{...requestOptions,store:undefined},snapshot));
        storeChoiceComparison={stages:alternatives.stages,consolidated:alternatives.consolidated,storeComparison:alternatives.storeComparison};
      }
      res.setHeader('Cache-Control', 'no-store');
      const serialized = serializeProject(estimate);
      // Reserve enough time to start complete native quotes for a medium
      // renovation basket. Per-retailer deadlines still bound each request.
      const itemCount = parsed.data.jobs.reduce((count, job) => count + job.materials.length, 0);
      const deadline = Date.now() + (itemCount >= 9 && itemCount <= 20 ? 35_000 : 20_000);
      const deliveryComparison = stageOnly ? undefined : await compareDeliveryWithAvailablePart(estimate.stages, parsed.data.options?.delivery ?? { mode: 'shipping' },
        (order, postalCode) => ['Castorama','OBI'].includes(order.store) ? quoteBasket(order, postalCode) : quoteBeforeDeadline(quoteBasket, order, postalCode, deadline), STORE_DELIVERY_POLICIES, new Date(),
        knownUnavailableRetailers(),parsed.data.options?.store??undefined);
      res.json(stageOnly ? serialized.stages[0] : { ...serialized, coverage: status(), priceRefresh,
        deliveryComparison,...(storeChoiceComparison?{storeChoiceComparison}:{}),
      });
    } catch {
      res.status(503).json({ error: 'pricing_unavailable' });
    }
  }
  router.post('/pricing/project', handleEstimate);
  router.post('/pricing/stage', handleEstimate);
  router.get('/pricing/history', (req, res) => {
    const entries = Object.entries(req.query);
    if (!entries.length || entries.some(([key,value])=>!['productId','ean','gtin'].includes(key)||typeof value!=='string'||!value||value.length>200)) {res.status(400).json({error:'invalid_history_query'});return;}
    const sources = RETAIL_SOURCES.filter(source=>!source.disabledReason && entries.every(([key,value])=>key==='productId'?retailProductId(source)===value:retailComparableEan(source)===value));
    const current = new Map(catalog().offers.filter(offer=>isComparableOffer(offer)).map(offer=>[offer.id,{priceGrosze:observations.get(offer.id)!.priceGrosze,observedAt:observations.get(offer.id)!.observedAt}]));
    const result = history.response(sources,current);
    res.setHeader('Cache-Control','no-store');
    if (!result) {res.status(404).json({error:'verified_history_unavailable'});return;}
    res.json(result);
  });
  const timer = options.background === false ? undefined : setInterval(() => { void refresh(); }, REFRESH_INTERVAL_MS);
  timer?.unref();
  if (options.background !== false) void refresh();
  return { router, refresh, status, close: () => { if (timer) clearInterval(timer); } };
}

export { RETAIL_SOURCES, parseRetailPage };
