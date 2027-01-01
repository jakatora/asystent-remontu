import type { RoomDesign, RoomGood } from '@/types/room-designer';
import { SHOP_PRICES } from '@/data/designer-shop-prices';
import { FIXTURES } from '@/data/designer-models';
import { PARTIAL_FIXTURES } from '@/data/designer-partial-models';
import { parseProductLink } from './product-link';
import { saleUnit, FINISH_CATALOG, resolveFloorMaterial, resolveWallMaterial } from './finish-catalog';
import { WALL_IDS } from './walls';
import { productTerms, matchesTerms } from './search';
import { toGood, shopQuery, type Hit } from './products';
import { type Store } from './store-finishes';

const finishes = new Map(FINISH_CATALOG.map((p) => [p.sourceUrl, p]));
const observations = new Map(SHOP_PRICES.map((p) => [p.sourceUrl, p]));
export const observedPrice = (url: string) => observations.get(url);
const models = new Map([...FIXTURES, ...PARTIAL_FIXTURES].map((p) => [p.sourceUrl, p]));
export function asShopGood(hit: Hit, tool = false): RoomGood {
  const product = finishes.get(hit.url);
  const model = models.get(hit.url);
  const good = toGood(linkedHit(hit) ?? hit);
  const observed = observations.get(hit.url);
  if (!product && !model) {
    if (observed) {
      // Only the unit explicitly observed for this card is eligible.
      return {
        ...good,
        kind: tool ? 'tool' : 'material',
        unit: observed.unit,
        price: observed.value,
        store: good.store + ' · ' + observed.fetchedAt.split('-').reverse().join('.'),
      };
    }
    return tool ? { ...good, kind: 'tool' } : good;
  }
  const date = (product?.fetchedAt ?? model?.fetchedAt)?.split('-').reverse().join('.');
  return {
    ...good,
    name: product?.namePl ?? model!.name,
    image: product?.image ?? model?.image ?? good.image,
    unit: product ? saleUnit(product) : 'szt.',
    price: product?.packagePricePLN ?? model?.value,
    store: good.store + (date ? ' · ' + date : ''),
  };
}
export function measuredGood(good: RoomGood, design: RoomDesign) {
  if (!good.url) return false;
  return (
    resolveFloorMaterial(design)?.sourceUrl === good.url ||
    WALL_IDS.some((w) => resolveWallMaterial(design, w)?.sourceUrl === good.url)
  );
}
type Links = Record<string, { name: string; category: string; image?: string }>;
const cards = require('../../data/designer-links.json') as Links;
export function linkedHit(hit: Hit): Hit | undefined {
  const card = cards[hit.url];
  if (card) return { ...hit, name: card.name, image: card.image };
  const model = models.get(hit.url);
  if (model) return { ...hit, name: model.name, image: model.image };
}
let cached: { hit: Hit; terms: string[] }[] | undefined;
export function supplementalHits(query: string, store?: Store) {
  const parsed = shopQuery(query, store);
  if (parsed.store && parsed.store !== 'bricomarche') return [];
  if (!cached) {
    const indexed = new Map<string, Hit>();
    function add(url: string, name: string, image?: string) {
      const ref = parseProductLink(url);
      if (ref?.store === 'bricomarche') indexed.set(url, { ...ref, name, image: image ?? indexed.get(url)?.image });
    }
    for (const [url, c] of Object.entries(cards)) add(url, c.name, c.image);
    for (const p of FINISH_CATALOG) add(p.sourceUrl, p.namePl, p.image);
    for (const m of models.values()) add(m.sourceUrl, m.name, m.image);
    cached = Array.from(indexed.values(), (hit) => ({
      hit,
      terms: productTerms(hit.name + ' ' + hit.sku + ' bricomarche'),
    }));
  }
  const terms = parsed.tokens;
  if (!terms.length) return [];
  return cached.filter((row) => matchesTerms(row.terms, terms)).map((row) => row.hit);
}
