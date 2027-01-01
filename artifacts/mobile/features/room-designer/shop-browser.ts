import type { DesignerRoomType, RoomGood } from '@/types/room-designer';
import { openingProduct, openingTerms } from './opening-products';
import { FIXTURES } from '@/data/designer-models';
import { PARTIAL_FIXTURES } from '@/data/designer-partial-models';
import { FINISH_CATALOG, type FinishProduct } from './finish-catalog';
import { asShopGood, isWithdrawn, linkedCards } from './local-shop';
import { parseProductLink } from './product-link';
import { shopQuery, tileCandidates, toGood, type Hit } from './products';
import { ceramicCandidate, matchesTerms, productTerms, isTileTitle } from './search';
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
let catalog: Map<string, Entry> | undefined;
function entries() {
  if (catalog) return catalog;
  const rows = new Map<string, Entry>();
  const byBarcode = new Map<string, string>();
  for (const card of Object.values(linkedCards)) {
    if (card.ean && card.category) byBarcode.set(card.ean, card.category);
  }
  function add(url: string, finish?: FinishProduct, model?: PartialFixtureCard) {
    const hit = parseProductLink(url);
    if (!hit || isWithdrawn(url)) return;
    const card = linkedCards[url];
    const category = card?.category ?? (card?.ean && byBarcode.get(card.ean)) ?? '';
    const opening=openingProduct('store:'+hit.store+':'+hit.sku);
    const [group, section] = opening ? ['joinery' as const, opening.kind==='door'?'Drzwi':'Okna'] : sectionFor(category, finish, model);
    const good = asShopGood({ ...hit, url }, group === 'tools');
    if (!rows.has(good.id)) rows.set(good.id, { good, shop: hit.store, group, section, finish, model });
  }
  // Prefer entries whose verified metadata allows applying them to the plan.
  for (const p of FINISH_CATALOG) add(p.sourceUrl, p);
  for (const m of [...FIXTURES, ...PARTIAL_FIXTURES]) add(m.sourceUrl, undefined, m);
  for (const url of Object.keys(linkedCards)) add(url);
  const score = (r: Entry) =>
    Number(r.good.price != null) * 4 + Number(!!r.good.image) * 2 + Number(!!(r.finish || r.model));
  catalog = new Map([...rows].sort((a, b) => score(b[1]) - score(a[1])));
  return catalog;
}
export function localDepartment(shop?: Store, room?: DesignerRoomType, priced = false) {
  return [...entries().values()].filter(
    (r) =>
      (!shop || shop === r.shop) &&
      !(room === 'lazienka' && r.finish?.dryOnly) &&
      (!priced || r.good.price != null)
  );
}
export function browseHit(hit: Hit, tool = false) {
  return entries().get('store:' + hit.store + ':' + hit.sku)?.good ?? asShopGood(hit, tool);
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
function matchCard(entry: Entry, tokens: string[]) {
  const { good, finish, model } = entry;
  const opening=openingProduct(good.id);
  entry.terms ??= opening ? openingTerms(opening) : productTerms(
    [
      good.name,
      good.id.split(':').pop(),
      finish?.searchKeywords,
      finish?.formatLabel,
      model?.series,
      linkedCards[good.url!]?.ean,
    ].join(' ')
  );
  return matchesTerms(entry.terms, tokens);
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
  const counts = new Map<string, number>();
  const items: Entry[] = [];
  for (const entry of catalog) {
    if (
      (group && entry.group !== group) ||
      (store && entry.shop !== store) ||
      (priced && entry.good.price == null)
    )
      continue;
    if (tokens.length && !matchCard(entry, tokens)) continue;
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
  if (!parsed.tokens.length) return [];
  const tiles = parsed.tokens.includes('plytka') && isTileTitle(query);
  const results: RoomGood[] = [];
  for (const entry of entries().values()) {
    if (
      (parsed.store && parsed.store !== entry.shop) ||
      (tools && entry.group !== 'tools') ||
      (tiles && entry.group !== 'tiles')
    )
      continue;
    if (matchCard(entry, parsed.tokens)) results.push(entry.good);
  }
  return results;
}
