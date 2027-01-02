import type { PlacedItem, RoomGood } from '@/types/room-designer';
import { activeSinks as SINKS, sinkOffers } from './reviewed-sinks';
import { parseProductLink } from './product-link';
import { matchesTerms, productTerms } from './search';
import { shopQuery, toGood } from './products';
import type { Store } from './store-finishes';

export type SinkCard = {
  sourceUrl: string;
  store: Store;
  sku: string;
  name: string;
  image?: string;
  fetchedAt: string;
  currency: 'PLN';
  value?: number;
  kit?: true;
  widthCm: number;
  depthCm: number;
  minCm?: number;
  bowlDepthCm?: number;
  material?: string;
  colour?: string;
  form?: string;
  mount?: string;
  bowls?: number;
  drainer?: boolean;
  tap?: boolean;
  siphon?: boolean;
  fromTitle?: boolean;
};
export const sinkKey = (c: Pick<SinkCard, 'store' | 'sku'>) => 'store:' + c.store + ':' + c.sku;
const table = new Map(SINKS.map((c) => [sinkKey(c), c]));
export const sinkProduct = (key?: string) => (key ? table.get(key) : undefined);
export const sinkNumber = (v: number) => String(Math.round(v * 10) / 10).replace('.', ',');
export const sinkDims = (c: SinkCard) => sinkNumber(c.widthCm) + ' × ' + sinkNumber(c.depthCm) + ' cm';
export const sinkTerms = (c: SinkCard) =>
  productTerms(
    [
      c.name,
      c.sku,
      sinkOffers.get(c.sourceUrl)?.article,
      sinkOffers.get(c.sourceUrl)?.includedTap,
      c.material,
      c.colour,
      c.form,
      c.mount,
      'zlew zlewozmywak kuchenny',
      c.drainer === true ? 'z ociekaczem' : c.drainer === false ? 'bez ociekacza' : '',
      c.bowls === 1
        ? 'jednokomorowy'
        : c.bowls === 2
          ? 'dwukomorowy'
          : c.bowls === 1.5
            ? 'półtorakomorowy'
            : '',
      c.minCm ? 'szafka do szafki od ' + c.minCm + ' cm' : '',
      c.siphon ? 'z syfonem syfon' : '',
      c.tap ? 'z baterią bateria zestaw' : '',
      sinkDims(c),
      c.widthCm,
      c.depthCm,
    ].join(' ')
  );
let indexed: { card: SinkCard; words: string[] }[] | undefined;
export function searchSinks(query: string, store?: Store) {
  const link = parseProductLink(query);
  if (link) {
    const exact = sinkProduct(sinkKey(link));
    return exact && (!store || exact.store === store) ? [exact] : [];
  }
  const filter = shopQuery(query, store);
  indexed ??= SINKS.map((card) => ({ card, words: sinkTerms(card) }));
  return indexed
    .filter(
      ({ card, words }) =>
        (!filter.store || card.store === filter.store) && matchesTerms(words, filter.tokens)
    )
    .map((v) => v.card);
}
export function sinkPurchase(p: SinkCard): RoomGood {
  return { ...toGood({ ...p, url: p.sourceUrl }), unit: p.kit ? 'kpl.' : 'szt.', price: p.value };
}
export function sinkBaseKind(name: string) {
  if (/zlew/i.test(name)) return 'stated';
  // A product code is a hint, not confirmation of the manufacturer's intended use.
  if (/\bD\d+ZL?(?=\s|$)/i.test(name)) return 'verify';
}
export const isSinkBase = (item: PlacedItem) =>
  item.kind === 'kitchen-counter' && !!item.model && !!sinkBaseKind(item.model.name);
export function sinkFinish(c: SinkCard) {
  const text = (c.colour + ' ' + c.name).toLowerCase();
  if (/czarn|black|karbon|onyx/.test(text)) return '#35393E';
  if (/bia[lł]|white/.test(text)) return '#EDF0EE';
  if (/be[zż]|piask|krem/.test(text)) return '#D3C3A8';
  if (/mied|bronze|copper/.test(text)) return '#B9845D';
  if (/stal|steel|satyn/.test(text)) return '#A9B6BF';
  return '#818B94';
}
export function sinkExtras(p: SinkCard) {
  const line = (label: string, f?: boolean) =>
    f === undefined ? '' : label + (f ? ' w zestawie' : ' osobno');
  return [
    p.material,
    p.mount,
    p.bowls ? sinkNumber(p.bowls) + ' kom.' : '',
    p.bowlDepthCm ? 'komora gł. ' + sinkNumber(p.bowlDepthCm) + ' cm' : '',
    p.drainer === true ? 'z ociekaczem' : p.drainer === false ? 'bez ociekacza' : '',
    line('syfon', p.siphon),
    sinkOffers.get(p.sourceUrl)?.includedTap ?? line('bateria', p.tap),
  ]
    .filter(Boolean)
    .join(' · ');
}
