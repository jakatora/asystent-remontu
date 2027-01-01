import type { RoomGood } from '@/types/room-designer';
import { stores, storeFor, type Store } from './store-finishes';
import { searchTerms, matchesTerms, productTerms, isTileTitle } from './search';

export type Hit = { store: Store; sku: string; name: string; url: string; image?: string | null };
export type Page = { items: Hit[]; after: number | null; sources: { store: Store; products: number }[] };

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

let cache: { hit: Hit; terms: string[] }[] | undefined;
type PackedRow = [Store, string, string, string, string | null];
function tileRows(): PackedRow[] {
  return require('../../data/designer-tiles.json') as PackedRow[];
}

export function knownTile(hit: Hit): Hit | undefined {
  const row = tileRows().find(([shop, sku]) => hit.store === shop && hit.sku === sku);
  if (!row) return;
  const [store, sku, name, url, image] = row;
  return { store, sku, name, url, image };
}

export function packedResults(query: string, shop?: Store, after = 0): Page {
  const tokens = searchTerms(query);
  cache ??= tileRows().map(
    ([store, sku, name, url, image]) => ({
      hit: { store, sku, name, url, image },
      terms: productTerms(name + ' ' + sku + ' ' + stores[store]),
    })
  );
  const items: Hit[] = [];
  let next: number | null = null;
  for (let i = after; i < cache.length; i++) {
    const { hit, terms } = cache[i];
    if (tokens.includes('plytka') && !isTileTitle(hit.name)) continue;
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
  const tokens = searchTerms(query).slice(0, 11);
  if (!tokens.length) return { items: [], after: null, sources: [] };
  if (tokens.includes('plytka')) tokens.push('finishcandidate');
  const url =
    endpoint + '?terms=' + encodeURIComponent(tokens.join(' ')) + '&after=' + after + (shop ? '&store=' + shop : '');
  const response = await fetch(url, { signal });
  if (!response.ok) throw Error('index unavailable');
  const data = (await response.json()) as Page;
  if (!Array.isArray(data.items) || !Array.isArray(data.sources)) throw Error('invalid page');
  return { ...data, items: data.items.filter(validHit) };
}

export function parseDecimal(value: string, min: number, max: number) {
  const normalized = value.trim().replace(',', '.');
  if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(normalized)) return undefined;
  const n = Number(normalized);
  return n >= min && n <= max ? n : undefined;
}
