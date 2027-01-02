import { WHITE_PAINTS } from '@/data/designer-white-paints';
import { PAINT_CARDS } from '@/data/designer-paint-tools';
import { cabinetLabels, bricoLabel, storeArticle } from './catalog-references';
import { applianceTerms, stoveMeasures } from './appliance-products';
import { applianceSpec, appliances } from './appliance-catalog';
import { validGtin } from './product-barcode';
import { matchingPack } from './matching-pack';
import { sameContainer } from './same-container';
import { stagedIndex } from './staged-index';
import { isWithdrawn, isWithdrawnCard } from './withdrawn-products';
export { isWithdrawn } from './withdrawn-products';
import { radiatorBySku, heatTerms } from './radiators';
import {manualBedroom,bedParts,bedTerms,bedModels,partKey} from './bed-products';
import {muralCards} from './mural-catalog';
import {muralsFor} from './mural-layout';
import type { RoomDesign, RoomGood } from '@/types/room-designer';
import { bathTapCards } from './bath-tap-products';
import { deviceAliases } from './electric-kind';
import { openingTerms, openingProduct } from './opening-products';
import { SHOWER_TRAYS } from '@/data/designer-trays';
import { BATH_MANUAL } from '@/data/designer-bath-manual';
import { handleByUrl, handleTerms } from './handle-index';
import { worktopByUrl,worktopTerms } from './worktop-index';
import { WORKTOPS } from '@/data/designer-worktops';
import { HANDLES } from '@/data/designer-handles';
import { cabinetKeywords } from './retail-cabinets';
import { ALL_CARTONS, cartonFor, marketInfo, productCondition } from './cartons';
import { tapCards, kitchenTap, tapTerms } from './tap-products';
import { activeSinks as SINKS } from './reviewed-sinks';
import { sinkProduct, sinkTerms, sinkKey } from './sink-products';
import { OPENING_MODELS } from '@/data/designer-openings';
import { CLINKER_PACKS } from '@/data/designer-clinker';
import { GYPSUM_SAWS, STEGU_SUPPLIES, steguTerms } from '@/data/designer-stegu';
import { gypsumCard, matchesGypsumJoint } from './gypsum';
import { LINERIO_GLUE, linerioTerms, linerioTrims } from '@/data/designer-linerio';
import { INSTALLATION_CARDS } from '@/data/designer-supplies';
import { SHOP_PRICES } from '@/data/designer-shop-prices';
import { MATCHED_CARDS } from '@/data/designer-compared';
import { RUG_CARDS, rugTerms } from './rug-cards';
import { roomFixtures as FIXTURES, incompleteFixtures } from './all-fixtures';
import { parseProductLink } from './product-link';
import { brickKeywords, ceilingPaint, saleUnit, FINISH_CATALOG, resolveFloorMaterial, resolveWallMaterial } from './finish-catalog';
import { WALL_IDS } from './walls';
import { tiledSides, zoneArea, zonePaint, zoneSettings } from './wall-zones';
import { productTerms, matchesTerms, isTileTitle } from './search';
import { packOffers } from './supply-range';
import { toGood, shopQuery, type Hit } from './products';
import { stores, type Store } from './store-finishes';

const finishes = new Map(FINISH_CATALOG.map((p) => [p.sourceUrl, p]));
const observations = new Map<string, { value: number; fetchedAt: string; unit: 'szt.' | 'opak.' | 'kpl.' }>(
  SHOP_PRICES.map((p) => [p.sourceUrl, p])
);
export const observedPrice = (url: string) => observations.get(url);
const models = new Map([...FIXTURES, ...incompleteFixtures, ...RUG_CARDS].map((p) => [p.sourceUrl, p]));
export function asShopGood(hit: Hit, tool = false): RoomGood {
  const paint = painting.get(hit.url);
  if (paint) tool = paint.group === 'tools';
  const product = finishes.get(hit.url);
  const model = sinkProduct(sinkKey(hit)) ? undefined : models.get(hit.url);
  const good = toGood(linkedHit(hit) ?? hit);
  const partial = cartonFor(good.id);
  const condition = productCondition(hit.url);
  const storeNote = condition ? ' · '+condition[0].toLowerCase()+condition.slice(1) : '';
  const mural=muralCards.get(good.id);
  if(mural)return {...good,name:mural.name,url:mural.sourceUrl,image:mural.image,price:mural.value,
    store:good.store+' · '+mural.fetchedAt.split('-').reverse().join('.')+storeNote};
  if (partial && !product) {
    return {...good, name:partial.name, url:partial.sourceUrl, image:partial.image ?? good.image,
      price:partial.value, unit:partial.unit ?? (partial.pack?'opak.':good.unit), packM2:partial.pack,
      store:good.store+(partial.referenceOnly?'':' · '+partial.fetchedAt.split('-').reverse().join('.'))+storeNote};
  }
  const observed = observations.get(hit.url);
  if (!product && !model) {
    if (observed) {
      // Only the unit explicitly observed for this card is eligible.
      return {
        ...good,
        kind: tool ? 'tool' : 'material',
        unit: observed.unit,
        price: observed.value,
        store: good.store + ' · ' + observed.fetchedAt.split('-').reverse().join('.') + storeNote,
      };
    }
    return tool ? { ...good, kind: 'tool' } : good;
  }
  const date = (product?.fetchedAt ?? model?.fetchedAt)?.split('-').reverse().join('.');
  return {
    ...good,
    name: product?.namePl ?? model!.name,
    image: product?.image ?? model?.image ?? good.image,
    unit: product ? saleUnit(product) : model?.kitUnit ? 'kpl.' : 'szt.',
    packM2: product && saleUnit(product) === 'opak.' ? product.packageM2 : undefined,
    price: product?.packagePricePLN ?? model?.value,
    store: good.store + (date ? ' · ' + date : '') + storeNote,
  };
}
export function measuredGood(good: RoomGood, design: RoomDesign) {
  if (!good.url) return false;
  const matches = (url?:string) => {
    if(url===good.url)return true;
    const link=url && parseProductLink(url);
    return !!link && good.id==='store:'+link.store+':'+link.sku;
  };
  return (
    muralsFor(design,good.id).length>0 ||
    design.openings.some(o=>o.shopKey===good.id) ||
    design.items.some(t=>t.kind==='bed'&&(t.bedding?.mattress===good.id||t.bedding?.support===good.id)) ||
    matches(ceilingPaint(design)?.sourceUrl) ||
    matches(resolveFloorMaterial(design)?.sourceUrl) ||
    WALL_IDS.some((w) => matches(resolveWallMaterial(design, w)?.sourceUrl)) ||
    tiledSides(design, 'all').some(
      (w) =>
        matches(zonePaint(design, zoneSettings(design, w).paintId)?.sourceUrl) &&
        zoneArea(design, w).paint > 1e-8
    )
  );
}
type Links = Record<string, { name: string; image?: string; ean?: string; category?: string }>;
const cards: Links = { ...require('../../data/designer-links.json') };
export const linkedCards: Readonly<Links> = cards;
for (const h of [...HANDLES,...WORKTOPS]) {
  // Both importers verify the label against Bricomarché's EAN field or
  // Castorama's gtin13 and product spec. Merkury articles stay separate.
  const prior = cards[h.sourceUrl];
  const label = h.store === 'castorama' ? h.sku : bricoLabel(h.sourceUrl);
  const ean = validGtin(label) ? label : prior?.ean;
  cards[h.sourceUrl] = { ...prior, name:h.name, image:h.image, ean };
  observations.set(h.sourceUrl, { value:h.value, unit:h.unit, fetchedAt:h.fetchedAt });
}
for (const item of MATCHED_CARDS) {
  cards[item.sourceUrl] = { name: item.name, image: item.image, ean: item.sku };
  if (item.value != null)
    observations.set(item.sourceUrl, { value: item.value, unit: item.unit, fetchedAt: item.fetchedAt });
}
for (const c of ALL_CARTONS) cards[c.sourceUrl]={...cards[c.sourceUrl],name:c.name,image:c.image};
for (const p of [...bedParts.values(),...manualBedroom.values()]) {
  cards[p.sourceUrl]={...cards[p.sourceUrl],name:p.name,image:p.image};
  observations.set(p.sourceUrl,{value:p.value,unit:'szt.',fetchedAt:p.fetchedAt});
}
for (const p of bathTapCards.values()) {
  const prior=cards[p.sourceUrl];
  cards[p.sourceUrl]={...prior,name:p.name,image:p.image??prior?.image,ean:p.ean??prior?.ean};
  if(p.value!=null) observations.set(p.sourceUrl,{value:p.value,unit:'szt.',fetchedAt:p.fetchedAt});
}
export const bathManual = new Map(BATH_MANUAL.map(t=>['store:'+t.store+':'+t.sku,t]));
for (const p of [...SHOWER_TRAYS,...BATH_MANUAL]) {
  cards[p.sourceUrl]={...cards[p.sourceUrl],name:p.name,image:p.image};
  if(p.value!=null) observations.set(p.sourceUrl,{value:p.value,unit:'szt.',fetchedAt:p.fetchedAt});
}
for (const p of tapCards.values()) {
  const prior=cards[p.sourceUrl];
  cards[p.sourceUrl]={...prior,name:p.name,image:p.image??prior?.image,ean:p.ean??prior?.ean};
  if(p.value!=null)observations.set(p.sourceUrl,{value:p.value,unit:'szt.',fetchedAt:p.fetchedAt});
}
for (const p of SINKS) {
  cards[p.sourceUrl]={...cards[p.sourceUrl],name:p.name,image:p.image};
  if (p.value!=null) observations.set(p.sourceUrl,{value:p.value,unit:p.kit?'kpl.':'szt.',fetchedAt:p.fetchedAt});
  else observations.delete(p.sourceUrl);
}
for (const p of OPENING_MODELS) {
  const prior=cards[p.sourceUrl];
  cards[p.sourceUrl]={...prior,name:p.name,image:p.image??prior?.image,ean:p.ean??prior?.ean};
  if(p.value!=null)observations.set(p.sourceUrl,{value:p.value,unit:'szt.',fetchedAt:p.fetchedAt});
}
const whiteLabels = new Map(WHITE_PAINTS.map(p=>[p.sourceUrl, [p.detail,p.colour,p.article,'farba sufit ściany'].filter(Boolean).join(' ')]));
const painting = new Map(PAINT_CARDS.map(p => [p.sourceUrl, p]));
const accessories = [...INSTALLATION_CARDS, ...PAINT_CARDS, LINERIO_GLUE, ...linerioTrims, ...STEGU_SUPPLIES, ...GYPSUM_SAWS, ...CLINKER_PACKS];
export const installationCards = new Map(accessories.map(p => [p.sourceUrl, p]));
for (const p of accessories) {
  cards[p.sourceUrl] = {...cards[p.sourceUrl], name:p.name, image:p.image, ean:'ean' in p ? p.ean : undefined};
  if(p.value != null) observations.set(p.sourceUrl, {value:p.value, unit:p.unit, fetchedAt:p.fetchedAt});
}
// Keep the verified EAN on both listings. Store SKUs remain distinct for checkout.
for (const c of appliances) {
  const ean = applianceSpec(c)?.ean;
  if (validGtin(ean)) cards[c.sourceUrl] = { ...cards[c.sourceUrl], name:c.name, image:c.image, ean };
}
const pairs = new Map<string, string[]>();
for (const m of muralCards.values()) cards[m.sourceUrl]={...cards[m.sourceUrl],name:m.name,image:m.image};
for (const p of RUG_CARDS) cards[p.sourceUrl]={...cards[p.sourceUrl],name:p.name,image:p.image,ean:p.rug?.ean??cards[p.sourceUrl]?.ean};
for (const p of FINISH_CATALOG) {
  if (!p.packEan && !brickKeywords(p) && p.wallFinish !== 'slats' && !gypsumCard(p)) continue;
  const prior = cards[p.sourceUrl];
  cards[p.sourceUrl] = {
    ...prior, name: p.namePl, image: p.image ?? prior?.image,
    ean: p.otherEan ? undefined : p.packEan ?? prior?.ean,
  };
}
for (const [url, card] of Object.entries(cards)) {
  const ean = card.ean ?? bricoLabel(url);
  if (!validGtin(ean) || isWithdrawn(url)) continue;
  if (!card.ean) cards[url] = { ...card, ean };
  const rows = pairs.get(ean) ?? [];
  rows.push(url);
  pairs.set(ean, rows);
}
export function barcode(url?: string) {
  if (!url) return;
  const finish = finishes.get(url);
  if (finish?.otherEan) return;
  const cabinet = cabinetLabels(url);
  if (cabinet.length > 1) return;
  const code = finish?.tileEan ?? cards[url]?.ean ?? bricoLabel(url) ?? cabinet[0];
  return validGtin(code) ? code : undefined;
}
// Keep coverage-based finishes separate from retail observations. Only a
// verified price for a whole can or sealed box can be compared from this view.
function comparisonPrice(url: string) {
  const product = finishes.get(url);
  if (!product) return observations.get(url);
  if (
    !product.packEan ||
    product.otherEan ||
    product.priceKind !== 'zweryfikowana' ||
    !product.packagePricePLN ||
    !Number.isFinite(product.packagePricePLN)
  )
    return;
  return { value: product.packagePricePLN, unit: saleUnit(product), fetchedAt: product.fetchedAt };
}

// Compare one retail item at a time, never loose litres, kg or different dates.
// Only an individually reviewed pair may use different retail unit labels.
export function comparableOffer(good: RoomGood, price?: number) {
  const ownUrl = good.url;
  if (!ownUrl) return;
  const code = barcode(ownUrl);
  const own = comparisonPrice(ownUrl);
  if (!code || !own || price !== own.value || good.unit !== own.unit || isWithdrawn(ownUrl)) return;
  const ref = parseProductLink(ownUrl);
  if (
    !ref ||
    good.id !== 'store:' + ref.store + ':' + ref.sku ||
    good.store !== stores[ref.store] + ' · ' + own.fetchedAt.split('-').reverse().join('.')
  )
    return;
  const finish = finishes.get(ownUrl);
  const quotes = (pairs.get(code) ?? [])
    .flatMap((url) => {
      const other = parseProductLink(url)?.store;
      const offer = comparisonPrice(url);
      if (
        !other ||
        other === ref.store ||
        !offer ||
        offer.fetchedAt !== own.fetchedAt ||
        isWithdrawn(url) ||
        barcode(url) !== code
      )
        return [];
      const twin = finishes.get(url);
      if (finish || twin) {
        if (
          !finish ||
          !twin ||
          !matchingPack(finish, twin) ||
          good.kind !== 'material' ||
          good.packM2 !== (own.unit === 'opak.' ? finish.packageM2 : undefined)
        )
          return [];
      }
      const content =
        own.unit !== offer.unit &&
        good.name === cards[ownUrl]?.name &&
        good.packM2 == null &&
        good.kind === 'material'
          ? sameContainer(
              { url: ownUrl, name: good.name, unit: good.unit, ean: code },
              { url, name: cards[url].name, unit: offer.unit, ean: code }
            )
          : undefined;
      if (own.unit !== offer.unit && !content) return [];
      return [
        {
          url,
          store: stores[other],
          unit: offer.unit,
          content,
          amount: offer.value,
          delta: (Math.round(offer.value * 100) - Math.round(own.value * 100)) / 100,
        },
      ];
    })
    .sort((a, b) => a.amount - b.amount);
  return quotes[0];
}
export function roomComparison(design: RoomDesign, good: RoomGood) {
  if (design.priceOverrides?.[good.id] != null || measuredGood(good, design)) return;
  const quote = comparableOffer(good, good.price);
  if (!quote) return;
  const original = design.goods?.find((g) => g.id === good.id);
  const sibling = design.goods?.find((g) => g.url === quote.url);
  if (
    (original && sibling) ||
    (original && !comparableOffer(original, original.price)) ||
    (sibling &&
      (design.priceOverrides?.[sibling.id] != null ||
        sibling.price !== quote.amount ||
        sibling.unit !== quote.unit ||
        !comparableOffer(sibling, sibling.price)))
  )
    return;
  const count = original?.quantity ?? sibling?.quantity ?? 1;
  return { ...quote, count };
}
export function cheaperOffer(good: RoomGood, price?: number) {
  const match = comparableOffer(good, price);
  if (!match || match.delta <= 0) return;
  return { store: match.store, amount: match.amount, delta: match.delta };
}

// Keep a store change atomic and reversible. Never replace measured lines,
// manually priced items or an alternative already present on a shopping list.
export function cheaperPurchase(design: RoomDesign, good: RoomGood) {
  const alternate = alternativePurchase(design, good);
  return alternate?.price != null && good.price != null && alternate.price < good.price
    ? alternate
    : undefined;
}
export function alternativePurchase(design: RoomDesign, good: RoomGood) {
  if (
    design.priceOverrides?.[good.id] != null ||
    measuredGood(good, design) ||
    design.ownedItemIds?.includes(good.id)
  )
    return;
  const other = comparableOffer(good, good.price);
  if (!other) return;
  const ref = parseProductLink(other.url);
  if (!ref) return;
  const alt = asShopGood(ref, good.kind === 'tool');
  if (
    alt.price !== other.amount ||
    alt.unit !== other.unit ||
    design.ownedItemIds?.includes(alt.id) ||
    alt.packM2 !== good.packM2 ||
    design.priceOverrides?.[alt.id] != null ||
    measuredGood(alt, design) ||
    design.goods?.some((g) => g.id === alt.id)
  )
    return;
  return { ...alt, quantity: good.quantity };
}
export function linkedHit(hit: Hit): Hit | undefined {
  const card = cards[hit.url];
  if (card) return { ...hit, name: card.name, image: card.image };
  const model = models.get(hit.url);
  if (model) return { ...hit, name: model.name, image: model.image };
}
// Some stores call Atlas Plus a mortar ("zaprawa klejowa"), others a glue.
// Restrict aliases to the reviewed bag and size, without rewriting store titles.
const glueTerms = new Map(
  packOffers.filter(p => p.family === 'adhesive')
    .map(p => [p.sourceUrl, productTerms('klej do płytek do gresu do glazury zaprawa klejowa Atlas Plus '+p.size+' kg')])
);
export function matchesProduct(terms: string[], query: string[], url?: string) {
  if (matchesTerms(terms, query)) return true;
  const aliases = url && glueTerms.get(url);
  return !!aliases && query.some(t => t.startsWith('klej') || t.startsWith('zapraw')) &&
    matchesTerms([...terms, ...aliases], query);
}
export function paintTerms(url?: string) {
  if (url && whiteLabels.has(url)) return whiteLabels.get(url)!;
  const p = url && painting.get(url);
  if (!p) return '';
  return [p.roller && 'zestaw malarski wałek malarski z rączką kuweta malarska',
    p.primer && 'pędzel malarski do gruntowania gruntu podkład gruntujący',
    p.brush && 'pędzel malarski', p.sheets && 'folia malarska 4 5 m',
    p.tape && 'taśma malarska ' + p.tape + ' m'].filter(Boolean).join(' ');
}
// Preserve the final title and photograph when several feeds list one URL.
export const supplementalIndex = stagedIndex(function* buildSupplemental() {
  const indexed = new Map<string, Hit>();
  function add(url: string, name: string, image?: string) {
    const prior = indexed.get(url);
    const ref = prior ?? parseProductLink(url);
    if (!ref) return;
    if (!prior) {
      const key = sinkKey(ref);
      if (!cards[url] && ref.store !== 'bricomarche' && !radiatorBySku(ref) && !bedModels.has(key) && !marketInfo(key)) return;
      if (isWithdrawnCard({ sourceUrl: url, store: ref.store, sku: ref.sku })) return;
    }
    indexed.set(url, { ...ref, name, image: image ?? prior?.image });
  }
  let n = 0;
  for (const [url, c] of Object.entries(cards)) {
    add(url, c.name, c.image);
    if (++n % 64 === 0) yield;
  }
  for (const p of FINISH_CATALOG) {
    add(p.sourceUrl, p.namePl, p.image);
    if (++n % 64 === 0) yield;
  }
  for (const m of models.values()) {
    add(m.sourceUrl, m.name, m.image);
    if (++n % 64 === 0) yield;
  }
  const rows: { hit: Hit; terms: string[] }[] = [];
  for(const hit of indexed.values()) {
    const finish = finishes.get(hit.url);
    const opening=openingProduct('store:'+hit.store+':'+hit.sku);
    const terms = kitchenTap(sinkKey(hit)) ? tapTerms(kitchenTap(sinkKey(hit))!) : sinkProduct(sinkKey(hit)) ? sinkTerms(sinkProduct(sinkKey(hit))!) : opening?openingTerms(opening):productTerms([hit.name,paintTerms(hit.url),brickKeywords(finish),linerioTerms(hit.url),steguTerms(hit.url),heatTerms(hit.url),models.get(hit.url)?.kind==='bed'||bedParts.has(sinkKey(hit))?bedTerms(hit.url):'',rugTerms(models.get(hit.url)),applianceTerms(models.get(hit.url)),models.get(hit.url)?.colour, hit.sku, marketInfo(sinkKey(hit))?.article, barcode(hit.url), finish?.packEan, finish?.otherEan, finish && (finish.wallFinish === 'slats' || gypsumCard(finish)) ? finish.searchKeywords : '', handleTerms(handleByUrl(hit.url)), worktopTerms(worktopByUrl(hit.url)), cabinetKeywords(hit.url), deviceAliases(hit.name)].join(' '));
    const article = storeArticle(hit.url);
    if (article && !terms.includes(article)) terms.push(article);
    rows.push({hit,terms});
    if (++n % 64 === 0) yield;
  }
  return rows;
});

export function supplementalHits(query: string, store?: Store) {
  const {tokens:terms,store:shop} = shopQuery(query, store);
  const measures = stoveMeasures(query);
  if (!terms.length) return [];
  const cached = supplementalIndex.read();
  const tilesOnly = terms.includes('plytka') && isTileTitle(query);
  const found = new Map<string, Hit>();
  const accept = (hit: Hit) =>
    (!shop || shop === hit.store) &&
    (!tilesOnly || !!gypsumCard(finishes.get(hit.url)) || isTileTitle(hit.name));
  for (const { hit, terms: words } of cached) {
    if (found.has(hit.url)) continue;
    if (!matchesProduct(words, terms, hit.url) || !measures(models.get(hit.url))) continue;
    const candidate = finishes.get(hit.url);
    if (candidate && !matchesGypsumJoint(candidate, query)) continue;
    const code = barcode(hit.url);
    const matches = code ? pairs.get(code) : undefined;
    if (!matches || matches.length < 2) {
      if (accept(hit)) found.set(hit.url, hit);
      continue;
    }
    // Alternate shop titles may use completely different wording for the same barcode.
    for (const url of matches) {
      const ref = parseProductLink(url);
      const sibling = ref && linkedHit(ref);
      if (sibling && accept(sibling)) found.set(url, sibling);
    }
  }
  return Array.from(found.values());
}
