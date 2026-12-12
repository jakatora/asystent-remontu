import {mixedPackagePlans} from './mixed-package-plans';
import {optimizeGroupPackages} from './estimate';
import { groupProjectByProduct, isComparableOffer, computePackagesNeeded, buildPackageVariants } from './estimate';
import { optimizePackages } from './package-optimizer';
import { parsePriceToGrosze } from '@workspace/price-collector';
import type { StageEstimate, PackagePlanEntry } from './types';
import { compareDeliveredBaskets, type BasketQuoter, type DeliveredStoreBasket, type DeliveredBasket, type DeliveryComparison, type DeliverySettings, type StoreDeliveryPolicy, type DeliveryStockLimit, type DeliveryQuoteResult } from './delivery';
import { DELIVERY_LIMITS } from './delivery-limits';
import { withOrderPartitions } from './order-partitions';
import { materialPurchasePlans } from './material-purchase-plan';
import {applyCartPrices,quotedMaterialsGrosze,supportsCartPricing} from './cart-pricing';
import {findExtraPackageOption} from './extra-package-options';
import {recombineQuotedOrders} from './quoted-order-combinations';
import {rebuildDeliveryAllocation,type PreferredDeliveryPlan} from './preferred-delivery-plan';

const MAX_CANDIDATES = 4096, MAX_STORE_BASKETS = 80, MAX_PROPOSED = 256;
// Forced one-seller lines do not multiply allocations. Keep the former
// 20-product search's aggregate line budget while allowing larger simple carts.
const MAX_ALLOCATION_LINES = MAX_CANDIDATES * 20;
const signature = (order: DeliveredStoreBasket) => order.lines.flatMap(line => line.packages.map(pack => `${pack.offerId}:${pack.count}:${pack.unitPriceGrosze}:${pack.packageSize}:${JSON.stringify(pack.cutRoll??null)}`)).sort().join('|');
const removable = (pack:PackagePlanEntry) => pack.count-(pack.purchaseMultiple??1)>=(pack.minimumPackages??1) ? (pack.purchaseMultiple??1) : pack.count;

/** Enumerate all distributions of the required packs, including splitting the
 * same EAN between shops. Quote each useful whole-store order at most once; a
 * proven material-cost loser needs no retailer quote. Variable
 * shipping/weight/free thresholds cannot use the fixed-fee subset algorithm.
 * Mixed sizes enumerate irreducible whole-pack allocations, including locked
 * size requirements. Additional unneeded packs remain outside this bounded
 * comparison. Large baskets use a separately labelled selection of
 * complete orders, never presented as an exhaustive search. */
export async function compareAutomaticDelivery(
  stages: readonly StageEstimate[], settings: DeliverySettings, quoteBasket: BasketQuoter,
  policies: readonly StoreDeliveryPolicy[] = [], now = new Date(),
  knownUnavailableStores: Readonly<Record<string,string>> = {},
  preferredPlan?:PreferredDeliveryPlan,
): Promise<DeliveryComparison> {
  if (settings.mode==='pickup'||settings.method==='manual') return compareDeliveredBaskets(stages,settings,policies,now);
  const limits=new Map<string,DeliveryStockLimit>(),cache=new Map<string,Promise<DeliveryQuoteResult>>();
  let allowNewQuotes=true, partitionSearchLimited=false,quoteBudget=MAX_STORE_BASKETS,reserveHit=false;
  const quoteWithStock: BasketQuoter=async(order,postalCode,context)=>{
    const ignoredStock=new Set(context?.ignoreStockOfferIds??[]);
    const key=JSON.stringify([order.store,signature(order),[...ignoredStock].sort()]);
    if(cache.has(key))return cache.get(key)!;
    if(!allowNewQuotes||cache.size>=quoteBudget){if(quoteBudget<MAX_STORE_BASKETS&&cache.size>=quoteBudget)reserveHit=true;partitionSearchLimited=true;return {reason:'quote_limit'};}
    const pending=(async()=>{
      const outcome=await quoteBasket(order,postalCode);
      if (!('reason' in outcome)||outcome.reason!=='insufficient_stock'||!outcome.stockLimits) return outcome;
      const accepted=outcome.stockLimits.filter(limit=>{
        const line=order.lines.find(line=>line.packages.some(pack=>pack.offerId===limit.offerId));
        const pack=line?.packages.find(pack=>pack.offerId===limit.offerId);
        const checked=Date.parse(limit.checkedAt),expires=Date.parse(limit.expiresAt);
        return pack&&!ignoredStock.has(limit.offerId)&&limit.productId===line!.product.id&&limit.store===order.store&&limit.postalCode===postalCode&&Boolean(limit.dispatchFrom)&&
          limit.unitPriceGrosze===pack.unitPriceGrosze&&limit.requestedPackages===pack.count&&
          Number.isSafeInteger(limit.maxPackages)&&limit.maxPackages>=0&&limit.maxPackages<pack.count&&
          Number.isFinite(checked)&&checked<=Date.now()&&Date.now()-checked<=600_000&&expires>Date.now()&&expires<=checked+600_000&&
          /^https:\/\//.test(limit.sourceUrl)&&/^[a-f0-9]{64}$/.test(limit.evidenceSha256);
      });
      for(const limit of accepted){const previous=limits.get(limit.offerId);if(!previous||limit.maxPackages<previous.maxPackages)limits.set(limit.offerId,limit);}
      return {reason:outcome.reason,...(accepted.length?{stockLimits:accepted}:{})};
    })();
    cache.set(key,pending);return pending;
  };
  let optionalPartitions=false;
  const quoteOrders = settings.allowSeparateOrders === true ? withOrderPartitions(quoteWithStock, () => { partitionSearchLimited = true; },()=>optionalPartitions) : quoteWithStock;
  let result:DeliveryComparison;
  // Stop the current quote batch as soon as a verified native limit arrives.
  // Reuse finished quotes and reserve the same total I/O budget for replanning.
  for(let attempt=0;attempt<4;attempt++){
    // A final cache-only pass applies the last discovered limit without more I/O.
    allowNewQuotes=attempt<3;
    // Reserve a few probes for surplus plans on the first pass. Unused slots
    // return to ordinary allocation/partition search; the shared cap stays 80.
    quoteBudget=settings.allowExtraPackages===true&&attempt===0?MAX_STORE_BASKETS-8:MAX_STORE_BASKETS;
    reserveHit=false;
    const revision=[...limits].map(([id,limit])=>`${id}:${limit.maxPackages}`).sort().join('|');
    const constrained=stages.map(stage=>({...stage,lines:stage.lines.map(line=>!line.resolved?line:{...line,offers:line.offers.flatMap(offer=>{
      const limit=limits.get(offer.id);if(!limit||limit.store!==offer.store)return [offer];
      if(limit.maxPackages===0)return [];
      return [{...offer,maxPackages:Math.min(offer.maxPackages??Infinity,limit.maxPackages)}];
    })})}));
    // Optional splits from the first merchant must not spend the shared quote
    // budget before another mandatory merchant gets a complete-cart quote.
    // Keep the same 80-call cap, cache, postcode and native expiry throughout.
    optionalPartitions=false;
    result=await compareAutomaticDeliveryOnce(constrained,settings,quoteOrders,policies,now,knownUnavailableStores,preferredPlan);
    if(settings.allowSeparateOrders===true&&result.best&&revision===[...limits].map(([id,limit])=>`${id}:${limit.maxPackages}`).sort().join('|')){
      optionalPartitions=true;
      result=await compareAutomaticDeliveryOnce(constrained,settings,quoteOrders,policies,now,knownUnavailableStores,preferredPlan);
    }else if(settings.allowSeparateOrders===true&&result.purchasePlan){
      // Optional partitions require a confirmed parent quote and cannot turn
      // an unquoted mandatory order into a complete delivered renovation.
      // Keep the useful material plan; resume split optimisation once every
      // required order has a quote, under the same total request budget.
      result.searchLimited=true;
    }
    quoteBudget=MAX_STORE_BASKETS;
    const addExtra=async()=>{if(settings.allowExtraPackages===true&&result.best){
      const extra=await findExtraPackageOption(result.best,constrained,settings.postalCode!,quoteWithStock);
      if(extra.baselineExpired){
        const previous=allowNewQuotes;allowNewQuotes=false;
        result=await compareAutomaticDeliveryOnce(constrained,settings,quoteOrders,policies,now,knownUnavailableStores,preferredPlan);
        allowNewQuotes=previous;result.extraPackageOption=null;result.searchLimited=true;
      }else{
        result.extraPackageOption=extra.option;
        result.comparedBasketCount=(result.comparedBasketCount??0)+extra.confirmed;
        if(extra.searched)result.searchLimited=true;
      }
    }};
    await addExtra();
    if(reserveHit&&cache.size<MAX_STORE_BASKETS){
      result=await compareAutomaticDeliveryOnce(constrained,settings,quoteOrders,policies,now,knownUnavailableStores,preferredPlan);
      await addExtra();
    }
    const next=[...limits].map(([id,limit])=>`${id}:${limit.maxPackages}`).sort().join('|');
    if(revision===next)break;
  }
  if(limits.size)result!.stockLimits=[...limits.values()];
  if(partitionSearchLimited)result!.searchLimited=true;
  result!.allowSeparateOrders=settings.allowSeparateOrders===true;
  if(settings.allowExtraPackages===true){result!.allowExtraPackages=true;result!.extraPackageOption??=null;}
  return result!;
}

async function compareAutomaticDeliveryOnce(
  stages: readonly StageEstimate[], settings: DeliverySettings, quoteBasket: BasketQuoter,
  policies: readonly StoreDeliveryPolicy[] = [], now = new Date(),
  knownUnavailableStores: Readonly<Record<string,string>> = {},
  preferredPlan?:PreferredDeliveryPlan,
): Promise<DeliveryComparison> {
  if (settings.mode === 'pickup' || settings.method === 'manual') return compareDeliveredBaskets(stages, settings, policies, now);
  let groups = groupProjectByProduct(stages).filter(group => group.totalQuantity > 0);
  const stores = [...new Set(groups.flatMap(g => g.offers.filter(o => isComparableOffer(o, now.getTime())).map(o => o.store)))].sort();
  const result: DeliveryComparison = { method: 'automatic', comparisonScope: 'quoted_baskets', mode: 'shipping', postalCode: settings.postalCode ?? null,
    status: 'empty', productCount: groups.length, missingProductCount: stages.flatMap(s => s.lines).filter(l => !l.resolved && l.quantity > 0).length+groups.filter(g=>!optimizeGroupPackages(g)).length,
    best: null, lowerBound: null, alternatives: [], missingDeliveryStores: stores, policies: policies.filter(p => stores.includes(p.store)), unavailableStores: [] };
  if (result.missingProductCount) { result.status = 'partial'; return result; }
  if (!groups.length) return result;
  if (!settings.postalCode || !/^\d{2}-\d{3}$/.test(settings.postalCode)) { result.status = 'needs_postal_code'; return result; }
  result.unavailableStores = stores.filter(store => knownUnavailableStores[store]).map(store => ({ store, reason: knownUnavailableStores[store] }));
  const allGroups = groups;
  groups = groups.map(group => ({ ...group, offers: group.offers.filter(offer => !knownUnavailableStores[offer.store]) }));
  if (groups.some(group => !group.offers.length || !optimizeGroupPackages(group))) {
    result.status = 'needs_delivery_costs';
    const plans = materialPurchasePlans(allGroups, now);
    if (!plans.length) return result;
    // Keep a usable full material allocation when one mandatory merchant has
    // no automatic transport. Quote the other whole-store orders normally,
    // within the existing shared request budget and stock-limit replanning.
    const knownOnly: BasketQuoter = (order, postcode) => knownUnavailableStores[order.store]
      ? Promise.resolve({ reason: knownUnavailableStores[order.store] }) : quoteBasket(order, postcode);
    const unique = new Map<string, DeliveredStoreBasket>(), candidates: DeliveredStoreBasket[][] = [];
    const ordered = plans.sort((a,b) => a.length - b.length || a.reduce((n,o)=>n+o.materialsGrosze,0)-b.reduce((n,o)=>n+o.materialsGrosze,0));
    for (const orders of ordered) {
      if (unique.size + orders.filter(order => !unique.has(signature(order))).length > MAX_STORE_BASKETS) continue;
      candidates.push(orders); for (const order of orders) unique.set(signature(order), order);
    }
    result.searchLimited = true;
    return quoteAndRank(candidates, unique, result, settings, knownOnly, now,allGroups,preferredPlan);
  }
  const tooLarge = () => { result.status = 'limit_exceeded'; return result; };
  const activeStores = [...new Set(groups.flatMap(group=>group.offers.filter(offer=>isComparableOffer(offer,now.getTime())).map(offer=>offer.store)))].sort();
  if (groups.length > DELIVERY_LIMITS.products || activeStores.length > DELIVERY_LIMITS.stores) return tooLarge();
  if (activeStores.length > 10) return compareSelectedBaskets(groups, activeStores, result, settings, quoteBasket, now,preferredPlan);
  if(groups.some(group=>group.cutRoll))return compareSelectedBaskets(groups,activeStores,result,settings,quoteBasket,now,preferredPlan);
  const choices: PackagePlanEntry[][][] = [];
  let candidateCount = 1;
  for (const group of groups) {
    const offers = group.offers.filter(o => isComparableOffer(o, now.getTime()));
    const sizes = offers.map(o => Number(o.packageSize ?? group.product.packageSize));
    if (!sizes.length || sizes.some(size => !Number.isFinite(size) || size <= 0)) return tooLarge();
    if(group.requiredBySize||sizes.some(size=>size!==sizes[0])){
      const mixed=mixedPackagePlans(group.totalQuantity,offers.flatMap(offer=>buildPackageVariants([offer],group.product)),group.requiredBySize);
      candidateCount*=mixed.plans.length;
      if(mixed.limited||candidateCount>MAX_CANDIDATES||candidateCount*groups.length>MAX_ALLOCATION_LINES)return compareSelectedBaskets(groups,activeStores,result,settings,quoteBasket,now,preferredPlan);
      if(!mixed.plans.length)return tooLarge();
      choices.push(mixed.plans.map(plan=>plan.packages));continue;
    }
    const count = computePackagesNeeded(group.totalQuantity, sizes[0]);
    if (!Number.isSafeInteger(count) || count > DELIVERY_LIMITS.packagesPerProduct) return tooLarge();
    if (count > 60) return compareSelectedBaskets(groups, activeStores, result, settings, quoteBasket, now,preferredPlan);
    const variants: PackagePlanEntry[][] = [];
    const visit = (index: number, remaining: number, packs: PackagePlanEntry[]) => {
      if (variants.length > MAX_CANDIDATES) return;
      if (index === offers.length) {
        if (remaining===0) {
          const coverage=packs.reduce((sum,pack)=>sum+pack.count,0);
          // Forced lot overage is allowed. An extra removable lot is a separate
          // discount-shopping strategy, outside the advertised comparison.
          if (!packs.some(pack=>coverage-removable(pack)>=count)) variants.push(packs);
        }
        return;
      }
      const offer = offers[index], price = parsePriceToGrosze(offer.promoPrice ?? offer.price);
      if (price === null || !Number.isSafeInteger(price) || price <= 0) return;
      const multiple=offer.purchaseMultiple??1,minimum=offer.minimumPackages??1;
      const useful=remaining>0?Math.max(Math.ceil(remaining/multiple),Math.ceil(minimum/multiple))*multiple:0;
      const max=Math.min(useful,offer.maxPackages===undefined?useful:Math.floor(offer.maxPackages/multiple)*multiple);
      if (max>DELIVERY_LIMITS.packagesPerProduct) return;
      for (let n = index === offers.length - 1 ? max : 0; n <= max; n+=multiple) {
        if(n>0&&n<minimum)continue;
        visit(index + 1, Math.max(0,remaining - n), n ? [...packs, { offerId: offer.id, store: offer.store, url: offer.productUrl, packageSize: sizes[0], count: n, ...(offer.product?{product:offer.product}:{}), unitPriceGrosze: price, lineCostGrosze: n * price, ...(multiple>1?{purchaseMultiple:multiple}:{}),...(minimum>1?{minimumPackages:minimum}:{}),...(offer.maxPackages!==undefined?{maxPackages:offer.maxPackages}:{}),...(offer.verification?{verification:offer.verification}:{}) }] : packs);
      }
    };
    visit(0, count, []);
    candidateCount *= variants.length;
    if (!variants.length) return tooLarge();
    if (candidateCount > MAX_CANDIDATES || candidateCount * groups.length > MAX_ALLOCATION_LINES) return compareSelectedBaskets(groups, activeStores, result, settings, quoteBasket, now,preferredPlan);
    choices.push(variants);
  }
  const candidates: DeliveredStoreBasket[][] = [], unique = new Map<string, DeliveredStoreBasket>();
  function enumerate(index: number, selected: PackagePlanEntry[][]) {
    if (index < groups.length) { for (const option of choices[index]) enumerate(index + 1, [...selected, option]); return; }
    const orders = new Map<string, DeliveredStoreBasket>();
    for (let i = 0; i < groups.length; i++) for (const pack of selected[i]) {
      const group = groups[i];
      let order = orders.get(pack.store);
      if (!order) { order = { store: pack.store, materialsGrosze: 0, deliveryGrosze: null, deliveryMinimumGrosze: 0, totalGrosze: null, source: 'unknown', lines: [] }; orders.set(pack.store, order); }
      order.materialsGrosze += pack.lineCostGrosze;
      let line = order.lines.find(l => l.product.id === (pack.product?.id??group.product.id));
      if (!line) { line = { product: pack.product ?? { id: group.product.id, name: group.product.name, imageUrl: group.product.imageUrl }, unit: group.unit, packages: [] }; order.lines.push(line); }
      line.packages.push(pack);
    }
    const actual = [...orders.values()].sort((a,b) => a.store.localeCompare(b.store));
    for (const order of actual) unique.set(signature(order), order);
    candidates.push(actual);
  }
  enumerate(0, []);
  if (unique.size > MAX_STORE_BASKETS) return compareSelectedBaskets(groups, activeStores, result, settings, quoteBasket, now,preferredPlan);
  return quoteAndRank(candidates, unique, result, settings, quoteBasket, now,groups,preferredPlan);
}

/** For large renovations compare a bounded selection of complete orders.
 * Store subsets seed allocations, expanded with alternate sellers and selected
 * pack splits. Complete single-store alternatives have priority. This is not
 * exhaustive optimization and MUST be labelled as a limited comparison. */
async function compareSelectedBaskets(
  groups: ReturnType<typeof groupProjectByProduct>, stores: string[], result: DeliveryComparison,
  settings: DeliverySettings, quoteBasket: BasketQuoter, now: Date,
  preferredPlan?:PreferredDeliveryPlan,
): Promise<DeliveryComparison> {
  const options = groups.map(group => {
    const offers = group.offers.filter(offer => isComparableOffer(offer, now.getTime()));
    // A metre-square catalogue price is not an alternative one-m² pack. Keep
    // the actual whole cut in bounded allocations. Multi-piece plans are added
    // intact below; their individual pieces must never become alternatives.
    if(group.cutRoll)return offers.flatMap(offer=>{const plan=optimizeGroupPackages(group,[offer]);return plan?.packages.length===1?plan.packages:[];});
    const sizes = offers.map(offer => Number(offer.packageSize ?? group.product.packageSize));
    if (!sizes.length || sizes.some(size => !Number.isFinite(size) || size <= 0)) return null;
    return offers.flatMap(offer => {
      const size=Number(offer.packageSize??group.product.packageSize);
      if(group.requiredBySize&&Object.entries(group.requiredBySize).some(([locked,n])=>n>0&&Number(locked)!==size))return [];
      const count=computePackagesNeeded(group.totalQuantity,size,offer.purchaseMultiple,offer.minimumPackages);
      if (!Number.isSafeInteger(count)||count<1||count>DELIVERY_LIMITS.packagesPerProduct||offer.maxPackages!==undefined&&count>offer.maxPackages) return [];
      const price = parsePriceToGrosze(offer.promoPrice ?? offer.price);
      return price === null || price <= 0 || !Number.isSafeInteger(price * count) ? [] : [{ offerId: offer.id, store: offer.store, url: offer.productUrl, packageSize: size, count, ...(offer.product?{product:offer.product}:{}), unitPriceGrosze: price, lineCostGrosze: count * price, ...(offer.purchaseMultiple?{purchaseMultiple:offer.purchaseMultiple}:{}),...(offer.minimumPackages?{minimumPackages:offer.minimumPackages}:{}),...(offer.maxPackages!==undefined?{maxPackages:offer.maxPackages}:{}),...(offer.verification?{verification:offer.verification}:{}) }];
    });
  });
  if (options.some(option => !option)) { result.status = 'limit_exceeded'; return result; }
  // Keep each original single-size order as a transport alternative, and also
  // optimise mixed sizes inside every chosen seller, including plans produced
  // by alternate-seller expansion. A global material plan may use other shops.
  const mixedByStore=groups.map(group=>{
    if(group.cutRoll)return null;
    const offers=group.offers.filter(offer=>isComparableOffer(offer,now.getTime()));
    if(new Set(offers.map(offer=>Number(offer.packageSize??group.product.packageSize))).size<2)return null;
    const plans=new Map<string,PackagePlanEntry[]>();
    for(const store of new Set(offers.map(offer=>offer.store))){
      const plan=optimizeGroupPackages(group,offers.filter(offer=>offer.store===store));
      if(plan)plans.set(store,plan.packages);
    }
    return plans;
  });
  const proposed = new Map<string, DeliveredStoreBasket[]>();
  const wholePlans = new Set<string>();
  const basePlans = new Map<string, PackagePlanEntry[]>();
  function addPlan(selected: PackagePlanEntry[], split?: { index: number; packs: PackagePlanEntry[] }) {
    addGroupedPlan(selected.map((pack,index)=>split?.index===index?split.packs:[pack]),!split);
    if(!split&&mixedByStore.some(Boolean))addGroupedPlan(selected.map((pack,index)=>mixedByStore[index]?.get(pack.store)??[pack]),true);
  }
  function addGroupedPlan(selected:PackagePlanEntry[][],whole:boolean){
    if (proposed.size >= MAX_PROPOSED) return;
    const orders = new Map<string, DeliveredStoreBasket>();
    for (let i = 0; i < groups.length; i++) {
      const group = groups[i];
      for (const pack of selected[i]) {
      if(pack.count>(pack.maxPackages??Infinity)||pack.count>DELIVERY_LIMITS.packagesPerProduct)return;
      let order = orders.get(pack.store);
      if (!order) { order = { store: pack.store, materialsGrosze: 0, deliveryGrosze: null, deliveryMinimumGrosze: 0, totalGrosze: null, source: 'unknown', lines: [] }; orders.set(pack.store, order); }
      order.materialsGrosze += pack.lineCostGrosze;
      let line=order.lines.find(line=>line.product.id===(pack.product?.id??group.product.id));
      if(!line){line={product:pack.product??{id:group.product.id,name:group.product.name,imageUrl:group.product.imageUrl},unit:group.unit,packages:[]};order.lines.push(line);}line.packages.push(pack);
      }
    }
    const actual = [...orders.values()].sort((a,b) => a.store.localeCompare(b.store));
    const key = actual.map(signature).join(';');
    proposed.set(key, actual);
    if (whole) wholePlans.add(key);
  }
  // A complete large order may require finite stocks from several shops even
  // when none can supply the whole product alone. Keep that valid allocation.
  const materialPlans=groups.map(g=>optimizeGroupPackages(g));
  for(const store of stores){const perStore=groups.map(g=>optimizeGroupPackages(g,g.offers.filter(o=>o.store===store)));if(perStore.every(Boolean))addGroupedPlan(perStore.map(plan=>plan!.packages),true);}
  if(materialPlans.every(Boolean))addGroupedPlan(materialPlans.map(plan=>plan!.packages),materialPlans.every(plan=>plan!.packages.length===1));
  // Offering more sizes must retain useful single-size stock allocations.
  // A seller unable to supply the whole need may still provide part of it;
  // discarding that offer from full-order options loses delivery alternatives.
  // Keep the other products' mixed-size plans intact while varying one family.
  // These are bounded candidates, not assumed free-shipping thresholds.
  homogeneousCandidates: if(materialPlans.every(Boolean))for(const [index,group]of groups.entries()){
    if(group.cutRoll)continue;
    const variants=group.offers.filter(o=>isComparableOffer(o,now.getTime())).flatMap(o=>buildPackageVariants([o],group.product));
    const sizes=[...new Set(variants.map(v=>v.packageSize))];
    if(sizes.length<2)continue;
    for(const size of sizes){
      const homogeneous=mixedPackagePlans(group.totalQuantity,variants.filter(v=>v.packageSize===size),group.requiredBySize,64,10000);
      for(const plan of homogeneous.plans){
        // Reserve most proposal slots for the original whole-store seeds and
        // alternate-seller expansion. The shared native quote cap stays 80.
        if(proposed.size>=64)break homogeneousCandidates;
        addGroupedPlan(materialPlans.map((other,i)=>i===index?plan.packages:other!.packages),false);
      }
    }
  }
  // A second family can also benefit from a slightly dearer size/seller mix
  // in an already required merchant order. Vary it independently around the
  // material baseline instead of multiplying every family's alternatives.
  mixedFamilyCandidates: if(materialPlans.every(Boolean))for(const [index,group]of groups.entries()){
    if(group.cutRoll)continue;
    const variants=group.offers.filter(o=>isComparableOffer(o,now.getTime())).flatMap(o=>buildPackageVariants([o],group.product));
    if(new Set(variants.map(v=>v.packageSize)).size<2)continue;
    for(const plan of mixedPackagePlans(group.totalQuantity,variants,group.requiredBySize,32,10000).plans){
      if(proposed.size>=96)break mixedFamilyCandidates;
      addGroupedPlan(materialPlans.map((other,i)=>i===index?plan.packages:other!.packages),false);
    }
  }
  const orderedOptions = options.map(option=>option!.sort((a,b)=>a.lineCostGrosze-b.lineCostGrosze || a.offerId.localeCompare(b.offerId)));
  function addBase(selected: (PackagePlanEntry | undefined)[]) {
    if (selected.some(pack=>!pack)) return;
    const complete = selected as PackagePlanEntry[];
    basePlans.set(complete.map(pack=>pack.offerId).join('|'),complete);
    addPlan(complete);
  }
  // Keep complete single-store baskets and one complete material-price plan
  // before exploring subsets. For many shops, try each preferred supplier
  // with the cheapest available fallback for items it does not carry.
  for (const store of stores) addBase(orderedOptions.map(option=>option.find(pack=>pack.store===store)));
  addBase(orderedOptions.map(option=>option[0]));
  for (const store of stores) addBase(orderedOptions.map(option=>option.find(pack=>pack.store===store)??option[0]));
  const subsets: Set<string>[] = [];
  if (stores.length <= 10) {
    for (let subset=1;subset<2**stores.length;subset++) subsets.push(new Set(stores.filter((_store,index)=>subset & 2**index)));
  } else {
    // Pair seeds are quadratic, never 2^n or a 32-bit mask that loses shops.
    for (let first=0;first<stores.length;first++) for (let second=first+1;second<stores.length;second++) subsets.push(new Set([stores[first],stores[second]]));
  }
  for (const allowed of subsets) {
    const selected = orderedOptions.map(option=>option.find(pack=>allowed.has(pack.store)));
    if (selected.some(pack=>!pack)) continue;
    addBase(selected);
  }
  // A mandatory store may have the cheapest unit price but insufficient stock
  // for a different product. Include alternative sellers even if they never
  // win a greedy store-subset allocation. All plans still cover the whole need.
  const seeds = [...basePlans.values()].sort((a,b) => a.reduce((sum,p) => sum+p.lineCostGrosze,0)-b.reduce((sum,p) => sum+p.lineCostGrosze,0)).slice(0,24);
  expandPlans: for (const seed of seeds) for (let index = 0; index < options.length; index++) for (const alternative of options[index]!) {
    if (proposed.size >= MAX_PROPOSED) break expandPlans;
    if (alternative.offerId === seed[index].offerId) continue;
    const changed = [...seed]; changed[index] = alternative; addPlan(changed);
    if (!groups[index].requiredBySize && alternative.packageSize===seed[index].packageSize && alternative.store !== seed[index].store && seed[index].count > 1) {
      const count = seed[index].count;
      const multiple=seed[index].purchaseMultiple??1;
      const minimum=Math.ceil((seed[index].minimumPackages??1)/multiple)*multiple;
      for (const firstCount of new Set([minimum, Math.floor(count / 2 / multiple)*multiple, count - multiple])) {
        if (firstCount<(seed[index].minimumPackages??1)||firstCount%multiple) continue;
        const remaining=groups[index].totalQuantity-firstCount*seed[index].packageSize;
        if (!(remaining>0)) continue;
        const secondCount=computePackagesNeeded(remaining,alternative.packageSize,alternative.purchaseMultiple,alternative.minimumPackages);
        if (secondCount>DELIVERY_LIMITS.packagesPerProduct) continue;
        const needed=computePackagesNeeded(groups[index].totalQuantity,seed[index].packageSize),coverage=firstCount+secondCount;
        if (coverage-removable({...seed[index],count:firstCount})>=needed||coverage-removable({...alternative,count:secondCount})>=needed) continue;
        const first = { ...seed[index], count: firstCount, lineCostGrosze: firstCount * seed[index].unitPriceGrosze };
        const second = { ...alternative, count: secondCount, lineCostGrosze: secondCount*alternative.unitPriceGrosze };
        addPlan(seed, { index, packs: [first,second] });
      }
    }
  }
  const sum = (orders: DeliveredStoreBasket[]) => orders.reduce((total, order) => total + order.materialsGrosze, 0);
  const ordered = [...proposed.values()].sort((a,b) => Number(b.length === 1) - Number(a.length === 1) || sum(a) - sum(b));
  // Keep complete single-seller-per-product allocations as well as split
  // orders. Cheap material splits alone must not crowd out a slightly dearer
  // complete allocation with much cheaper transport.
  const single = ordered.filter(orders=>orders.length===1);
  const wholeOptions = ordered.filter(orders => orders.length>1 && wholePlans.has(orders.map(signature).join(';')));
  const fewerOrders = [...wholeOptions].sort((a,b)=>a.length-b.length || sum(a)-sum(b));
  const cheaperMaterials = [...wholeOptions].sort((a,b)=>sum(a)-sum(b));
  const diverse = new Map<string,DeliveredStoreBasket[]>();
  for (const plan of [...fewerOrders.slice(0,8),...cheaperMaterials.slice(0,8),...fewerOrders,...cheaperMaterials]) {
    diverse.set(plan.map(signature).join(';'),plan);
    if (diverse.size>=16) break;
  }
  const whole = [...diverse.values()];
  const splits = ordered.filter(orders => !wholePlans.has(orders.map(signature).join(';'))).slice(0,8);
  const selectedOrders = [...single,...whole,...splits];
  const unique = new Map<string, DeliveredStoreBasket>(), candidates: DeliveredStoreBasket[][] = [];
  for (const orders of selectedOrders) {
    const additional = orders.filter(order => !unique.has(signature(order))).length;
    if (unique.size + additional > MAX_STORE_BASKETS) continue;
    candidates.push(orders); orders.forEach(order => unique.set(signature(order), order));
    if (candidates.length >= MAX_STORE_BASKETS) break;
  }
  result.searchLimited = true;
  if (!candidates.length) { result.status = 'limit_exceeded'; return result; }
  return quoteAndRank(candidates, unique, result, settings, quoteBasket, now,groups,preferredPlan);
}

async function quoteAndRank(
  candidates: DeliveredStoreBasket[][], unique: Map<string, DeliveredStoreBasket>, result: DeliveryComparison,
  settings: DeliverySettings, quoteBasket: BasketQuoter, now: Date,groups:ReturnType<typeof groupProjectByProduct>,
  preferredPlan?:PreferredDeliveryPlan,
): Promise<DeliveryComparison> {
  const preferred=preferredPlan&&rebuildDeliveryAllocation(preferredPlan,groups,now,new Set(result.unavailableStores?.map(item=>item.store)));
  const preferredKeys=new Set<string>();
  if(preferred){
    for(const order of preferred){const key=signature(order);preferredKeys.add(key);if(!unique.has(key))unique.set(key,order);}
    const key=(orders:DeliveredStoreBasket[])=>orders.map(order=>order.store+':'+signature(order)).sort().join('|');
    if(!candidates.some(orders=>key(orders)===key(preferred)))candidates.unshift(preferred);
  }
  const failures = new Map<string, string>((result.unavailableStores ?? []).map(item => [item.store,item.reason]));
  const orderFailures = new Map<string,string>();
  const unavailableIntegrations=new Set(failures.keys());
  const invalidMaterialOrders = new Set<string>();
  // Quote a representative order from every store first. Full store baskets
  // get priority because their eligible couriers/thresholds can differ from
  // individual items. This also protects useful results under the I/O deadline.
  const ordered=[...unique.entries()].sort((a,b)=>b[1].lines.length-a[1].lines.length || b[1].materialsGrosze-a[1].materialsGrosze);
  const first=new Map<string,string>();
  for (const [key,order] of ordered) if (!first.has(order.store)) first.set(order.store,key);
  // Finish several complete purchase plans early. Quoting unrelated broad
  // orders first can exhaust the deadline without confirming even one set.
  const priority=new Set(candidates.slice(0,3).flatMap(orders=>orders.map(signature)));
  const singleStoreCandidates=candidates.filter(orders=>orders.length===1);
  const cheapestSingleByStore=new Map<string,DeliveredStoreBasket>();
  for(const [order] of singleStoreCandidates){const previous=cheapestSingleByStore.get(order.store);if(!previous||order.materialsGrosze<previous.materialsGrosze)cheapestSingleByStore.set(order.store,order);}
  for(const order of cheapestSingleByStore.values())priority.add(signature(order));
  for (const key of first.values()) priority.add(key);
  const smallest = new Map<string,string>();
  for (const [key,order] of [...ordered].reverse()) if (!smallest.has(order.store)) smallest.set(order.store,key);
  for (const key of smallest.values()) priority.add(key);
  // Confirm complete plans before spending the retailer request budget on
  // partial orders. A later plan whose material-only lower bound already
  // exceeds a delivered total cannot win even with free shipping. Subtract
  // the maximum accepted merchant rounding (one grosz per pack) so pruning
  // remains valid for shops that round m² line totals.
  let stockChanged=false;
  const quoteKeys = async (keys: string[]) => {
    let cursor = 0;
    await Promise.all(Array.from({ length: Math.min(3, keys.length) }, async () => {
      while (cursor < keys.length && !stockChanged) {
      const key = keys[cursor++], order = unique.get(key)!;
      try {
        const outcome = await quoteBasket(order, settings.postalCode!);
        const materials = 'quote' in outcome ? quotedMaterialsGrosze(order,outcome.quote) : null;
        if ('quote' in outcome && materials!==null && Number.isSafeInteger(materials+outcome.quote.costGrosze) && Number.isSafeInteger(outcome.quote.costGrosze) && outcome.quote.costGrosze >= 0 &&
          (outcome.quote.destinationScope==='PL' || outcome.quote.postalCode===settings.postalCode) &&
          Date.parse(outcome.quote.expiresAt) > now.getTime() && Date.parse(outcome.quote.checkedAt) <= Date.now()) {
          order.deliveryGrosze = outcome.quote.costGrosze; order.quote = outcome.quote;
          order.deliveryMinimumGrosze = outcome.quote.costGrosze;
          order.materialsGrosze = materials;
          order.totalGrosze = order.materialsGrosze + outcome.quote.costGrosze; order.source = 'retailer';
        } else {
          const reason='reason' in outcome ? outcome.reason : 'invalid_quote';
          failures.set(order.store,reason);orderFailures.set(key,reason);
          if ('reason' in outcome && ['price_changed','product_unavailable','insufficient_stock','purchase_rules_changed'].includes(outcome.reason)) invalidMaterialOrders.add(key);
          if('reason' in outcome&&outcome.reason==='insufficient_stock'&&outcome.stockLimits?.length)stockChanged=true;
        }
      } catch { failures.set(order.store, 'quote_unavailable');orderFailures.set(key,'quote_unavailable'); }
      }
    }));
  };
  // Start the previous winner first within the same three workers and bounded
  // I/O budget. Free workers can still confirm alternatives when one of its
  // stores stalls. Old fees and cart discounts never enter this map.
  await quoteKeys([...new Set([...preferredKeys,...priority])]);
  const confirmedCandidates = candidates.filter(orders => orders.every(order => order.quote && order.totalGrosze !== null
    && Date.parse(order.quote.expiresAt) > Date.now())
  ).sort((a,b) => a.reduce((sum,o)=>sum+o.totalGrosze!,0)-b.reduce((sum,o)=>sum+o.totalGrosze!,0) || a.length-b.length);
  const confirmedUpperBound = confirmedCandidates[0]?.reduce((sum,order)=>sum+order.totalGrosze!,0) ?? Infinity;
  const confirmedStoreCount = confirmedCandidates[0]?.length ?? Infinity;
  const canStillWin = new Set(candidates.filter(orders => {
    // A full one-store option is useful even when it cannot beat the cheapest
    // multi-store basket. It shares the same bounded quote budget and deadline.
    if(orders.length===1 || orders.length < confirmedStoreCount)return true;
    if (!Number.isFinite(confirmedUpperBound)) return true;
    // A fresh native ABUD cart can discount materials. Its unquoted catalogue
    // sum is not a lower bound and must not prune a potentially cheaper cart.
    const optimisticMaterials = orders.reduce((sum, order) => sum + (supportsCartPricing(order.store)&&!order.quote?0:order.materialsGrosze
      - order.lines.reduce((packs, line) => packs + line.packages.reduce((count, pack) => count + pack.count, 0), 0)), 0);
    return optimisticMaterials <= confirmedUpperBound;
  }).flatMap(orders => orders.map(signature)));
  await quoteKeys(ordered.map(([key])=>key).filter(key=>!priority.has(key)&&!preferredKeys.has(key) && canStillWin.has(key)));
  // A quote valid at request start may expire while another shop is still
  // responding. Keep the material plan, but do not expose that fee as current.
  for (const order of unique.values()) if (order.quote && Date.parse(order.quote.expiresAt) <= Date.now()) {
    order.materialsGrosze = order.quote.cartPricing?.baseMaterialsGrosze ?? order.materialsGrosze-(order.quote.materialsRoundingGrosze ?? 0);
    delete order.quote;
    order.deliveryGrosze = null; order.deliveryMinimumGrosze = 0; order.totalGrosze = null; order.source = 'unknown';
    failures.set(order.store, 'quote_expired');
    orderFailures.set(signature(order),'quote_expired');
  }
  const baskets: DeliveredBasket[] = candidates.map(orders => {
    const actual = orders.map(o => applyCartPrices(unique.get(signature(o))!));
    const materialsGrosze = actual.reduce((sum, o) => sum + o.materialsGrosze, 0);
    const deliveryGrosze = actual.every(o => o.deliveryGrosze !== null) ? actual.reduce((sum, o) => sum + o.deliveryGrosze!, 0) : null;
    return { stores: actual, materialsGrosze, deliveryGrosze, totalGrosze: deliveryGrosze === null ? null : materialsGrosze + deliveryGrosze,
      lowerBoundGrosze: materialsGrosze + actual.reduce((sum, o) => sum + (o.deliveryGrosze ?? 0), 0) };
  }).filter(b => b.stores.every(order => !invalidMaterialOrders.has(signature(order))) && [b.materialsGrosze, b.lowerBoundGrosze, b.totalGrosze ?? 0].every(Number.isSafeInteger));
  if(result.searchLimited){
    const combined=recombineQuotedOrders(candidates,[...unique.values()].filter(order=>!invalidMaterialOrders.has(signature(order))).map(applyCartPrices),groups,settings.postalCode!,baskets);
    const key=(basket:DeliveredBasket)=>JSON.stringify(basket.stores.map(order=>[order.store,signature(order)]).sort());
    const present=new Set(baskets.map(key));for(const basket of combined.baskets)if(!present.has(key(basket))){baskets.push(basket);present.add(key(basket));}
    if(combined.limited)result.searchLimited=true;
  }
  const known = baskets.filter(b => b.totalGrosze !== null&&b.stores.every(order=>order.quote&&Date.parse(order.quote.expiresAt)>Date.now())).sort((a,b) => a.totalGrosze! - b.totalGrosze! || a.stores.length - b.stores.length);
  result.comparedBasketCount = known.length;
  result.best = known[0] ?? null; result.alternatives = known.slice(1,4);
  result.cheapestSingleStore = known.find(basket=>basket.stores.length===1) ?? null;
  result.cheapestFewerStores = known.find(basket=>basket.stores.length>1 && basket.stores.length<(result.best?.stores.length??0)) ?? null;
  result.lowerBound = baskets.sort((a,b) => a.lowerBoundGrosze - b.lowerBoundGrosze)[0] ?? null;
  if (!result.best) {
    const unquoted = (basket: DeliveredBasket) => basket.stores.filter(store => store.deliveryGrosze === null).length;
    result.purchasePlan = [...baskets].filter(basket => basket.totalGrosze === null).sort((a,b) => unquoted(a)-unquoted(b) || a.lowerBoundGrosze-b.lowerBoundGrosze || a.stores.length-b.stores.length)[0] ?? null;
    if (result.purchasePlan) result.purchasePlanBasis = 'fewest_unquoted_stores';
  }
  // Explain the exact unquoted cart shown to the user. A late timeout from a
  // different quantity/allocation must not replace its native freight reason;
  // nor may an individual-transport result from another cart describe it.
  for(const order of result.purchasePlan?.stores??[]){
    if(order.deliveryGrosze!==null)continue;
    const reason=orderFailures.get(signature(order));
    if(reason)failures.set(order.store,reason);
  }
  const quotedStores=new Set([...unique.values()].filter(o=>o.quote).map(o=>o.store));
  // A native rejection of stock, price or purchase rules removes that exact
  // material order above. It is not a delivery quote still needed for a viable
  // basket. Keep the rejection visible, but let other complete confirmed
  // baskets finish comparison. Network/unknown quotes on surviving plans still
  // require delivery confirmation; failures are never cleared store-wide.
  const unresolvedFailures=[...failures.keys()].filter(store=>unavailableIntegrations.has(store)||baskets.some(basket=>basket.stores.some(order=>order.store===store&&order.deliveryGrosze===null)));
  result.missingDeliveryStores = unresolvedFailures.filter(store=>!quotedStores.has(store)).sort();
  result.partiallyQuotedStores = unresolvedFailures.filter(store=>quotedStores.has(store)).sort();
  result.unavailableStores = [...failures].map(([store, reason]) => ({ store, reason, ...(quotedStores.has(store)?{partial:true}:{}) }));
  result.status = result.best && !unresolvedFailures.length ? 'compared' : 'needs_delivery_costs';
  return result;
}
