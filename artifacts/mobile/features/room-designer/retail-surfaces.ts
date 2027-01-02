import { finishFacts, finishProperties } from './finish-properties';
import { WHITE_PAINTS } from '@/data/designer-white-paints';
import {CEILING_PAINTS} from '@/data/designer-ceiling-paints';
import {PAPER_ROLLS} from '@/data/designer-murals';
import type { ColorFamily, FinishProduct } from './finish-catalog';
import { MATCHED_SURFACES } from '@/data/designer-pack-labels';
import { SURFACE_FACTS } from '@/data/designer-surfaces';
import { parseProductLink } from './product-link';
import { stores, type Store } from './store-finishes';

type Base = {
  sourceUrl: string;
  store: Store;
  sku: string;
  name: string;
  image?: string;
  colour?: string;
  detail?: string;
  finish?: string;
  fetchedAt: string;
  currency: 'PLN';
  value?: number;
};

export type SurfaceFact = Base &
  (
    | { kind: 'paint'; liters: number; coverage: number; coats: number; familySpec?: boolean;
        ceiling?: boolean; bath?: boolean; series?: string; shade?: string; hex?: string; seller?:string }
    | { kind: 'wallpaper'; widthM: number; lengthM: number; repeatCm: number; shiftCm: number }
    | {
        kind: 'floor-panel' | 'wall-panel';
        lengthMm: number;
        widthMm: number;
        pack: number;
        priceM2?: number;
        count?: number;
        soldByPiece?: boolean;
        calculated?: boolean;
      }
  );

const palette: [RegExp, ColorFamily, string][] = [
  [/czarn|najciemni|antracyt|black|grafit/, 'ciemny', '#34363A'],
  [/bia[łl]|white|biel/, 'jasny', '#F4F4ED'],
  [/szar|grey|stalow|silver|srebrz/, 'szary', '#B0B1B0'],
  [/oliw|szałwi|sage|jasnoziel/, 'kolor', '#A3AB89'],
  [/ziele|zielo|ziel[eo]ń|green/, 'kolor', '#6F8F71'],
  [/brzoskw|łososi|morel/, 'kolor', '#E8B896'],
  [/błękit|niebies|granat|blue|morsk/, 'kolor', '#7796AF'],
  [/róż|pink|wrzos/, 'kolor', '#D6ACBD'],
  [/żół|złot/, 'kolor', '#E5CA7F'],
  [/czerwo|rudy/, 'kolor', '#AE5F50'],
  [/beż|krem|piask|len/, 'bez', '#DECFB9'],
  [/ciemne|brąz|orzech|dark/, 'ciemny', '#845C41'],
  [/jasne|light/, 'jasny', '#E2CCAF'],
  [/dąb|oak|buk|drewno|jesion|naturalne/, 'bez', '#C0996F'],
];
const pl = (x: number) => String(Math.round(x * 1000) / 1000).replace('.', ',');
function toSurface(f: SurfaceFact, original?: FinishProduct): FinishProduct {
  const match = palette.find(([test]) => test.test([f.colour, f.name].join(' ').toLocaleLowerCase('pl-PL')));
  // Use the manufacturer's finish only for the already identified Barwy Natury family.
  // source: https://www.sniezka.pl/produkt/sniezka-barwy-natury/160-gorska-sciezka
  const nature = f.kind === 'paint' && f.familySpec && f.detail === 'ŚNIEŻKA' &&
    /^farba barwy natury (?!plus)/i.test(f.name);
  const common = {
    id: original?.id ?? 'finish:store:' + f.store + ':' + f.sku,
    namePl: f.name,
    sourceUrl: f.sourceUrl,
    fetchedAt: f.fetchedAt,
    image: f.image ?? original?.image,
    priceKind:
      f.value == null
        ? ('sprawdz' as const)
        : 'calculated' in f && f.calculated
          ? ('orientacyjna' as const)
          : ('zweryfikowana' as const),
    packagePricePLN: f.value,
    shops: original?.shops ?? [],
    color: match?.[2] ?? original?.color ?? '#C7BCAD',
    colorFamily: match?.[1] ?? original?.colorFamily ?? 'kolor',
    ...finishProperties({
      kind: f.kind,
      name: f.name,
      colour: f.colour,
      pattern: f.kind === 'wall-panel' ? f.detail : undefined,
      finish: finishFacts(f)?.finish ?? f.finish ?? (nature ? 'mat' : undefined),
    }),
    dryOnly: true,
    searchKeywords: [f.sku, f.colour, f.detail].filter(Boolean).join(' '),
  };
  const labels = [stores[f.store], f.colour, f.detail].filter(Boolean);
  if (f.kind === 'paint') {
    const area = (f.liters * f.coverage) / f.coats;
    // Keep bathroom use opt-in for each documented formulation.
    const bath=f.bath || /^(85061932|farba-lateksowa-beckers-designer-kitchen-bathroom-porcelain-grey-2-5-l)$/.test(f.sku);
    const ceiling=f.ceiling || bath || !!f.familySpec || /ściany i sufity/i.test(f.name) ||
      ['82648374','farba-lateksowa-beckers-designer-white-10-l'].includes(f.sku);
    return {
      ...common,
      ceiling, dryOnly:!bath,
      paintSeries:f.series,paintShade:f.shade,
      color:f.hex??common.color,
      searchKeywords:[common.searchKeywords,'article' in f?f.article:'',ceiling?'sufit sufity sufitowa':'',f.shade].filter(Boolean).join(' '),
      category: 'farby',
      appliesTo: 'wall',
      wallFinish: 'paint',
      tileWM: 0,
      tileHM: 0,
      formatLabel: pl(f.liters) + ' l',
      wasteRatio: 0.1,
      packageM2: area,
      pricePerM2: f.value == null ? undefined : f.value / area,
      canLiters: f.liters,
      coats: f.coats,
      coverageM2PerLiter: f.coverage,
      notesPl: [
        ...labels,
        'do ' + pl(f.coverage) + ' m²/l na warstwę',
        'warstwy: ' + f.coats,
        f.series === 'jedynka-snieznobiala' || f.series === 'tikkurila-super-white'
          ? 'Zależnie od podłoża może być potrzebna trzecia warstwa.' : '',
        f.familySpec ? 'Założenia dla serii Śnieżka Barwy Natury' : '',
      ]
        .filter(Boolean)
        .join(' · '),
    };
  }
  if (f.kind === 'wallpaper') {
    const { widthM, lengthM, repeatCm, shiftCm } = f;
    const label = pl(widthM * 100) + ' cm × ' + pl(lengthM) + ' m';
    return {
      ...common,
      category: 'tapety',
      appliesTo: 'wall',
      wallFinish: 'wallpaper',
      tileWM: widthM,
      tileHM: repeatCm ? repeatCm / 100 : widthM,
      formatLabel: label,
      wasteRatio: 0,
      packageM2: widthM * lengthM,
      pricePerM2: f.value == null ? undefined : f.value / (widthM * lengthM),
      roll: { widthM, lengthM, repeatCm, shiftCm },
      notesPl: [
        ...labels,
        label,
        repeatCm ? 'Wzór co ' + pl(repeatCm) + ' cm · przesunięcie ' + pl(shiftCm) + ' cm' : 'Bez przesunięcia wzoru',
      ].join(' · '),
    };
  }
  const floor = f.kind === 'floor-panel';
  const pattern = [f.name, f.detail].join(' ').toLowerCase();
  return {
    ...common,
    category: floor ? 'podlogi' : 'panele-scienne',
    appliesTo: floor ? 'floor' : 'wall',
    floorFinish: floor ? 'oak-panels' : undefined,
    wallFinish: floor ? undefined : 'panels',
    formatLabel: pl(f.widthMm / 10) + '×' + pl(f.lengthMm / 10),
    tileWM: f.widthMm / 1000,
    tileHM: f.lengthMm / 1000,
    packageM2: f.pack,
    piecesPerPack: f.count,
    pricePerM2: f.priceM2,
    soldByPiece: f.soldByPiece,
    wasteRatio: /jodeł/.test(pattern) ? 0.15 : 0.1,
    notesPl: [...labels, f.calculated ? 'Cenę paczki wyliczono ze stawki za m²' : ''].filter(Boolean).join(' · '),
  };
}
function key(url: string) {
  const ref = parseProductLink(url);
  return ref ? ref.store + ':' + ref.sku : url;
}
export function retailSurfaces(base: readonly FinishProduct[]): FinishProduct[] {
  const facts = new Map([...MATCHED_SURFACES,...SURFACE_FACTS,...PAPER_ROLLS,...CEILING_PAINTS,...WHITE_PAINTS].map((f) => [key(f.sourceUrl), f]));
  const existing = base.map((row) => {
    const id = key(row.sourceUrl),
      f = facts.get(id);
    if (!f) return row;
    facts.delete(id);
    return toSurface(f, row);
  });
  return [...existing, ...Array.from(facts.values(), (f) => toSurface(f))];
}
