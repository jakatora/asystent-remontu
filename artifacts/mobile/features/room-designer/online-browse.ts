import type { DesignerRoomType } from '@/types/room-designer';
import { stores, type Store } from './store-finishes';
import type { Topic, OnlineDepartment } from './online-kinds';
import { allTopics, onlineGroups } from './online-kinds';
import { validHit, shopQuery, type Hit, type Page } from './products';
import { parseProductLink } from './product-link';
import { productTerms, matchesTerms } from './search';

// A reference count, never presented as stock or as a count of compatible models.
const manifest: Record<
  Store,
  { created: string; products: number; counts: Record<string, number> }
> = require('../../data/designer-topics.json');
export const catalogStores = Object.keys(stores) as Store[];
export const countDate = Object.values(manifest)
  .map((s) => s.created.slice(0, 10))
  .sort()
  .at(-1)!
  .split('-')
  .reverse()
  .join('.');
export function topicCount(t: Topic, store?: Store) {
  return (store ? [store] : catalogStores).reduce((sum, s) => sum + (manifest[s].counts[t.words] ?? 0), 0);
}
export function topicsFor(group: OnlineDepartment, query = '') {
  const words = productTerms(query);
  return allTopics.filter(
    (t) => t.group === group && matchesTerms([...productTerms(t.label), ...t.words.split(' ')], words)
  );
}
export function groupsFor(room: DesignerRoomType) {
  const choices: Partial<Record<DesignerRoomType, OnlineDepartment[]>> = {
    lazienka: ['tiles', 'bath', 'supplies'],
    kuchnia: ['kitchen', 'tiles', 'lighting'],
    salon: ['furniture', 'floors', 'lighting'],
    sypialnia: ['furniture', 'decor', 'walls'],
    przedpokoj: ['joinery', 'floors', 'lighting'],
    biuro: ['furniture', 'lighting', 'paint'],
    pokoj: ['furniture', 'paint', 'decor'],
  };
  return [...new Set([...(choices[room] ?? []), ...onlineGroups])];
}
export type StoreCursors = Partial<Record<Store, number>>;
export function initialCursors(shop?: Store): StoreCursors {
  return Object.fromEntries((shop ? [shop] : catalogStores).map((s) => [s, 0]));
}
// A scanned EAN or SKU identifies a product independently of the active category.
// Keep meaningful dimensions (60x120), colours and model names scoped to the topic.
export function productNumber(query: string) {
  const { tokens } = shopQuery(query);
  return tokens.length === 1 && /^\d{6,14}$/.test(tokens[0]) ? tokens[0] : undefined;
}
export function topicTokens(t: Topic | undefined, query: string) {
  const number = productNumber(query);
  if (number) return [number];
  if (!t) throw Error('A product number or a department topic is required');
  const words = [...new Set([...t.words.split(' '), ...shopQuery(query).tokens])];
  if (words.length > 12 || words.some((w) => !/^[a-z0-9.]{1,60}$/.test(w))) throw Error('Search too long');
  return words;
}
export function topicPage(data: Page, store: Store, after: number) {
  if (!Array.isArray(data?.sources) || !Array.isArray(data.items) || data.items.length > 20)
    throw Error('Invalid response');
  const source = data.sources.find((s) => s?.store === store);
  if (!source || !Number.isSafeInteger(source.products) || source.products < data.items.length)
    throw Error('Missing store');
  let last = after;
  for (const hit of data.items) {
    if (!validHit(hit) || hit.store !== store || !Number.isSafeInteger(hit.cursor) || hit.cursor! <= last)
      throw Error('Invalid position');
    const ref = parseProductLink(hit.url);
    if (!ref || ref.store !== store || ref.sku !== hit.sku) throw Error('Mismatched product');
    last = hit.cursor!;
  }
  if (data.after !== null && (data.after !== last || last === after)) throw Error('Invalid continuation');
  const current = source.products === manifest[store].products && source.created === manifest[store].created;
  return { store, current, items: data.items, after: data.after };
}
type Slice = ReturnType<typeof topicPage>;
export type Results = { items: Hit[]; next: StoreCursors; failed: Store[]; current: boolean };
// Merge in rounds. Each shop resumes after the last row shown, even if a different
// shop has millions of products, goes offline or has no remaining matches.
export function combinePages(cursors: StoreCursors, pages: Slice[], limit = 12): Results {
  const items: Hit[] = [];
  const next: StoreCursors = { ...cursors };
  const failed = catalogStores.filter((s) => cursors[s] != null && !pages.some((p) => p.store === s));
  const taken = pages.map(() => 0);
  for (let round = 0; items.length < limit; round++) {
    const before = items.length;
    for (const [i, p] of pages.entries()) {
      const item = p.items[round];
      if (!item) continue;
      items.push(item);
      next[p.store] = item.cursor!;
      taken[i]++;
      if (items.length === limit) break;
    }
    if (items.length === before) break;
  }
  for (const [i, p] of pages.entries())
    if (taken[i] === p.items.length && p.after == null) delete next[p.store];
  return { items, next, failed, current: pages.every((p) => p.current) };
}
export async function discoverProducts(
  endpoint: string,
  topic: Topic | undefined,
  query: string,
  cursors: StoreCursors,
  signal: AbortSignal
) {
  const words = topicTokens(topic, query);
  const targets = catalogStores.filter((s) => cursors[s] != null);
  const replies = await Promise.allSettled(
    targets.map(async (store) => {
      const after = cursors[store]!;
      if (!endpoint || !Number.isSafeInteger(after) || after < 0) throw Error('Invalid request');
      const response = await fetch(
        endpoint + '?terms=' + encodeURIComponent(words.join(' ')) + '&store=' + store + '&after=' + after,
        { signal }
      );
      if (!response.ok) throw Error('Index unavailable');
      return topicPage(await response.json(), store, after);
    })
  );
  return combinePages(
    cursors,
    replies.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []))
  );
}
