import { reviewedTiles, withdrawnTiles } from './tile-offers';
import type { ColorFamily, FinishLook, FinishProduct, FinishSurface } from './finish-catalog';
import { stores, type Store } from './store-finishes';
import { parseProductLink } from './product-link';
import { productCondition } from './cartons';
import { CAST_TILES } from '@/data/designer-cast-tiles';
import { LM_REVIEWED } from '@/data/designer-lm-reviewed';
import { LM_TILES } from '@/data/designer-lm-offers';
import { MK_TILES, MK_PARTIAL } from '@/data/designer-merkury-tiles';
import { RETAIL_TILES } from '@/data/designer-finishes';

const refreshed = new Set([...MK_TILES, ...MK_PARTIAL].map((t) => t.sourceUrl));
export const ALL_TILES = [
  ...reviewedTiles.filter((t) => !refreshed.has(t.sourceUrl) && !withdrawnTiles.has(t.sourceUrl)),
  ...CAST_TILES,
  ...MK_TILES,
  ...LM_TILES,
  ...LM_REVIEWED,
];

export type TileFact = {
  sourceUrl: string;
  fetchedAt: string;
  store: Store;
  sku: string;
  article?: string;
  onlineSeller?: string;
  brand?: string;
  series?: string;
  thickness?: number;
  unitsPerCarton?: number;
  perPiecePLN?: number;
  name: string;
  ean?: string;
  image?: string;
  widthCm: number;
  lengthCm: number;
  nominalFormatCm?: readonly [number, number];
  titleFormatCm?: readonly [number, number];
  count: number | null;
  soldByPiece?: true;
  areaFromSize?: true;
  listedPriceM2?: number;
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
  [/bia[łl]|white|bianco|blanco|śnieg/, 'jasny', '#F3F1EB'],
  [/krem|ivory|jasny/, 'jasny', '#F1E8D6'],
  [/beż|beige|piask/, 'bez', '#D9C5AC'],
  [/brąz|drew|dąb|karmel|wood|brown/, 'bez', '#996947'],
  [/szar|stal|srebr|grey|grigio|silver/, 'szary', '#9EA09E'],
  [/granat/, 'kolor', '#283D62'],
  [/niebies|błękit|turkus/, 'kolor', '#6495AE'],
  [/ziel|green|oliw|szałwi/, 'kolor', '#65836B'],
  [/rudy|czerw|cegl|terak/, 'kolor', '#B95D4D'],
  [/róż/, 'kolor', '#CD9793'],
  [/żół|złot|golden/, 'kolor', '#D4AA59'],
];
function appearance(fact: TileFact) {
  const title = fact.name.toLowerCase();
  const described =
    fact.colour?.toLowerCase() || title.match(/\b(white|black|beige|grey|ivory|green|wood)\b/)?.[0] || '';
  const match = colours.find(([test]) => test.test(described));
  const pattern = /mozaik/.test(title) ? 'mozaika' : fact.look?.toLowerCase() || title;
  const texture = fact.finish?.toLowerCase() || title;
  const look: FinishLook = /marmur|marble/.test(pattern)
    ? 'marmur'
    : /beton/.test(pattern)
      ? 'beton'
      : /kamie/.test(pattern)
        ? 'kamien'
        : /drew|\bwood\b/.test(pattern)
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
    ? 'Na planie ' +
      formatLabel +
      ' cm z nazwy. Tabela sklepu podaje ' +
      table +
      ' cm. Sprawdź przed cięciem.'
    : title
      ? 'Na planie ' + formatLabel + ' cm z tabeli sklepu. W nazwie ' + title + ' cm. Sprawdź przed cięciem.'
      : undefined;
  const condition = productCondition(fact.sourceUrl);
  const localOnly = condition ? condition + '.' : '';
  const label = [
    localOnly,
    stores[fact.store],
    fact.article
      ? 'Kod ' + fact.article
      : fact.ean
        ? 'EAN ' + fact.ean
        : fact.store === 'bricomarche'
          ? ''
          : fact.sku,
    fact.soldByPiece
      ? 'Sprzedaż na sztuki'
      : fact.count == null
        ? 'Sklep podaje metraż kartonu bez liczby sztuk'
        : fact.count + ' szt. w paczce',
    fact.colour,
    fact.areaFromSize ? 'Pole sztuki obliczone z wymiarów. Potwierdź pokrycie przed zakupem.' : formatNote,
    fact.calculated ? 'Cenę paczki wyliczono z ceny za m²' : '',
    fact.wetUnknown
      ? 'Brak potwierdzenia do pomieszczeń mokrych'
      : fact.dryOnly
        ? 'Poza pomieszczeniami mokrymi'
        : '',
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
    formatNote:
      [localOnly, fact.areaFromSize ? 'Pole sztuki z wymiarów. Sprawdź pokrycie na etykiecie.' : formatNote]
        .filter(Boolean)
        .join(' ') || undefined,
    soldByPiece: fact.soldByPiece,
    packageM2: fact.pack,
    piecesPerPack: fact.count ?? undefined,
    packagePricePLN: fact.value ?? undefined,
    pricePerM2: fact.listedPriceM2 ?? fact.priceM2 ?? undefined,
    priceKind: fact.value == null ? 'sprawdz' : fact.calculated ? 'orientacyjna' : 'zweryfikowana',
    wasteRatio: 0.1,
    sourceUrl: fact.sourceUrl,
    fetchedAt: fact.fetchedAt,
    image: fact.image ?? previous?.image,
    notesPl: label,
    dryOnly: fact.dryOnly,
    searchKeywords: [
      fact.sku,
      fact.article,
      fact.brand,
      fact.series,
      fact.onlineSeller,
      fact.colour,
      fact.look,
      fact.finish,
      fact.ean,
    ]
      .filter(Boolean)
      .join(' '),
    shops: previous?.shops ?? [],
  };
}

function identity(url: string) {
  const ref = parseProductLink(url);
  return ref ? ref.store + ':' + ref.sku : url;
}

// Opening a saved design must not silently replace its material when a new
// observation contradicts the old pack. Keep only the original geometry.
export function priorTileVersions() {
  const review = new Set(MK_PARTIAL.map((t) => t.sourceUrl));
  return RETAIL_TILES.filter((t) => review.has(t.sourceUrl) || withdrawnTiles.has(t.sourceUrl)).map((t) => {
    const item = asTile({ ...t, value: null, priceM2: null });
    if (withdrawnTiles.has(t.sourceUrl)) return { ...item, formatNote: 'Produkt wycofany ze sprzedaży. Wybierz zamiennik.' };
    return { ...item, formatNote: 'Poprzedni metraż paczki. Sprawdź dane w sklepie przed zakupem.' };
  });
}

// Keep hand-curated identifiers so existing rooms, price overrides and saved shopping rows still resolve.
export function withRetailTiles(base: readonly FinishProduct[]): FinishProduct[] {
  const facts = new Map(ALL_TILES.map((row) => [identity(row.sourceUrl), row]));
  const catalog = base.filter((item) => !withdrawnTiles.has(item.sourceUrl)).map((item) => {
    const key = identity(item.sourceUrl);
    const current = facts.get(key);
    if (!current) return item;
    facts.delete(key);
    return asTile(current, item);
  });
  return [...catalog, ...Array.from(facts.values(), (fact) => asTile(fact))];
}
