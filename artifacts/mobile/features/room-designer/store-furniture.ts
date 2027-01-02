import { heatTerms } from './radiators';
import { cabinetKeywords } from './retail-cabinets';
import { cabinetOffers } from './reviewed-cabinets';
import {bedTerms} from './bed-products';
import { bathSearch } from './shower-trays';
import { RUG_CARDS, rugTerms } from './rug-cards';
import { roomFixtures as FIXTURES, incompleteFixtures } from './all-fixtures';
import { applianceTerms, stoveMeasures } from './appliance-products';
import { basinTerms } from './basin';
import type { FixtureCard, PartialFixtureCard } from './fixture-products';
import { getCatalogItem } from './catalog';
import { lightKeywords,matchesTerms, productTerms, searchTerms } from './search';
import { parseDecimal, shopQuery } from './products';
import { parseProductLink } from './product-link';
import { observedPrice } from './local-shop';
import type { ProductFacts } from './product-facts';
import type { Store } from './store-finishes';
import type { DesignerRoomType, FixtureModel, FurnitureKind, RoomGood } from '@/types/room-designer';

export type Candidate = {
  mount?: import('./wall-mount').MountDraft;
  bedQuote?: import('./bed-products').BedQuote;
  destination?: import('./designer-delivery').Destination;
  model: FixtureModel;
  kind?: FurnitureKind;
  card?: PartialFixtureCard;
  facts?: ProductFacts;
};
export function fixtureLabel(card: PartialFixtureCard) {
  if(card.bath?.walkIn)return 'Prysznic walk-in';
  if(card.vanity)return card.vanity==='standing'?'Zestaw stojący':'Zestaw wiszący';
  if(card.light?.form==='flush')return 'Plafon';
  if(card.light?.form==='pendant')return 'Lampa wisząca';
  if (card.cabinet === 'upper') return 'Szafka górna';
  if (card.cabinet === 'lower') return 'Szafka dolna';
  if (card.cabinet === 'tower') return 'Słupek kuchenny';
  return getCatalogItem(card.kind).namePl;
}
export function completeCard(card: PartialFixtureCard): card is FixtureCard {
  return card.widthCm != null && card.depthCm != null && card.heightCm != null;
}
export function candidateForCard(card: PartialFixtureCard): Candidate {
  return {
    card,
    kind: card.kind,
    model: {
      url: card.sourceUrl,
      name: card.name,
      image: card.image,
      price: card.value,
      fetchedAt: card.fetchedAt,
      table: card.table,
    },
  };
}

const cards: readonly PartialFixtureCard[] = [...FIXTURES, ...incompleteFixtures, ...RUG_CARDS];
const byProduct = new Map(cards.map((c) => [c.store + ':' + c.sku, c]));
export function matchingCard(url: string) {
  const product = parseProductLink(url);
  return product && byProduct.get(product.store + ':' + product.sku);
}
const index = cards.map((card) => {
  const label = fixtureLabel(card);
  const variants =
    card.cabinet === 'upper'
      ? 'wisząca wiszące górne górny'
      : card.cabinet === 'lower'
        ? 'stojąca stojące dolne dolny'
        : '';
  return {
    card,
    tokens: productTerms([card.name, label, variants,heatTerms(card.sourceUrl),rugTerms(card), bathSearch(card), basinTerms(card), applianceTerms(card), card.kind==='bed'?bedTerms(card.sourceUrl):'',card.colour, card.series, card.sku,cabinetOffers.get(card.sourceUrl)?.article,cabinetKeywords(card.sourceUrl),lightKeywords(card.light)].join(' ')),
  };
});
export function sizeLimits(fields: readonly string[]) {
  const max = fields.map((v,i) => (v.trim() ? parseDecimal(v, i===2?1:i===1?0.1:5, 2000) : null));
  return {
    enabled: fields.some((v) => !!v.trim()),
    valid: fields.every((v, i) => !v.trim() || max[i] != null),
    allows: (card: PartialFixtureCard) =>
      [card.widthCm, card.depthCm, card.heightCm].every(
        (n, i) => !fields[i]?.trim() || (max[i] != null && n != null && n <= max[i]!)
      ),
  };
}
export function browseFixtures(
  room: DesignerRoomType,
  query: string,
  filter?: Store,
  kind?: FurnitureKind,
  priced = false
) {
  const { tokens, store } = shopQuery(query, filter);
  const measures = stoveMeasures(query);
  const rank = (c: PartialFixtureCard) => {
    const relevant = c.cabinet ? room === 'kuchnia' : getCatalogItem(c.kind).roomTypes.includes(room);
    return (
      (relevant ? 0 : 8) +
      (completeCard(c) ? 0 : 4) +
      (c.value == null ? 2 : 0) +
      (room === 'kuchnia' && !c.cabinet ? 1 : 0)
    );
  };
  return index
    .filter(
      ({ card, tokens: words }) =>
        card.kind !== 'sink' && (!store || store === card.store) &&
        (!kind || kind === card.kind) &&
        (!priced || card.value != null) &&
        measures(card) && matchesTerms(words, tokens)
    )
    .map((row) => row.card)
    .sort((a, b) => (priced ? a.value! - b.value! : rank(a) - rank(b)));
}

const hints: [RegExp, FurnitureKind][] = [
  [/\bszafka\b.*\b(rtv|telewizyjna)\b/, 'tv-stand'],
  [/\b(szafka|stolik)\b.*\bnocn/, 'nightstand'],
  [/\bszafka lustrzan/, 'wall-cabinet'],
  [/\b(szafka|szafek)\b.*\b(wiszac|gorn)/, 'wall-cabinet'],
  [/\b(szafka|zabudowa)\b.*\b(kuchenn|dolna)/, 'kitchen-counter'],
  [/\bkabina\b.*\b(prysznic|natrysk)/, 'shower'],
  [/\b(umywalka)\b/, 'washbasin'],
  [/\b(wanna)\b/, 'bathtub'],
  [/\b(kompakt wc|miska wc|toaleta)\b/, 'toilet'],
  [/\b(zlew|zlewozmywak)\b/, 'sink'],
  [/\blustro\b/, 'mirror'],
  [/\bgrzejnik lazienk/, 'towel-radiator'],
  [/\bgrzejnik\b/, 'radiator'],
  [/\b(sofa|kanapa|naroznik)\b/, 'sofa'],
  [/\b(krzeslo|fotel) (biurow|gaming)/, 'office-chair'],
  [/\bfotel\b/, 'armchair'],
  [/\bkrzeslo\b/, 'chair'],
  [/\b(komoda|kredens)\b/, 'dresser'],
  [/\bszafa\b/, 'wardrobe'],
  [/\b(regal|biblioteczka)\b/, 'shelf'],
  [/\blozko\b/, 'bed'],
  [/\bbiurko\b/, 'desk'],
  [/\b(stolik|lawa)\b/, 'coffee-table'],
  [/\bstol\b/, 'dining-table'],
  [/\blodowka\b/, 'fridge'],
  [/\bpralka\b/, 'washer'],
  [/\bokap\b/, 'range-hood'],
  [/\blampa podlog/, 'floor-lamp'],
  [/\b(lampa (sufit|wisza)|plafon|zyrandol)/, 'ceiling-lamp'],
  [/\bdywan\b/, 'rug'],
];
export function suggestKind(name: string) {
  const words = searchTerms(name).join(' ');
  if (/^(materac|stelaz|narzuta|posciel|pokrowiec|przescieradlo|ochraniacz|hamak)\b/.test(words) && /\blozko\b/.test(words)) return;
  if(/^dywan\b/.test(words))return 'rug';
  if (words.includes('szafka') && words.includes('umywalka')) {
    if (/\bz\s+(?:\w+\s+){0,2}(?:umywalk[aą]|szafk[aą])(?=$|[\s,-])/iu.test(name)) return 'washbasin';
    if (/\b(bez|pod|do)\s+umywalk/iu.test(name))
      return /wisz[aą]c/iu.test(name) ? 'wall-cabinet' : undefined;
  }
  return hints.find(([expression]) => expression.test(words))?.[1];
}
export function candidateForGood(good: RoomGood): Candidate | undefined {
  if (!good.url) return;
  const card = matchingCard(good.url);
  if (card) return candidateForCard(card);
  const observation = observedPrice(good.url);
  return {
    model: {
      name: good.name,
      url: good.url,
      image: good.image,
      price: good.unit === 'szt.' ? good.price : undefined,
      fetchedAt:
        observation?.unit === 'szt.' && good.price === observation.value ? observation.fetchedAt : undefined,
    },
    kind: suggestKind(good.name),
  };
}

// A triple in a name is a hint, never a trusted dimension order. Avoid ranges,
// implicit units, multi-pack titles and widths/heights read from URL slugs.
export function sizeHint(title: string): number[] | undefined {
  const values = Array.from(
    title.matchAll(
      /(?:^|[^\d.,×x/-])(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*(mm|cm|m)\b/gi
    )
  );
  if (
    values.length !== 1 ||
    /\d\s*(?:[x×]|[-–/])\s*\d+(?:[.,]\d+)?\s*[x×]\s*\d+(?:[.,]\d+)?\s*[x×]/i.test(title) ||
    /\b(opakowanie|opakowania|paczka|karton)\b/i.test(title)
  )
    return;
  const m = values[0];
  const unit = m[4].toLowerCase();
  const dimensions = m
    .slice(1, 4)
    .map(
      (n) => Math.round(Number(n.replace(',', '.')) * (unit === 'mm' ? 10 : unit === 'm' ? 10000 : 100)) / 100
    );
  if (dimensions.every((n) => n >= 5 && n <= 600)) return dimensions;
}
export function swatch(colour?: string) {
  if (!colour) return;
  const words = searchTerms(colour);
  const palette: [RegExp, string][] = [
    [/^czarn|^black/, '#363637'],
    [/^bial|^white/, '#EBEAE6'],
    [/^grafit|^antracyt/, '#484A4E'],
    [/^szar|grey/, '#939694'],
    [/^chrom|^srebr|^stal/, '#A7B3BC'],
    [/^zlot|^mosia/, '#BC975D'],
    [/^cappuccino|^kawow/, '#B6A392'],
    [/^krem|^kaszmir|^bez/, '#D6C4B1'],
    [/^zielon|^szalwi/, '#84947D'],
    [/^dab|^artisan|^wotan|^craft|^lancelot/, '#BE9367'],
    [/^orzech/, '#8C6448'],
    [/^glinian/, '#B29483'],
  ];
  return palette.find(([re]) => words.some((w) => re.test(w)))?.[1];
}
