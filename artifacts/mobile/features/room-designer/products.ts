import type { RoomGood } from '@/types/room-designer';
import { stores, storeFor, type Store } from './store-finishes';
import { termsForIndex, matchesTerms, productTerms, isTileTitle, reversedTileSize } from './search';
import { tileRequest } from './tile-query';

export type Hit = {
  cursor?: number;
  store: Store;
  sku: string;
  name: string;
  url: string;
  image?: string | null;
};
export type Page = { items: Hit[]; after: number | null; sources: { store: Store; products: number; created?:string }[] };

export function toGood(hit: Hit): RoomGood {
  return {
    id: 'store:' + hit.store + ':' + hit.sku,
    name: hit.name,
    url: hit.url,
    image: hit.image ?? undefined,
    kind: 'material',
    store: stores[hit.store],
    quantity: 1,
    unit: 'szt.',
  };
}

export function validHit(hit: Hit) {
  return (
    hit &&
    typeof hit.url === 'string' &&
    storeFor(hit.url) === hit.store &&
    !!stores[hit.store] &&
    typeof hit.sku === 'string' &&
    hit.sku.length > 0 &&
    typeof hit.name === 'string' &&
    hit.name.length > 0 &&
    (!hit.image || (typeof hit.image === 'string' && hit.image.startsWith('https://')))
  );
}

// Each row of the index has one reserved FTS token for the source shop.
// Validate the full cursor chain before making the next page reachable.
export async function browseStorePage(
  endpoint: string,
  shop: Store,
  after: number,
  signal: AbortSignal
): Promise<Page> {
  if (!endpoint || !Number.isSafeInteger(after) || after < 0) throw Error('Invalid browse request');
  const res = await fetch(endpoint + '?terms=shop' + shop + '&after=' + after, { signal });
  if (!res.ok) throw Error('Store index unavailable');
  const page = (await res.json()) as Page;
  if (!Array.isArray(page?.items) || page.items.length > 20 || !Array.isArray(page.sources))
    throw Error('Invalid page');
  let cursor = after;
  for (const hit of page.items) {
    if (!validHit(hit) || hit.store !== shop || !Number.isSafeInteger(hit.cursor) || hit.cursor! <= cursor) {
      throw Error('Invalid store row');
    }
    cursor = hit.cursor!;
  }
  const count = page.sources.find((s) => s?.store === shop)?.products;
  if (
    !Number.isSafeInteger(count) ||
    count! < page.items.length ||
    (page.after !== null && (page.after !== cursor || cursor <= after))
  )
    throw Error('Invalid store cursor');
  return page;
}

let cache: { hit: Hit; terms: string[] }[] | undefined;
type PackedRow = [Store, string, string, string, string | null];
function tileRows(): PackedRow[] {
  return require('../../data/designer-tiles.json') as PackedRow[];
}

export function* tileCandidates(): Generator<Hit> {
  for (const [store, sku, name, url, image] of tileRows()) yield { store, sku, name, url, image };
}

export function knownTile(hit: Hit): Hit | undefined {
  const row = tileRows().find(([shop, sku]) => hit.store === shop && hit.sku === sku);
  if (!row) return;
  const [store, sku, name, url, image] = row;
  return { store, sku, name, url, image };
}

export function packedResults(query: string, shop?: Store, after = 0): Page {
  const { tokens, store } = shopQuery(query, shop);
  shop = store;
  if (!tokens.length) return { items: [], after: null, sources: [] };
  cache ??= tileRows().map(([store, sku, name, url, image]) => ({
    hit: { store, sku, name, url, image },
    terms: productTerms(name + ' ' + sku + ' ' + stores[store]),
  }));
  const items: Hit[] = [];
  let next: number | null = null;
  for (let i = after; i < cache.length; i++) {
    const { hit, terms } = cache[i];
    if (tokens.includes('plytka') && isTileTitle(query) && !isTileTitle(hit.name)) continue;
    if ((shop && hit.store !== shop) || !matchesTerms(terms, tokens)) continue;
    if (items.length === 20) {
      next = i;
      break;
    }
    items.push(hit);
  }
  return { items, after: next, sources: [] };
}

export async function searchShops(
  endpoint: string,
  query: string,
  signal: AbortSignal,
  shop?: Store,
  after = 0
): Promise<Page> {
  const { tokens, store } = shopQuery(query, shop);
  if (!tokens.length) return { items: [], after: null, sources: [] };
  const lookup = async (words: string[]): Promise<Page> => {
    const tokens = [...words];
    if (tokens.includes('plytka') && isTileTitle(query)) tokens.push('finishcandidate');
    const url =
      endpoint +
      '?terms=' +
      encodeURIComponent(tokens.join(' ')) +
      '&after=' +
      after +
      (store ? '&store=' + store : '');
    const response = await fetch(url, { signal });
    if (!response.ok) throw Error('index unavailable');
    const data = (await response.json()) as Page;
    if (!Array.isArray(data.items) || !Array.isArray(data.sources)) throw Error('invalid page');
    return { ...data, items: data.items.filter(validHit) };
  };
  const previous = shopQuery(query, shop, true).tokens;
  const requests = new Map<string,string[]>();
  for(const words of [tokens,previous]) {
    if(!words.length) continue;
    requests.set(words.join(' '),words);
    // Retailers alternate between these names. Merge by cursor just like tile orientation.
    const device = words.find(w=>['gniazdko','gniazdo','wlacznik','wlaczniki','wylacznik','lacznik'].includes(w));
    if(device) {
      const variants = device.startsWith('gniazd')?['gniazdko','gniazdo']:['wlacznik','lacznik','wylacznik'];
      for (const word of variants) {
        const alternative = words.map(w=>w===device?word:w);
        requests.set(alternative.join(' '),alternative);
      }
    }
    if(words.includes('dywan')){
      const rugSize=words.find(w=>/^\d+x\d+$/.test(w));
      if(rugSize){
        const inverse=words.map(w=>w===rugSize?w.split('x').reverse().join('x'):w);
        requests.set(inverse.join(' '),inverse);
      }
    }
    const swapped = reversedTileSize(words);
    if(swapped && tileRequest(query)?.size) {
      const other = words.map(w=>w===swapped.size?swapped.reverse:w);
      requests.set(other.join(' '),other);
    }
  }
  if(requests.size === 1) return lookup(tokens);
  // All variants address one SQLite sequence. Advance only past displayed rows.
  const pages = await Promise.all([...requests.values()].map(lookup));
  const rows = pages.flatMap(page=>page.items).filter(
    (h) => Number.isSafeInteger(h.cursor) && h.cursor! > after
  );
  const hits = [...new Map(rows.map((h) => [h.cursor!, h])).values()].sort((a, b) => a.cursor! - b.cursor!);
  const items = hits.slice(0, 20);
  const more = hits.length > 20 || pages.some(page=>page.after != null);
  return { items, after: more ? (items[items.length - 1]?.cursor ?? null) : null, sources: pages[0].sources };
}

export function shopQuery(query: string, store?: Store, original = false) {
  const bedding=/(?:[łl][oó][żz]k[oa]|materac(?:e|em)?|stela[żz](?:e|em)?)(?=\s|$)/i.test(query);
  const raw=bedding?query.replace(/(\d)\s+na\s+(?=\d)/gi,'$1x')
    .replace(/\b(\d{2,3})0\s*[x×]\s*(\d{3})0\s*mm\b/gi,'$1x$2'): /\bdywan(?:y)?\b/i.test(query)?query.replace(/(\d)\s+na\s+(?=\d)/gi,'$1x'):query;
  const words = termsForIndex(tileRequest(raw)?.query ?? raw, original);
  // Store names are metadata in the full-text index, never part of a retailer's product title.
  const aliases: Record<Store, string[]> = {
    leroymerlin: ['leroy', 'merlin', 'leroymerlin'],
    merkurymarket: ['merkury', 'merkurymarket', 'market'],
    castorama: ['castorama'],
    bricomarche: ['bricomarche'],
  };
  const named = (Object.keys(aliases) as Store[]).find((k) =>
    words.some((w) => w !== 'market' && aliases[k].includes(w))
  );
  const tokens = words.filter((w) => !named || !aliases[named].includes(w)).slice(0, 11);
  return { tokens, store: store ?? named };
}

export function parsePurchasePrice(input: string) {
  if(typeof input!=='string')return NaN;
  const raw = input.trim();
  if (!raw) return;
  const price = /^\d{1,6}(?:[.,]\d{1,2})?$/.test(raw) ? Number(raw.replace(',', '.')) : NaN;
  return price > 0 ? price : NaN;
}

export function parseDecimal(value: string, min: number, max: number) {
  const normalized = value.trim().replace(',', '.');
  if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(normalized)) return undefined;
  const n = Number(normalized);
  return n >= min && n <= max ? n : undefined;
}
