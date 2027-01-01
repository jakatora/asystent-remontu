import type { DesignerRoomType, RoomGood } from '@/types/room-designer';
import { FIXTURES } from '@/data/designer-models';
import { PARTIAL_FIXTURES } from '@/data/designer-partial-models';
import { FINISH_CATALOG, type FinishProduct } from './finish-catalog';
import { asShopGood, isWithdrawn, linkedCards } from './local-shop';
import { parseProductLink } from './product-link';
import { shopQuery, tileCandidates, toGood, type Hit } from './products';
import { ceramicCandidate, matchesTerms, productTerms, isTileTitle } from './search';
import type { Store } from './store-finishes';
import type { PartialFixtureCard } from './fixture-products';

export const departments = {
  tiles: 'Płytki',
  paint: 'Farby',
  floors: 'Podłogi',
  walls: 'Tapety i panele',
  bath: 'Łazienka',
  kitchen: 'Kuchnia',
  furniture: 'Meble',
  lighting: 'Oświetlenie',
  tools: 'Narzędzia',
  other: 'Pozostałe',
} as const;
export type Department = keyof typeof departments;
type Entry = {
  good: RoomGood;
  shop: Store;
  group: Department;
  finish?: FinishProduct;
  model?: PartialFixtureCard;
  terms?: string[];
};
let catalog: Map<string, Entry> | undefined;
function department(category: string, finish?: FinishProduct, model?: PartialFixtureCard): Department {
  if (finish) {
    switch (finish.category) {
      case 'plytki-scienne':
      case 'plytki-podlogowe':
        return 'tiles';
      case 'podlogi':
        return 'floors';
      case 'farby':
        return 'paint';
      default:
        return 'walls';
    }
  }
  if (model) {
    if (/^(bathtub|shower|toilet|washbasin|washer|towel-radiator|mirror)$/.test(model.kind)) return 'bath';
    if (model.cabinet || /^(stove|fridge|range-hood|sink|kitchen-counter)$/.test(model.kind))
      return 'kitchen';
    if (/lamp|light/.test(model.kind)) return 'lighting';
    if (/radiator|partition|outlet|rug|plant|wall-tv/.test(model.kind)) return 'other';
    return 'furniture';
  }
  if (/^(pedzle-|walki$|wkretarki|szlifierki|mlotki|maszynki-|narzedzia-)/.test(category)) return 'tools';
  if (/^(plytki-|mozaika|gres-)/.test(category)) return 'tiles';
  if (/^farby-/.test(category)) return 'paint';
  if (/^(lampy-|plafoniery|oswietlenie-|reflektorki-|kinkiety)/.test(category)) return 'lighting';
  if (/^(panele-podlogowe|podklady-podlogowe|listwy-przypodlogowe)/.test(category)) return 'floors';
  if (/^(tapety|panele-scienne)/.test(category)) return 'walls';
  if (/lazienkow|prysznic|umywalk|^wann|^baterie|^natryski/.test(category)) return 'bath';
  return 'other';
}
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
    const group = department(category.split('/').pop()!, finish, model);
    const good = asShopGood({ ...hit, url }, group === 'tools');
    if (!rows.has(good.id)) rows.set(good.id, { good, shop: hit.store, group, finish, model });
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
export function browseHit(hit: Hit) {
  return entries().get('store:' + hit.store + ':' + hit.sku)?.good ?? asShopGood(hit);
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
      additional.push({ good, group: 'tiles', shop: hit.store });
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
    const { good, finish, model } = entry;
    entry.terms ??= productTerms(
      [
        good.name,
        good.id.split(':').pop(),
        finish?.searchKeywords,
        finish?.formatLabel,
        model?.series,
        linkedCards[good.url!]?.ean,
      ].join(' ')
    );
    if (matchesTerms(entry.terms, parsed.tokens)) results.push(good);
  }
  return results;
}
