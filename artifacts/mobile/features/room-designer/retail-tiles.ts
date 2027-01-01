import type { ColorFamily, FinishLook, FinishProduct, FinishSurface } from './finish-catalog';
import { stores, type Store } from './store-finishes';
import { parseProductLink } from './product-link';
import { RETAIL_TILES } from '@/data/designer-finishes';

export type TileFact = {
  sourceUrl: string;
  fetchedAt: string;
  store: Store;
  sku: string;
  name: string;
  ean?: string;
  image?: string;
  widthCm: number;
  lengthCm: number;
  nominalFormatCm?: readonly [number, number];
  titleFormatCm?: readonly [number, number];
  count: number | null;
  pack: number;
  use: 'floor' | 'wall' | 'both';
  colour?: string;
  look?: string;
  finish?: string;
  dryOnly?: boolean;
  wetUnknown?: boolean;
  currency: 'PLN';
  value: number | null;
  priceM2: number | null;
  calculated?: boolean;
};

// Indicative swatches for the plan. Always keep the store's original colour name for searching.
const colours: [RegExp, ColorFamily, string][] = [
  [/czar|black|nero/, 'ciemny', '#222225'],
  [/grafit|antracyt/, 'ciemny', '#44484B'],
  [/bia[łl]|white/, 'jasny', '#F3F1EB'],
  [/krem|ivory|jasny/, 'jasny', '#F1E8D6'],
  [/beż|piask/, 'bez', '#D9C5AC'],
  [/brąz|drew|dąb|karmel/, 'bez', '#996947'],
  [/szar|stal|srebr|grey/, 'szary', '#9EA09E'],
  [/granat/, 'kolor', '#283D62'],
  [/niebies|błękit|turkus/, 'kolor', '#6495AE'],
  [/ziel|oliw|szałwi/, 'kolor', '#65836B'],
  [/rudy|czerw|cegl|terak/, 'kolor', '#B95D4D'],
  [/róż/, 'kolor', '#CD9793'],
  [/żół|złot/, 'kolor', '#D4AA59'],
];
function appearance(fact: TileFact) {
  const match = colours.find(([test]) => test.test(fact.colour?.toLowerCase() || ''));
  const pattern = fact.look?.toLowerCase() || '';
  const texture = fact.finish?.toLowerCase() || '';
  const look: FinishLook = /marmur/.test(pattern)
    ? 'marmur'
    : /beton/.test(pattern)
      ? 'beton'
      : /kamie/.test(pattern)
        ? 'kamien'
        : /drew/.test(pattern)
          ? 'drewno'
          : /metro|ceg/.test(pattern)
            ? 'cegielka'
            : /mozaik/.test(pattern)
              ? 'mozaika'
              : 'gladka';
  const surface: FinishSurface = /lappato|półpoler|półmat|satyn/.test(texture)
    ? 'satyna'
    : /poler|połysk|błysz/.test(texture)
      ? 'polysk'
      : /strukt|relief/.test(texture)
        ? 'struktura'
        : /mat/.test(texture)
          ? 'mat'
          : 'inna';
  return { colorFamily: match?.[1] ?? 'kolor', color: match?.[2] ?? '#B6B2AC', look, surface };
}
function asTile(fact: TileFact, previous?: FinishProduct): FinishProduct {
  const w = Math.min(fact.widthCm, fact.lengthCm);
  const h = Math.max(fact.widthCm, fact.lengthCm);
  const both = fact.use === 'both';
  const formatLabel = [w, h].map((n) => String(n).replace('.', ',')).join('×');
  const table = fact.nominalFormatCm?.map((n) => String(n).replace('.', ',')).join('×');
  const title = fact.titleFormatCm?.map((n) => String(n).replace('.', ',')).join('×');
  const formatNote = table
    ? 'Na planie ' + formatLabel + ' cm z nazwy. Tabela sklepu podaje ' + table + ' cm. Sprawdź przed cięciem.'
    : title
    ? 'Na planie ' + formatLabel + ' cm z tabeli sklepu. W nazwie ' + title + ' cm. Sprawdź przed cięciem.'
    : undefined;
  const label = [
    stores[fact.store],
    fact.ean ? 'EAN ' + fact.ean : fact.store === 'bricomarche' ? '' : fact.sku,
    fact.count == null ? 'Sklep podaje metraż kartonu bez liczby sztuk' : fact.count + ' szt. w paczce',
    fact.colour,
    formatNote,
    fact.calculated ? 'Cenę paczki wyliczono z ceny za m²' : '',
    fact.wetUnknown ? 'Brak potwierdzenia do pomieszczeń mokrych' : fact.dryOnly ? 'Poza pomieszczeniami mokrymi' : '',
  ]
    .filter(Boolean)
    .join(' · ');
  return {
    id: previous?.id ?? 'tile:store:' + fact.store + ':' + fact.sku,
    namePl: fact.name,
    category: fact.use === 'wall' ? 'plytki-scienne' : 'plytki-podlogowe',
    appliesTo: fact.use,
    floorFinish: both || fact.use === 'floor' ? 'tiles' : undefined,
    wallFinish: both || fact.use === 'wall' ? 'tiles' : undefined,
    ...appearance(fact),
    tileWM: w / 100,
    tileHM: h / 100,
    formatLabel,
    formatNote,
    packageM2: fact.pack,
    piecesPerPack: fact.count ?? undefined,
    packagePricePLN: fact.value ?? undefined,
    pricePerM2: fact.priceM2 ?? undefined,
    priceKind: fact.value == null ? 'sprawdz' : fact.calculated ? 'orientacyjna' : 'zweryfikowana',
    wasteRatio: 0.1,
    sourceUrl: fact.sourceUrl,
    fetchedAt: fact.fetchedAt,
    image: fact.image ?? previous?.image,
    notesPl: label,
    dryOnly: fact.dryOnly,
    searchKeywords: [fact.sku, fact.colour, fact.look, fact.finish, fact.ean].filter(Boolean).join(' '),
    shops: previous?.shops ?? [],
  };
}

function identity(url: string) {
  const ref = parseProductLink(url);
  return ref ? ref.store + ':' + ref.sku : url;
}

// Keep hand-curated identifiers so existing rooms, price overrides and saved shopping rows still resolve.
export function withRetailTiles(base: readonly FinishProduct[]): FinishProduct[] {
  const facts = new Map(RETAIL_TILES.map((row) => [identity(row.sourceUrl), row]));
  const catalog = base.map((item) => {
    const key = identity(item.sourceUrl);
    const current = facts.get(key);
    if (!current) return item;
    facts.delete(key);
    return asTile(current, item);
  });
  return [...catalog, ...Array.from(facts.values(), (fact) => asTile(fact))];
}
