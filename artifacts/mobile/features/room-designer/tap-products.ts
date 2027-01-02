import type { RoomGood } from '@/types/room-designer';
import { reviewedKitchenTaps } from './reviewed-bath-taps';
import type { Store } from './store-finishes';
import { parseProductLink } from './product-link';
import { matchesTerms, productTerms } from './search';
import { shopQuery, toGood } from './products';
import { sinkKey, sinkNumber } from './sink-products';

export type TapCard = {
  sourceUrl: string;
  store: Store;
  sku: string;
  name: string;
  image?: string;
  fetchedAt: string;
  currency: 'PLN';
  heightMm?: number;
  reachMm?: number;
  colour?: string;
  spout?: string;
  value?: number;
  ean?: string;
  article?: string;
  singleHole?: true;
};
export const tapCards = new Map(reviewedKitchenTaps.map((p) => [sinkKey(p), p]));
export const kitchenTap = (key?: string) => (key ? tapCards.get(key) : undefined);
export const tapHeight = (p: TapCard, manual?: number) => {
  const h = p.heightMm ?? manual;
  return h ? sinkNumber(h / 10) + ' cm' + (p.heightMm ? '' : ' (własna)') : 'do uzupełnienia';
};
export const tapDims = (p: TapCard, manual?: number) =>
  'Wys. ' +
  tapHeight(p, manual) +
  (p.reachMm ? ' · zasięg ' + sinkNumber(p.reachMm / 10) + ' cm' : ' · zasięg do sprawdzenia');
export function tapPurchase(p: TapCard): RoomGood {
  return { ...toGood({ ...p, url: p.sourceUrl }), unit: 'szt.', price: p.value };
}
export function tapTerms(p: TapCard) {
  return productTerms(
    [
      p.name,
      p.sku,
      p.article,
      p.ean,
      p.colour,
      p.spout,
      tapHeight(p),
      'bateria baterie kuchenna kuchenne zlewozmywakowa zlewozmywakowe kran kuchenny do zlewu zlewozmywaka',
      p.singleHole ? 'jednootworowa' : '',
    ].join(' ')
  );
}
let index: { card: TapCard; words: string[] }[] | undefined;
export function searchTaps(query: string, store?: Store) {
  const link = parseProductLink(query);
  if (link) {
    const p = kitchenTap(sinkKey(link));
    return p && (!store || p.store === store) ? [p] : [];
  }
  const filter = shopQuery(query, store);
  index ??= reviewedKitchenTaps.map((card) => ({ card, words: tapTerms(card) }));
  return index
    .filter(
      ({ card, words }) =>
        (!filter.store || filter.store === card.store) && matchesTerms(words, filter.tokens)
    )
    .map((v) => v.card);
}
export function tapFinish(p?: TapCard) {
  const label = (p?.colour?.toLowerCase() === 'chrom' ? p.name : (p?.colour ?? p?.name ?? '')).toLowerCase();
  if (/czarn|black|karbon|onyx/.test(label)) return '#292C33';
  if (/antracyt|grafit|gunmetal|stal ciemna/.test(label)) return '#53595E';
  if (/bia[lł]|white/.test(label)) return '#EBEFF1';
  if (/mied|copper/.test(label)) return '#BE795A';
  if (/z[lł]ot|mosi[aą]dz|gold/.test(label)) return '#D1A152';
  if (/be[zż]|piask|krem/.test(label)) return '#D5BD9A';
  return '#A5AFB9';
}
