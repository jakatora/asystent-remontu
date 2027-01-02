import { stagedIndex, prepareIndexes } from './staged-index';
import { storeArticle, cabinetLabels } from './catalog-references';
import { steguTerms } from '@/data/designer-stegu';
import { linerioTerms } from '@/data/designer-linerio';
import { finishQuery } from './finish-properties';
import { heatTerms } from './radiators';
import {manualBedroom,partByKey,bedTerms} from './bed-products';
import {muralCards} from './mural-catalog';
import type { DesignerRoomType, RoomGood } from '@/types/room-designer';
import { worktopByUrl,worktopTerms } from './worktop-index';
import { handleByUrl, handleTerms } from './handle-index';
import { cabinetKeywords } from './retail-cabinets';
import { cartonFor, cartonIssue, marketInfo, tileDetails } from './cartons';
import { lightKeywords } from './search';
import { onlineKinds } from './online-kinds';
import { bathTap,bathTapTerms,tapSections } from './bath-tap-products';
import { bathSearch, trayProduct } from './shower-trays';
import { barcode, bathManual, matchesProduct, supplementalIndex } from './local-shop';
import { kitchenTap, tapTerms } from './tap-products';
import { sinkProduct, sinkTerms, sinkKey } from './sink-products';
import { openingProduct, openingTerms } from './opening-products';
import { RUG_CARDS,rugTerms } from './rug-cards';
import { roomFixtures as FIXTURES, incompleteFixtures } from './all-fixtures';
import { applianceTerms, stoveMeasures } from './appliance-products';
import { basinTerms } from './basin';
import { FINISH_CATALOG, brickKeywords, type FinishProduct } from './finish-catalog';
import { deviceAliases } from './electric-kind';
import { asShopGood, isWithdrawn, linkedCards, installationCards, paintTerms } from './local-shop';
import { parseProductLink } from './product-link';
import { isWithdrawnCard } from './withdrawn-products';
import { isLinerioPanel } from './linerio-placement';
import { shopQuery, tileCandidates, toGood, type Hit } from './products';
import { ceramicCandidate, productTerms, isTileTitle } from './search';
import type { Store } from './store-finishes';
import type { PartialFixtureCard } from './fixture-products';

import { sectionFor, type Department } from './shop-sections';
export { departments, type Department } from './shop-sections';

type Entry = {
  good: RoomGood;
  shop: Store;
  group: Department;
  section: string;
  finish?: FinishProduct;
  model?: PartialFixtureCard;
  terms?: string[];
};
const departmentIndex = stagedIndex(function* buildDepartments() {
  let n = 0;
  const rows = new Map<string, Entry>();
  const byBarcode = new Map<string, string>();
  for (const card of Object.values(linkedCards)) {
    if (card.ean && card.category) byBarcode.set(card.ean, card.category);
    if (++n % 256 === 0) yield;
  }
  function add(url: string, finish?: FinishProduct, model?: PartialFixtureCard) {
    const hit = parseProductLink(url);
    if (!hit) return;
    const key = sinkKey(hit);
    if (rows.has(key) || isWithdrawnCard({sourceUrl:url,store:hit.store,sku:hit.sku})) return;
    const card = linkedCards[url];
    const category = card?.category ?? (card?.ean && byBarcode.get(card.ean)) ?? '';
    const opening = openingProduct(key);
    const accessory = installationCards.get(url);
    const mixer = bathTap(key);
    const part = partByKey(key);
    const [group, section] = manualBedroom.has(key) ? ['furniture','Sprawdź wymiary'] as const
      : part ? ['furniture',part.kind==='support'?'Stelaże łóżek':'Materace'] as const
      : muralCards.has(key) ? ['walls','Fototapety'] as const
      : bathManual.has(key) ? ['bath','Sprawdź wymiary'] as const
      : mixer ? ['bath',tapSections[mixer.target]] as const
      : trayProduct(key) ? ['bath','Brodziki'] as const
      : worktopByUrl(url) ? ['kitchen','Blaty'] as const
      : handleByUrl(url) ? ['kitchen','Uchwyty i gałki'] as const
      : kitchenTap(key) ? ['kitchen','Baterie kuchenne'] as const
      : cartonFor(key) ? ['tiles','Sprawdź parametry'] as const
      : sinkProduct(key) ? ['kitchen','Zlewy'] as const
      // A roller kit is searchable under tools. asShopGood still marks kits
      // with film or tape as consumables to avoid sharing them across rooms.
      : accessory && 'roller' in accessory && accessory.roller ? ['tools',accessory.section] as const
      : accessory ? [accessory.group,accessory.section] as const
      : opening ? ['joinery' as const, opening.kind === 'door' ? 'Drzwi' : 'Okna']
      : sectionFor(category, finish, model);
    const good = asShopGood({ ...hit, url }, group === 'tools');
    rows.set(key, { good, shop: hit.store, group, section, finish, model });
  }
  // Prefer entries whose verified metadata allows applying them to the plan.
  for (const p of FINISH_CATALOG) {
    add(p.sourceUrl, p);
    if (++n % 64 === 0) yield;
  }
  for (const m of muralCards.values()) add(m.sourceUrl);
  for (const m of [...FIXTURES, ...incompleteFixtures, ...RUG_CARDS]) {
    add(m.sourceUrl, undefined, m);
    if (++n % 64 === 0) yield;
  }
  for (const url of Object.keys(linkedCards)) {
    add(url);
    if (++n % 64 === 0) yield;
  }
  const score = (r: Entry) =>
    Number(r.good.price != null) * 4 + Number(!!r.good.image) * 2 + Number(!!(r.finish || r.model));
  return new Map([...rows].sort((a, b) => score(b[1]) - score(a[1])));
});
const entries = departmentIndex.read;
export function localDepartment(shop?: Store, room?: DesignerRoomType, priced = false, includeWallPicker = false) {
  return [...entries().values()].filter(
    (r) =>
      (!shop || shop === r.shop) &&
      (room !== 'lazienka' || !r.finish?.dryOnly || (includeWallPicker && isLinerioPanel(r.finish))) &&
      !(room && cartonIssue(r.good.id,room)) &&
      (!priced || r.good.price != null)
  );
}
// The online index may not respond for every store. Only show exact local
// identifiers for those stores, never numbers guessed from titles or dimensions.
export function productCodes({ good, finish }: Pick<Entry, 'good' | 'finish'>) {
  const values = [
    barcode(good.url), storeArticle(good.url), finish?.packEan, finish?.otherEan,
    finish?.tileArticle, ...cabinetLabels(good.url),
  ];
  return [...new Set(values.filter((c): c is string => !!c && /^\d{6,14}$/.test(c)))];
}

let numbered: Map<string, Entry[]> | undefined;
function codeEntries(number: string) {
  if (!numbered) {
    numbered = new Map();
    for (const entry of entries().values()) {
      const sku = entry.good.id.split(':')[2];
      for (const key of new Set([sku, ...productCodes(entry)])) {
        if (!/^\d{6,14}$/.test(key)) continue;
        const matches = numbered.get(key) ?? [];
        matches.push(entry);
        numbered.set(key, matches);
      }
    }
  }
  return numbered.get(number) ?? [];
}

export function localCodeOffers(number: string, unavailable: readonly Store[]) {
  if (!/^\d{6,14}$/.test(number) || !unavailable.length) return [];
  return codeEntries(number).filter((entry) => unavailable.includes(entry.shop)).map((entry) => entry.good);
}

const toolTerms = new Set([
  ...Object.keys(onlineKinds.tools),
  'klucz',
  'wiertarko',
  'wkretak',
  'srubokret',
  'kielnia',
  'skrobak',
  'grzechotka',
  'mlot',
  'polerka',
  'pilarka',
  'szczypce',
  'kombinerki',
  'klucze',
  'nozyce',
  'dalmiarka',
  'zszywacz',
  'laser',
  'miarka',
  'odkurzacz',
  'przymiar',
  'nozyk',
  'wyrzynarka',
  'agregat',
  'opalarka',
  'imadlo',
  'zacisk',
  'katownik',
  'wyciskacz',
]);
// A search for a tool also finds consumables and parts. Never classify by the tab alone.
export function toolFromTitle(name: string) {
  const terms = productTerms(name);
  const i = terms.findIndex((t) => toolTerms.has(t));
  if (i < 0 || i > 2 || terms[0] === 'farba') return false;
  const phrase = terms.join(' ');
  if (
    /\b(wklad|zapas|zapasowy|raczk\w*|uchwyt|tarcza|ladowarka|akumulator|ostrze|brzeszczot|adapter|pasek|pokrowiec|czesci|papier|dywan|tapeta|dekoracja|plakat|obraz|zabawka|zabawki|ozdoba|figurka|worek|folia|opakowanie|walizka|etui|gabka|sosnowy|bukowy|drazek|prowadnica|rolka)\b/.test(
      phrase
    )
  )
    return false;
  if (
    terms[i] === 'walek' &&
    !terms.some((t) =>
      /^(malars|futrz|welur|akryl|fasad|mikrofi|nylon|lakier|farb|piank|gladz|szpachl|emuls|struktural)/.test(
        t
      )
    )
  )
    return false;
  return true;
}
export function browseHit(hit: Hit) {
  return (
    entries().get('store:' + hit.store + ':' + hit.sku)?.good ?? asShopGood(hit, toolFromTitle(hit.name))
  );
}
export function unclassified(good: RoomGood) {
  return !!good.url && good.id.startsWith('store:') && good.unit === 'szt.' && !entries().has(good.id);
}
// Candidate titles are not verified dimensions, tile colours or intended uses.
// Keep them separate from the measured finishes. Build once when this section is opened.
let additional: Entry[] | undefined;
export function additionalTiles(shop?: Store) {
  if (!additional) {
    const seen = new Set(entries().keys());
    additional = [];
    for (const hit of tileCandidates()) {
      const good = toGood(hit);
      if (seen.has(good.id) || isWithdrawn(hit.url) || !ceramicCandidate(hit.name)) continue;
      seen.add(good.id);
      additional.push({ good, group: 'tiles', section: 'Sprawdź przeznaczenie', shop: hit.store });
    }
    additional.sort((a, b) => Number(!!b.good.image) - Number(!!a.good.image));
  }
  return shop ? additional.filter((r) => r.shop === shop) : additional;
}
export function productActions(good: RoomGood, room: DesignerRoomType) {
  const ref = good.url && parseProductLink(good.url);
  if (!ref || isWithdrawn(ref.url)) return;
  const item = entries().get('store:' + ref.store + ':' + ref.sku);
  if (room === 'lazienka' && item?.finish?.dryOnly) return;
  return item;
}
function cardTerms(entry: Entry) {
  const { good, finish, model } = entry;
  const opening = openingProduct(good.id);
  const sink = sinkProduct(good.id);
  const tap = kitchenTap(good.id);
  const mixer=bathTap(good.id);
  return mixer ? bathTapTerms(mixer) : tap ? tapTerms(tap) : sink ? sinkTerms(sink) : opening
    ? openingTerms(opening)
    : productTerms(
        [
          good.name,
          linerioTerms(good.url),
          steguTerms(good.url),
          heatTerms(good.url),model?.kind==='bed'||partByKey(good.id)?bedTerms(good.url):'',
          deviceAliases(good.name),
          paintTerms(good.url),
          good.id.split(':').pop(),
          marketInfo(good.id)?.article,
          handleTerms(handleByUrl(good.url)),worktopTerms(worktopByUrl(good.url)),
          cabinetKeywords(good.url),
          tileDetails(good.id)?.brand,
          tileDetails(good.id)?.series,
          tileDetails(good.id)?.onlineSeller,
          finish?.searchKeywords,
          brickKeywords(finish),
          finish?.tileEan,
          finish?.formatLabel,
          model?.series,
          rugTerms(model),
          bathSearch(model,trayProduct(good.id)),
          bathManual.get(good.id)?.article,
          basinTerms(model),
          applianceTerms(model),
          model?.colour,
          lightKeywords(model?.light),
          linkedCards[good.url!]?.ean,
        ].join(' ')
      );
}

// Compile terms once. Looking up taps, openings and sinks for every card on
// every keystroke is expensive, especially on repeated SKU / barcode searches.
function entryTerms(entry: Entry) {
  if (!entry.terms) {
    const article = storeArticle(entry.good.url);
    const words = cardTerms(entry);
    entry.terms = article && !words.includes(article) ? [...words, article] : words;
  }
  return entry.terms;
}

// The synchronous read paths can finish an already started index, e.g. when
// entering a department while the text box is still empty.
const wordIndex = stagedIndex(function* buildWords(){
  let count=0;
  for(const entry of entries().values()){
    entryTerms(entry);
    if(++count % 64 === 0) yield;
  }
});
function searchIndexes(products: boolean) {
  return products ? [departmentIndex, wordIndex] : [supplementalIndex];
}
export function localSearchReady(products: boolean) {
  return searchIndexes(products).every(stage => stage.ready());
}
export function prepareLocalSearch(products: boolean, done: () => void) {
  return prepareIndexes(searchIndexes(products),done);
}

function matchCard(entry: Entry, tokens: string[], matchesFinish: ReturnType<typeof finishQuery>) {
  const terms = entryTerms(entry);
  return entry.finish ? matchesFinish(entry.finish, terms) : matchesProduct(terms, tokens, entry.good.url);
}

export function filterDepartment(
  catalog: readonly Entry[],
  group: Department | undefined,
  query: string,
  section: string,
  priced: boolean,
  order: boolean
) {
  const { tokens, store } = shopQuery(query);
  const measures = stoveMeasures(query);
  const matchesFinish = finishQuery(tokens, query);
  const counts = new Map<string, number>();
  const items: Entry[] = [];
  for (const entry of catalog) {
    if (
      (group && entry.group !== group) ||
      (store && entry.shop !== store) ||
      (priced && entry.good.price == null)
    )
      continue;
    if (tokens.length && (!measures(entry.model) || !matchCard(entry, tokens, matchesFinish))) continue;
    counts.set(entry.section, (counts.get(entry.section) ?? 0) + 1);
    if (!section || section === entry.section) items.push(entry);
  }
  // Sorting by the price on a piece and the price on a pack together would be misleading.
  const units = new Set(items.filter((r) => r.good.price != null).map((r) => r.good.unit));
  const unit = group && units.size === 1 ? [...units][0] : undefined;
  if (order && unit) items.sort((a, b) => (a.good.price ?? Infinity) - (b.good.price ?? Infinity));
  return { items, unit, counts };
}

export function searchLocalGoods(query: string, store?: Store, tools = false) {
  const parsed = shopQuery(query, store);
  const measures = stoveMeasures(query);
  const matchesFinish = finishQuery(parsed.tokens, query);
  if (!parsed.tokens.length) return [];
  if (parsed.tokens.length === 1 && /^\d{6,14}$/.test(parsed.tokens[0])) {
    const exact = codeEntries(parsed.tokens[0]);
    if (exact.length)
      return exact
        .filter((e) => (!parsed.store || e.shop === parsed.store) && (!tools || e.group === 'tools'))
        .map((e) => e.good);
  }
  const tiles = parsed.tokens.includes('plytka') && isTileTitle(query);
  const results: RoomGood[] = [];
  for (const entry of entries().values()) {
    if (
      (parsed.store && parsed.store !== entry.shop) ||
      (tools && entry.group !== 'tools') ||
      (tiles && entry.group !== 'tiles')
    )
      continue;
    if (measures(entry.model) && matchCard(entry, parsed.tokens, matchesFinish)) results.push(entry.good);
  }
  return results;
}
